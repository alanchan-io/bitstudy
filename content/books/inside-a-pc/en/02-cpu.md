---
title: 'CPU: The Computer’s Computing Centre'
order: 2
level: 1
minutes: 20
summary: 'Meet the CPU, the computing centre: what it does, what cores, threads and clock speed mean, how to read a CPU model name and its specs, and why it needs a cooler.'
---

:::note[📌 Chapter overview]
The CPU (central processing unit) is the part of a computer that listens to instructions, does arithmetic and makes decisions — often called the brain of the computer. This chapter explains what it does, what cores and clock speed mean, how to read the numbers in a model name, and why it needs a cooler. By the end, you will be able to read the CPU row of a spec sheet.
:::

## 2-1 What a CPU does

Open the case of a desktop computer, and the most eye-catching — and most talked-about — part on the motherboard is the **CPU** (central processing unit).

If you think of a computer as a person, the CPU is the brain: when you click the mouse, type a letter or open a web page, it is behind the scenes executing instructions one by one. It does not keep files for the long term, and it does not draw the picture on the screen, but **everything that needs “computing” or “deciding” is ultimately done by it**.

### One simple cycle: fetch, decode, execute, write back

The way a CPU works is, put plainly, very simple: it repeats the same cycle over and over, billions of times a second. That cycle can be broken into four steps:

| Step | Name | In plain words |
| --- | --- | --- |
| 1 | Fetch | Get the next thing to do from memory |
| 2 | Decode | Work out what this instruction is asking for (add? compare? move data?) |
| 3 | Execute | Actually do the calculation or make the decision |
| 4 | Write back | Put the result back, then move on to the next thing |

It looks simple, and indeed one instruction does very little: add two numbers, compare which of two numbers is bigger, move a piece of data from here to there. Complex jobs — “blur this photo”, “work out this month’s revenue growth rate” — are built **from millions to billions of these tiny instructions, step by step**.

A report you write, one frame of a game, a stretch of video — inside the computer they all end up as these instructions. When you play a game, the engine has to work out the changes in the picture dozens of times a second, and every time it asks the CPU: where is the character? Did it hit a wall? How much health is left? That is a day in the life of a CPU.

### What a CPU looks like

Turn a CPU over and you will see two common ways it connects:

- **Flat contacts**: the bottom of the CPU has a grid of flat metal contact pads, and the pins live on the motherboard socket (called an LGA package).
- **Pins**: the bottom of the CPU has fine metal pins (called a PGA package) that must line up with the holes in the socket.

Either way, the edge of the CPU has a **keying notch or mark**, and the motherboard socket has a matching shape. This is to stop you fitting it the wrong way round: it only drops in when the orientation is right, and you should never force it if it is wrong.

:::tip[💡 Tip]
To get to know a CPU, start with the text on its top: the maker (Intel or AMD), the series (for example Core i5, Ryzen 5) and the model number. Those three things let you look up its basic details — no memorising needed.
:::

:::warning[⚠️ Common mistakes]
“Push hard” is the big taboo when installing a CPU. The right way is to line up the notch and lower it gently; normally it settles into the socket without any force. If it feels like it is stuck, lift it out and align it again — forcing it bends the pins and can ruin the motherboard or the CPU.
:::

:::example[📝 Example 1: Which of these is the CPU’s job?]
**Question**: Of the three tasks below, which one is mainly done by the CPU? ① Saving a document to the hard drive ② Adding up the total of five items in a shopping cart ③ Showing the picture on the screen.

**Steps**:

1. Saving: the data has to go onto the hard drive (a storage device) — that is the storage device’s job. The CPU issues the command, but it is not what keeps the data.
2. Adding the total: addition is computation, which is exactly what a CPU is best at.
3. Showing the picture: turning the picture into signals the screen understands is mainly the job of the graphics card and the monitor.

**Answer**: ② Adding up the total. The core of a CPU’s work is “computing” and “deciding”.
:::

:::example[📝 Example 2: What happens after you double-click a program?]
**Question**: Xiao An double-clicks a word-processing program on the desktop; the computer “thinks” for a moment and the window opens. What did the CPU do during that time?

**Steps**:

1. The operating system (itself a program run by the CPU) receives the mouse double-click message and works out which icon you clicked.
2. Following the operating system’s instructions, the CPU finds the program file on the hard drive and loads its instructions into memory.
3. The CPU starts executing the program’s instructions one by one, preparing the window, reading fonts and settings.
4. When everything is ready, the CPU tells the graphics card to draw the window on the screen.

**Answer**: From judging the click, reading the program and executing its instructions to sending the draw command, the CPU did all of it step by step behind the scenes.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is the CPU’s main job?**
- [x] Carrying out calculations and decisions according to instructions
- [ ] Storing photos and documents for the long term
- [ ] Converting voltage into the direct current a computer can use

> Explanation: The CPU is the central processing unit: it executes instructions and makes calculations and decisions. Keeping files is the job of storage devices; supplying power is the job of the power supply unit.

**2. What is the correct order of the CPU’s four-step cycle?**
- [x] Fetch → decode → execute → write back
- [ ] Write back → fetch → decode → execute
- [ ] Decode → fetch → write back → execute

> Explanation: The CPU first fetches an instruction, works out what it means, executes it, and writes the result back — then repeats the cycle.

**3. What is the right way to install a CPU?**
- [x] Line up the notch and lower it gently; no force is needed
- [ ] If it does not fit, press it all the way down
- [ ] Orientation does not matter; both sides are the same

> Explanation: Both the CPU and the socket have keying notches, so it only seats properly the right way round; forcing it bends pins or contacts.
:::

## 2-2 Cores, threads and clock speed

The performance differences between CPUs usually come down to “how many cores” and “what clock speed”. These two terms sound technical, but a kitchen analogy makes them easy.

### Cores: several small CPUs inside one CPU

Early CPUs could only do one thing at a time. Then engineers found they could put several “small CPUs” on the same chip, each handling a different job — these are called **cores**.

- **Quad-core**: four small CPUs that can each work on something unrelated at the same time.
- **Eight-core**: even more things at once, like eight workers carrying bricks along the same road.
- The more cores a chip has, the more things it can do at the same time.

Use a kitchen as the analogy: one core is one chef. **A quad-core is four chefs cooking at once** — one chopping, one stir-frying, one making soup — so food comes out faster than from a single chef.

### Threads: one chef watching two pots

Look a little closer: while a chef waits a few seconds for water to boil, they can do something else in the meantime. Engineers turned that idea into a technology called a **thread**.

One core can, with a technique (for example Intel’s Hyper-Threading or AMD’s simultaneous multithreading), act as two threads — like “one chef keeping an eye on two pots”: whichever pot starts to move gets attention first, so the waiting time is not wasted.

That is why spec sheets often show “8 cores, 16 threads”: eight chefs, each watching two pots, for sixteen work lines in all.

### Clock speed: how many times per second it ticks

The **clock** is the metronome inside the CPU, measured in GHz (gigahertz). 1 GHz means one billion ticks per second, and 3.5 GHz means 3.5 billion per second.

The higher the clock, the faster the chef moves. But keep two caveats in mind:

1. **A higher clock does not guarantee a faster CPU.** CPUs from different generations can differ a lot in real performance even at the same clock — like a modern stove with a stronger flame that cooks more food in the same time.
2. The clock is only the top speed for a moment (called boost clock); while running at full load for a long time it may drop a little (called base clock).

### More cores or higher clock? It depends what you do

| Use case | What it relies on more | Why |
| --- | --- | --- |
| Browsing, watching video, office work | Single-core speed | Work comes one task after another, rarely filling every core |
| Gaming | Mostly single-core speed | Many games depend on immediate response for each frame |
| Video transcoding, file compression | Multiple cores | A large amount of data can be split into many pieces and computed at once |
| Lots of programs and tabs open at once | More cores + more memory | Every program needs someone to look after it |

:::tip[💡 Tip]
When reading CPU specs, do not stare at a single number. Look at cores, threads, clock speed and generation together, and match them against what you actually do — then no single number can lead you astray.
:::

:::warning[⚠️ Common mistakes]
“Higher clock always means faster” is the most common misunderstanding. An older architecture at a high clock often loses to a newer architecture at a lower clock — just as an old car floored may still not catch a new car at a moderate speed.
:::

:::example[📝 Example 1: Two chefs — which one suits her better?]
**Question**: Xiao Qing is buying a CPU and has two options. A: 6 cores, 12 threads, clock 4.2 GHz. B: 8 cores, 16 threads, clock 3.6 GHz. She mostly plays games and edits video now and then. Which should she choose?

**Steps**:

1. Games first: most games rely on single-core response speed, and A has the higher clock, so it has the edge there.
2. Video editing next: editing and transcoding can use many cores, and B has more of them, so it has the advantage there.
3. Both meet the basic needs; the difference is in which you prefer. If she games far more than she edits, A suits her better; if she transcodes video often, B does.

**Answer**: Neither is “always better”. For gaming first, pick A; for frequent video editing, pick B. With budget and other parts in mind, check real reviews too — do not decide on numbers alone.
:::

:::example[📝 Example 2: Why more cores are not always better]
**Question**: Someone says “More cores is always stronger — just buy 16 cores.” Is that right?

**Steps**:

1. The benefit of more cores is “doing more things at once”. But if a program can only use one core at a time, the other cores just sit idle.
2. A newer generation with strong single-core performance may feel smoother in games and everyday use.
3. Many-core CPUs are usually more expensive and run hotter, so they need better cooling and a better power supply.

**Answer**: No. Choosing a CPU depends on your use: you need many cores when you often do several big jobs at once; for everyday browsing, office work and gaming, single-core speed often matters more.
:::

:::quiz[🧠 Quiz 2-2]
**1. What does “quad-core” mean?**
- [x] One CPU contains four small CPUs that can each handle work
- [ ] A computer can only run four programs
- [ ] The CPU’s clock speed is 4 GHz

> Explanation: A core is the unit inside a CPU that actually executes instructions; the core count tells you how many work paths can run at the same time.

**2. Which statement about clock speed is correct?**
- [x] A higher clock does not guarantee faster; architecture and generation matter too
- [ ] The higher the clock, the faster the computer, always
- [ ] Clock speed is measured in GB

> Explanation: Clock speed is how fast the computing beat goes, but different architectures do different amounts of work per beat, so speed cannot be judged by clock alone.

**3. Xiao Hua’s job is converting several hours of video to MP4 every day. Which CPU trait helps most?**
- [x] More cores, so many segments can be processed at once
- [ ] High single-core clock is enough; core count does not matter
- [ ] A high screen refresh rate

> Explanation: Video transcoding can split the work into many chunks that run in parallel, so more cores greatly shorten the time.
:::

## 2-3 Reading model names and specs

CPU model names look like a string of code, but there is a fixed way to read them. Once you know it, you can tell roughly what class a CPU is and which generation it belongs to.

### Reading Intel: Core i5-13400

Take **Core i5-13400** as an example:

| Part | Meaning |
| --- | --- |
| Core | Intel’s series name |
| i5 | Tier: i3 entry, i5 mainstream, i7 advanced, i9 high-end |
| 13 | 13th generation (the bigger the number, the newer) |
| 400 | Model tier within this generation |
| Suffix | K means overclockable, F means no built-in graphics, H and U are laptop versions |

### Reading AMD: Ryzen 5 7600

Take **Ryzen 5 7600** as an example:

| Part | Meaning |
| --- | --- |
| Ryzen | AMD’s series name |
| 5 | Tier: 3, 5, 7, 9 — the bigger the number, the higher the tier |
| 7 | Generation: the 7000 series (usually a newer generation) |
| 600 | Model tier within this generation |
| Suffix | X means a higher clock, G means built-in graphics, U and H are laptop versions |

Note that both makers adjust their naming rules every few years, and new models after 2025–2026 may change again. **The most reliable way is to check the official spec sheet**, not to guess from memory.

### Other important columns on a spec sheet

| Spec field | In plain words | Why it matters |
| --- | --- | --- |
| Cache (L1 / L2 / L3) | Very fast small memory inside the CPU | Bigger cache means less waiting for memory and steadier performance |
| Socket | The type of connector that seats the CPU in the motherboard | Must match the motherboard; if it does not fit, it does not fit |
| TDP (power) | Thermal design power, in watts (W) | Higher numbers usually mean more power draw and heat; cooler and power supply must keep up |
| Integrated graphics | Graphics built into the CPU | Without a separate graphics card, this can still drive a display |
| Cores / threads | How much work can be handled at once | Most noticeable in multitasking, transcoding and editing |

Of these, **cache** deserves a note: think of it as the sticky note in the chef’s hand (L1), the drawer beside them (L2) and the bookshelf in the kitchen (L3). The most-used data sits closest, so the CPU does not have to run back to the warehouse (memory) each time. The bigger the cache, the less often the CPU has to stop and wait for data.

The **socket** is where you must not slip up when buying. For example, if a CPU uses the LGA1700 socket it must go with an LGA1700 motherboard; the same goes for AMD’s AM5, which only pairs with AM5 motherboards. If the sockets differ, it will not go in even if the pins look similar.

:::tip[💡 Tip]
When checking CPU specs, hold on to three keywords: **core count, clock speed, socket**. The first two decide performance and use; the last decides whether the motherboard can go with it.
:::

:::warning[⚠️ Common mistakes]
Taking “a bigger tier number” to mean “newer” is a common mix-up. An i5 can be a newer generation than an i7: a newer i5 sometimes beats an older i7. **Check generation first, tier second.**
:::

:::example[📝 Example 1: Reading a pair of model names]
**Question**: Say what tier and which generation “Core i7-14700” and “Ryzen 7 7700” are.

**Steps**:

1. Core i7-14700: Core is Intel’s series, i7 is the tier, 14 means the 14th generation, and 700 is the model tier.
2. Ryzen 7 7700: Ryzen is AMD’s series, 7 is the tier, the first digit 7 means the 7000 series (a newer generation), and 700 is the model tier.
3. Both belong to the “upper-middle” tier, suited to gaming and content creation.

**Answer**: Core i7-14700 is an Intel 14th-generation i7; Ryzen 7 7700 is a Ryzen 7 from AMD’s Ryzen 7000 series. For real performance, still check reviews.
:::

:::example[📝 Example 2: Will this CPU fit this motherboard?]
**Question**: Xiao Qiang bought a CPU with an LGA1700 socket, but the motherboard he has is AM5. Can he just install it?

**Steps**:

1. The socket is the type of connector joining CPU and motherboard; the two sides must match.
2. This CPU needs an LGA1700 motherboard, and the one he has is AM5 — completely different.
3. The shape, pin count and keying notch are all different; forcing it will damage parts.

**Answer**: No. He has to change to an LGA1700 motherboard, or change to an AM5 CPU.
:::

:::quiz[🧠 Quiz 2-3]
**1. In “Core i5-13400”, what does the “13” mean?**
- [x] 13th generation
- [ ] 13 cores
- [ ] A 13 GHz clock speed

> Explanation: In Intel model names, the digits right after the tier stand for the generation — for example, 13 is the 13th generation.

**2. When buying a CPU and a motherboard together, what must match?**
- [x] The socket type
- [ ] The brand colour
- [ ] The hard drive capacity

> Explanation: The CPU socket must match the motherboard, for example LGA1700 with LGA1700, AM5 with AM5.

**3. What is the main job of the cache?**
- [x] Let the CPU fetch frequently used data quickly inside itself, cutting waiting
- [ ] Store users’ files for the long term
- [ ] Cool the CPU

> Explanation: The cache is very fast small memory inside the CPU, used to hold frequent data and instructions; it is faster than main memory.
:::

## 2-4 Cooler and installation: why a CPU needs cooling

A CPU performs billions of operations per second; as current passes through billions of tiny transistors, **part of the electrical energy turns into heat**. That is why a CPU gets hot — and why it must have a cooler on top.

### What happens when it gets too hot

The CPU has a protection mechanism inside:

- When the temperature reaches a certain point, it first **throttles** (lowers its clock) to reduce heat — this is called thermal throttling. You will notice the computer suddenly stuttering or the game dropping frames.
- If it climbs further, it **shuts down automatically** to avoid burning out.

So cooling is not “only for enthusiasts”; it is a basic need of every computer.

### How a cooler carries the heat away

A cooler usually has three parts:

| Part | Job |
| --- | --- |
| Thermal paste | Spread between the CPU and the cooler, filling invisible gaps so heat passes across more easily |
| Heat-sink fins | A large metal fin stack that carries heat from the CPU to its surface and hands it to the air |
| Fan | Blows the hot air away and brings cool air in |

There are three common cooling setups:

- **Stock cooler**: the small fan bundled when you buy the CPU. Plenty for everyday use; its drawback is noise.
- **Tower cooler**: a big block of metal fins plus a fan. Good cooling and quieter — the upgrade most people choose.
- **All-in-one liquid cooler**: tubes carry heat to a radiator on the case, where it is released. It looks good and takes little room, but costs more and has the risk of a pump failure.

### A few key points for installation

1. **Line up the orientation**: the cooler and the CPU both have notches or marks; it only goes on the right way round.
2. **Tighten evenly**: if the cooler has four screws, tighten them diagonally a little at a time — do not drive one in all the way.
3. **Do not forget the fan power**: a cooler installed with a fan that never spins is as good as not installed. The fan cable goes to the header marked CPU_FAN on the motherboard.
4. **Remember to peel the protective film**: many new coolers have a clear plastic sheet on the base; leaving it on is like cooling through a blanket.

After installation, you can enter the motherboard setup screen at boot to see temperatures, or watch them in a monitoring program (for example HWMonitor, HWiNFO, Core Temp). Normal idle is roughly the thirties to fifties in degrees Celsius, and seventies to eighties at full load is common too; if it keeps approaching a hundred, check the thermal paste, the fan and dust.

:::tip[💡 Tip]
When cleaning the inside of a computer, dust on the cooler fins is enemy number one. Blow it off with an air blower or compressed air, and the computer often turns quiet and cool again.
:::

:::warning[⚠️ Common mistakes]
“The more thermal paste, the better” is wrong. Paste is only there to fill gaps; too much actually blocks heat transfer and may spill over the side. A grain-of-rice-sized amount, spread evenly, is enough.
:::

:::example[📝 Example 1: The computer stutters when gaming — what could be wrong?]
**Question**: Xiao Lin finds the computer perfectly smooth for browsing, but when gaming it slows down clearly after ten minutes or so and the fan gets loud. What could be the cause, and how do you check?

**Steps**:

1. During gaming the CPU works at full tilt and produces more heat; a louder fan is a normal response.
2. But if it slows down after ten minutes, the temperature is probably too high and the CPU has started thermal throttling.
3. Check temperatures with a monitoring program and look at: has the cooler come loose? Is the fan spinning? Has the thermal paste dried out? Are the fins clogged with dust?

**Answer**: Most likely thermal throttling. Clear the dust and confirm the fan spins first; if it still runs hot, reapply thermal paste or fit a better cooler.
:::

:::example[📝 Example 2: Should she upgrade the cooler?]
**Question**: Xiao Mei’s computer was built two years ago and uses the stock cooler. She only does office work and watches video, and everything is fine. She wonders “Should I switch to a tower cooler?” What would you advise?

**Steps**:

1. Her use is office work and video, so the CPU rarely runs at full speed.
2. As long as temperatures are normal and there is no throttling, the stock cooler is enough.
3. Rather than upgrade the cooler, she can keep the money for something else — or wait until she games or edits video.

**Answer**: No special upgrade is needed for now. Watch the temperatures first; if her use gets heavier later or throttling appears, then a new cooler is worth it.
:::

:::quiz[🧠 Quiz 2-4]
**1. Why does a CPU need a cooler?**
- [x] It produces heat while computing, and too much heat causes throttling or shutdown
- [ ] Because a cooler can raise the clock speed
- [ ] Because a CPU cannot get power without a cooler

> Explanation: Current through transistors produces heat; overheating makes the CPU throttle or even shut down for protection, so a cooler is needed to carry the heat away.

**2. What is thermal paste for?**
- [x] Filling the tiny gaps between the CPU and the cooler to help heat transfer
- [ ] Gluing the CPU permanently to the motherboard
- [ ] Making the fan spin faster

> Explanation: Thermal paste is not glue; it is a heat-conducting medium that fills gaps in the contact surface to improve cooling.

**3. After fitting the cooler, what is the next thing most often forgotten?**
- [x] Plugging the fan’s power cable into the motherboard
- [ ] Lifting the CPU out and putting it back again
- [ ] Connecting the monitor cable to the cooler

> Explanation: With the cooler fitted but the fan unpowered, heat still builds up. Be sure to plug the fan cable into the fan header on the motherboard.
:::

:::try[🧪 Try it]
Find the CPU model of the computer you use now (on Windows, see the “Performance” tab of Task Manager; on macOS, see “About This Mac”). Write down the model, then think: is it Intel or AMD? Which generation is it? How many cores? Then take a photo of the spec screen with your phone as a record of your learning.
:::

:::challenge[🔥 Challenge]
Find two CPUs of similar price online (say one Intel and one AMD), and make a table comparing their core count, thread count, clock speed, cache and TDP. Then write three sentences: what kind of person is one suited to? What kind is the other suited to? Which would you choose yourself, and why?
:::

:::key[🔑 Key terms]
**CPU (central processing unit)**: the part of a computer that executes instructions, computes and makes decisions. **Core**: a unit inside a CPU that actually does work; one CPU can have several cores. **Thread**: a line of work that can be scheduled; one core can be made to act as several threads by a technique. **Clock**: the CPU’s heartbeat, in GHz — billions of ticks per second. **Cache**: very fast small memory inside the CPU. **Socket**: the connector that joins the CPU to the motherboard. **TDP**: thermal design power — roughly how much heat the CPU gives off. **Thermal paste**: heat-conducting material that fills the gap between CPU and cooler. **Thermal throttling**: the CPU lowering its clock automatically when it gets too hot, to reduce heat.
:::

:::exam[🏆 Chapter 2 exam]
**1. In the CPU’s four-step cycle, which step is “working out what this instruction is asking for”?**
- [x] Decode
- [ ] Fetch
- [ ] Write back

> Explanation: Fetch gets the instruction, decode works out its meaning, execute does the work, and write back stores the result.

**2. What does “8 cores, 16 threads” mean?**
- [x] Eight physical cores that provide sixteen threads of work through a technique
- [ ] Sixteen cores and eight threads
- [ ] A clock speed of 8.16 GHz

> Explanation: The core count is the number of physical units; the thread count is the number of work lines that can run at once after adding techniques such as Hyper-Threading.

**3. Which statement about clock speed is correct?**
- [x] Clock speed is the number of ticks per second; higher does not always mean faster overall
- [ ] Clock speed is measured in MB
- [ ] A higher clock means more cores

> Explanation: Clock speed is measured in GHz and is the number of beats per second; performance also depends on architecture, generation and core count.

**4. In “Core i5-13400”, what does “i5” mean?**
- [x] The product tier
- [ ] The number of cores
- [ ] The cache capacity

> Explanation: i3, i5, i7 and i9 are Intel’s tier classes, and i5 is the mainstream tier.

**5. Which field decides whether a CPU will fit a given motherboard?**
- [x] The socket
- [ ] The clock speed
- [ ] The cache capacity

> Explanation: The CPU and motherboard sockets must be exactly the same, for example LGA1700 with LGA1700, AM5 with AM5.

**6. What is the cache?**
- [x] Very fast small memory inside the CPU that holds frequently used data
- [ ] A type of cooler
- [ ] A slot on the motherboard

> Explanation: The cache sits inside the CPU and is faster than main memory, cutting the time the CPU spends waiting for data.

**7. Why does a CPU get hot?**
- [x] Current passes through many transistors and some electrical energy becomes heat
- [ ] Because the air the fan blows out is warm
- [ ] Because the screen is too bright

> Explanation: A CPU holds billions of transistors; current flows through them during computing, and part of the electrical energy naturally turns into heat.

**8. When the temperature gets too high, what does the CPU usually do first?**
- [x] Lower its clock automatically (thermal throttling)
- [ ] Immediately delete all the data on the computer
- [ ] Automatically add cores

> Explanation: Faced with overheating, the CPU first throttles to cut heat; the shutdown protection only kicks in if it keeps climbing.

**9. How much thermal paste should you apply?**
- [x] About a grain of rice, spread evenly
- [ ] A thick layer over the whole CPU surface
- [ ] It is better not to apply any

> Explanation: Thermal paste only fills gaps, so a thin layer is enough; too much actually hurts heat transfer.

**10. A CPU has an LGA1700 socket. Which of these motherboards can it go with?**
- [x] A motherboard marked LGA1700
- [ ] A motherboard marked AM5
- [ ] Any motherboard at all

> Explanation: The sockets must match; an LGA1700 CPU can only use an LGA1700 motherboard.
:::
