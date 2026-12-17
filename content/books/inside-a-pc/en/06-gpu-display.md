---
title: 'Graphics Cards and Monitors: Turning Data into Pictures'
order: 6
level: 1
minutes: 18
summary: 'Meet how a graphics card and a monitor turn data into a picture: what the GPU does, integrated graphics versus a discrete card, how to read the specs, and what level each kind of use needs.'
---

:::note[📌 Chapter overview]
This chapter looks at how a computer turns “data” into the “picture” you can see. We will first meet the GPU, the chip that does nothing but calculate pictures; then tell integrated graphics and a discrete graphics card apart; learn to read graphics-card and monitor specs; and finally decide, based on what you actually use a computer for, which level you need.
:::

## 6-1 What a graphics card does

In the last few chapters we met the computer’s “thinking”, “temporary storage” and “long-term storage”: the CPU does the computing, memory holds things for a while, and the disk keeps them. But all these parts pass back and forth is 0s and 1s, which the human eye cannot see. Turning that data into the words, photos and game scenes on a screen is the job of the **graphics card**, also often called the **graphics processing unit** (GPU, Graphics Processing Unit).

Its work can be put in one sentence: **work out every point in the picture, then send it to the screen to be displayed.**

A picture is really made of lots of tiny dots called **pixels**. On a 1920 × 1080 screen there are 1920 dots across and 1080 dots down — about 2.07 million pixels in all. The colour each pixel should show has to be worked out separately; add changes in lighting, shadow and depth, and the amount of calculation grows even more.

If a game changes the picture 60 times a second (that is, 60 fps), it has to work out “2.07 million pixels × 60” every second — about 120 million pixel calculations. A CPU can calculate all sorts of things, but what it is good at is “one complex thing at a time”; doing “the same simple thing millions of times” is exactly what a GPU is born for.

Put the two kinds of chip side by side:

| Comparison | CPU | GPU |
| --- | --- | --- |
| Work it is good at | A few complex tasks that must be done in order | Huge numbers of repeated tasks that can run at the same time |
| Inside | A few powerful cores (for example 4 to 16) | Thousands of smaller arithmetic units |
| Everyday analogy | A senior manager who can handle any tricky problem | A whole gang of student helpers all doing the same job at once |
| Good at | Booting the system, running the OS, complex decisions | Calculating pixels, 3D scenes, video encoding, AI computation |

This is not a question of which one is stronger; it is a division of labour. A CPU is like a manager who can do anything, and a GPU is like a whole workshop floor; when you need to “calculate many similar things at the same time”, handing it to the GPU is fastest. Today GPUs also do video export, 3D rendering, and even AI training and image generation, not just drawing pictures.

A discrete graphics card is a circuit board that plugs into the computer. On it are the GPU chip, its own **video memory** (VRAM), power circuitry and a cooling fan. Why does a graphics card need its own memory? Because the textures, models and frame data to be drawn are bulky: keeping them next to the GPU means it does not have to go back across to main memory every time, so it can keep up.

:::tip[💡 Tip]
To remember what a GPU is good at, think “do the same thing many times”: every pixel on the screen needs its colour worked out. A CPU suits “do one hard thing at a time”; a GPU suits “do lots of identical things at the same time”.
:::

:::warning[⚠️ Common mistakes]
“Graphics card” and “monitor” are two different things. The graphics card (GPU) sits inside the computer and works out the picture — people shorten it to “graphics card”; the monitor is the screen that displays the result. When someone says “get a better graphics card”, they mean the card inside the computer, not a bigger screen.
:::

:::example[📝 Example 1: Should this job go to the CPU or the GPU?]
**Question**: Of the following four jobs, which go mainly to the CPU and which mainly to the GPU? ① the operating system opening a program ② a game calculating the light and shadow on a whole field of grass ③ a spreadsheet adding up a whole column ④ a video converter shrinking 4K frames down to 1080p.

**Steps**:

1. Opening a program is a system-level decision with a before-and-after order → CPU.
2. The light and shadow on a field of grass is millions of pixels each doing a similar calculation → GPU.
3. A spreadsheet total involves many numbers, but it is a small amount of sequential work → CPU.
4. Shrinking each frame is the same operation repeated for every pixel of every frame → mostly the GPU (in practice the two work together).

**Answer**: ①③ go mainly to the CPU, ②④ mainly to the GPU. The key question is “a few complex tasks” or “huge numbers of repeated ones”.
:::

:::example[📝 Example 2: Why is there so much to do for every frame?]
**Question**: A 2560 × 1440 screen refreshes 144 times a second. Estimate how many pixels must be handled per second, and explain why this needs a GPU.

**Steps**:

1. First count the pixels in one frame: 2560 × 1440 = 3,686,400, about 3.69 million pixels.
2. There are 144 frames a second: 3.69 million × 144, about 530 million pixels.
3. Besides colour, each pixel also needs lighting, shadow and transparency worked out — several times the work again.
4. A job where “the same calculation is repeated hundreds of millions of times” can only keep up on a GPU with thousands of small arithmetic units.

**Answer**: About 530 million pixels per second; huge amounts of repeated parallel calculation are exactly what a GPU is for.
:::

:::quiz[🧠 Quiz 6-1]
**1. What kind of work is the GPU best at?**
- [x] Doing a huge number of similar calculations at the same time
- [ ] Handling one very complex task that needs judgement
- [ ] Keeping photos and documents for the long term

> Explanation: A GPU contains a great many small arithmetic units, so it suits repeating the same calculation millions of times; complex judgement is a CPU’s job, and long-term keeping is the job of storage.

**2. What is one frame on a screen made of?**
- [x] Millions of pixels, each with its own colour
- [ ] One single continuous, uniform colour
- [ ] Only text, with no shapes

> Explanation: A picture is made of pixel dots; the higher the resolution, the more pixels there are and the more data has to be calculated.

**3. Which of these jobs least needs a discrete graphics card?**
- [x] Writing reports, browsing the web, watching videos
- [ ] Playing 3D games
- [ ] Editing high-definition video

> Explanation: Documents and video need little picture calculation, so integrated graphics is enough; 3D games and video editing are what need a stronger GPU.
:::

## 6-2 Integrated graphics and discrete graphics cards

You do not always need “another card plugged in” to get graphics capability. There are two common forms:

**Integrated graphics** (also called **iGPU**): the drawing capability is built into the CPU or the motherboard chip. It has no video memory of its own and shares main memory (RAM) with the system. Its advantages are low power use, no space taken and no extra cost; its downside is limited performance — a quality 3D game or video editing will struggle. But for documents, browsing, video and online meetings, integrated graphics is already more than enough.

**Discrete graphics card**: a separate circuit board that plugs into the motherboard’s **PCIe x16 slot**. It has a GPU chip, its own VRAM and a cooling fan, and many also need an extra power cable. Its advantages are strong performance and being able to be upgraded or replaced on its own; its downsides are higher power use, heat and the space it takes.

| Comparison | Integrated graphics | Discrete graphics card |
| --- | --- | --- |
| Location | Built into the CPU or the motherboard | A separate board in the PCIe x16 slot |
| Memory | Shares main memory with the system | Has its own VRAM |
| Power and heat | Lower power, little heat | More power, needs fan cooling |
| Suited to | Documents, browsing, video | 3D games, video editing, 3D modelling, AI computation |
| Can it be swapped? | Tied to the CPU or motherboard; cannot be swapped alone | Can be removed and replaced on its own |
| Cost | Usually nothing extra to buy | Needs its own budget |

Laptops often have both at once, called **dual graphics**: integrated graphics handles documents and browsing to save power, and when you start a 3D game or a video editor the system switches over to the discrete graphics card automatically. The system decides which chip to use from the workload at hand; you do not have to configure anything.

On a desktop, the discrete graphics card goes in the longest PCIe slot on the motherboard (usually the one nearest the CPU), and the end of the card also needs a power cable. Once it is installed, **the monitor cable must be plugged into the connector on the graphics card**. Plugged into the motherboard connector, it uses integrated graphics and the card is wasted.

:::tip[💡 Tip]
To check whether your computer has a discrete graphics card, open the “Performance” tab of Task Manager and see whether a GPU is listed by name. If all you see is an Intel, AMD or Qualcomm integrated-graphics name, you are probably running on integrated graphics.
:::

:::warning[⚠️ Common mistakes]
Not every CPU has integrated graphics built in. Some desktop processors have no integrated graphics at all, and if you buy one of those without a discrete graphics card, the screen shows nothing at all. Before buying parts, check the spec sheet for the “integrated graphics” line, or whether the shop warns “requires a discrete graphics card”.
:::

:::example[📝 Example 1: Should I buy a discrete graphics card?]
**Question**: Xiao Yun’s computer will be used by the whole family: writing reports and looking things up on the web, watching videos, and the occasional small browser game. The CPU already has integrated graphics. Does she need to buy a discrete graphics card as well?

**Steps**:

1. List the uses first: documents, browsing, video, small browser games.
2. None of these involves much picture calculation; integrated graphics can handle them.
3. A discrete card would bring no noticeable difference, only extra cost and power use.
4. Only if someone later wants 3D games or video editing is there a reason to add one.

**Answer**: No. For her uses integrated graphics is enough; putting the budget into memory or an SSD would be felt much more.
:::

:::example[📝 Example 2: Where should the monitor cable go?]
**Question**: Xiao Jie bought a discrete graphics card and installed it in the case, but plugged the monitor cable into the HDMI connector on the back of the motherboard. 3D games are still choppy. What is wrong?

**Steps**:

1. The video output on the motherboard normally goes through integrated graphics (the CPU’s drawing capability).
2. The discrete card is installed on the motherboard, and the card has its own output connectors too.
3. With the cable on the motherboard, the picture is produced by integrated graphics, so the discrete card does nothing at all.
4. Simply move the cable to the HDMI or DisplayPort connector on the graphics card.

**Answer**: The cable is in the wrong place. It must go into the output connector on the discrete graphics card for the card to do the drawing.
:::

:::quiz[🧠 Quiz 6-2]
**1. What is the biggest difference between integrated graphics and a discrete graphics card?**
- [x] A discrete graphics card has its own GPU chip and its own video memory
- [ ] Integrated graphics cannot be connected to a monitor
- [ ] A discrete graphics card always uses less power

> Explanation: A discrete graphics card is a separate board in a PCIe slot, with its own GPU and VRAM; integrated graphics shares main memory and uses less power.

**2. After installing a discrete graphics card, why should the monitor cable be plugged into the card?**
- [x] Only then will the picture be calculated by the graphics card
- [ ] The connectors on a graphics card look nicer
- [ ] Only if the motherboard connector is broken

> Explanation: The connectors on the motherboard lead to integrated graphics; only the graphics card’s own connector makes the card take over the output.

**3. Which statement about a laptop’s “dual graphics” is correct?**
- [x] The system switches automatically between integrated graphics and the discrete card according to the workload
- [ ] A laptop can only have one kind of graphics chip
- [ ] Dual graphics means two screens

> Explanation: To save power, a laptop normally uses integrated graphics and switches to the discrete card only when performance is needed; this happens automatically.
:::

## 6-3 How to read graphics card specs

The first time you see a graphics-card spec sheet, a wall of English letters and numbers can be frightening. In fact the usual fields come down to just a few once put in plain words:

| Spec field | In plain words | Typical examples |
| --- | --- | --- |
| Model | Which generation, which tier | RTX 4060, RX 7600, Arc B580 |
| Video memory (VRAM) | The card’s own memory, holding textures and frame data | 8 GB, 12 GB, 16 GB |
| Power connector | The extra power cable the card needs | 8-pin; new high-end cards often 16-pin |
| Recommended power supply | How big the whole computer’s power supply should be | About 450 to 850 W |
| Card length and thickness | Whether the case will fit it | About 20 to 35 cm long, about 2 to 3 slots |
| Output connectors | Which kind of monitor cable to use | HDMI, DisplayPort |
| Cooling design | How the fans and heatsink are arranged | Two-fan, three-fan, blower |

Start with the model. A graphics card’s model usually carries two numbers: a generation and a tier:

- **NVIDIA GeForce RTX**: for example RTX 4060, RTX 5060. The first two digits are the generation and the rest is the tier: 60 is mid-range, 70 higher, 80 very high, 90 the top; there is sometimes a Ti or Super suffix meaning a strengthened version within the same tier.
- **AMD Radeon RX**: for example RX 7600, RX 9060. The first digit is the generation, the rest is the tier.
- **Intel Arc**: for example Arc B580, where the letter stands for the generation and the following digits for the tier.

One thing to watch: **a bigger number does not always mean newer**. For example, a 90-tier card from the previous generation, even though its generation number is smaller, can still beat a 60-tier card of the new generation in some respects. Compare graphics cards on three things together: “generation, tier, memory capacity”.

Next is **video memory (VRAM)**. It holds textures, models, frame buffers and the like. The higher the resolution, the higher the quality settings and the bigger the video project, the more memory is needed. Broadly speaking, 8 GB is enough for 1080p gaming and everyday use; 12 to 16 GB suits 1440p and above, or creative work such as video editing, 3D modelling and AI image generation.

Then comes **power**. A discrete graphics card is one of the thirstiest parts in the computer: the slot on the motherboard is not enough, and a PCIe power cable has to come from the power supply (usually 8-pin; a new high-end card may be 16-pin). The “recommended power supply” on the spec sheet is a reference figure for how big the whole computer’s power supply should be at least; if yours is too small, the machine may not start or may keep restarting.

Finally the **monitor** specs, which decide how the picture the card has calculated is presented:

| Monitor spec | In plain words | Typical values |
| --- | --- | --- |
| Resolution | How many pixels the picture has; higher is finer | 1920 × 1080 (1080p), 2560 × 1440 (1440p), 3840 × 2160 (4K) |
| Refresh rate | How many frames the screen can show per second | 60 Hz, 120 Hz, 144 Hz, 165 Hz |
| Response time | How long a pixel takes to change colour | About 1 to 5 milliseconds; lower means less blur |
| Panel | The screen’s display technology | IPS, VA and OLED each have pros and cons |
| Connector | Which cable connects to the graphics card | HDMI, DisplayPort, USB-C |

The higher the resolution, the finer the picture — but the more pixels the GPU must calculate. The higher the refresh rate, the smoother the motion — but the more frames the GPU must produce every second. So “how strong the graphics card is” and “how high the monitor spec is” have to be considered together.

:::tip[💡 Tip]
When reading graphics-card specs, just look at three things first: **generation and tier** (is it powerful enough), **VRAM capacity** (does the frame data fit), and **power and length** (will it fit in your computer). Things like fan count and fancy lighting come second.
:::

:::warning[⚠️ Common mistakes]
Do not judge performance by “the card is huge” or “it has lots of fans”. The outside size of a card and its fan count have no direct bearing on actual performance, and the same model can have different makers’ cooling designs. What matters is the GPU model, the VRAM capacity and the generation.
:::

:::example[📝 Example 1: Reading a set of graphics card specs]
**Question**: Xiao Hua is eyeing a graphics card whose spec sheet reads “RTX 5060, 8 GB GDDR7, PCIe x16, single 8-pin power, recommended 550 W supply, 24 cm long, HDMI and DisplayPort outputs”. Explain what these fields mean in plain words, and answer: what use is it best for?

**Steps**:

1. RTX 5060: RTX is NVIDIA’s series, 50 is the generation, 60 is the mid-range tier.
2. 8 GB GDDR7: the card has 8 GB of dedicated video memory, on the new-generation GDDR7 standard.
3. PCIe x16: it goes in the motherboard’s PCIe x16 slot; single 8-pin: it needs one 8-pin power cable.
4. Recommended 550 W: the whole computer’s power supply should be about 550 W; 24 cm long: check that the case has room.
5. 8 GB of memory is just right for 1080p gaming and everyday use; 1440p or video editing gets tight.

**Answer**: It is a mid-range card, suited to 1080p gaming and entry-level creative work; before installing, check the case length and the power supply wattage.
:::

:::example[📝 Example 2: What do this monitor’s specs mean?]
**Question**: A monitor’s spec reads “27-inch, 2560 × 1440, IPS, 165 Hz, DisplayPort 1.4, HDMI 2.1”. Explain what these figures mean and what kind of graphics card it suits.

**Steps**:

1. 27-inch is the diagonal length of the screen.
2. 2560 × 1440 is the resolution, that is 1440p, about 3.69 million pixels on the screen.
3. IPS is the panel type, known for wide viewing angles and stable colours.
4. 165 Hz is the refresh rate: it can display up to 165 frames a second, good for gaming.
5. It can connect over DisplayPort or HDMI; 1440p at 165 Hz is a lot of calculation, so a mid-range or better discrete graphics card is recommended.

**Answer**: It is a 27-inch 1440p high-refresh-rate monitor, suited to gaming; to make use of that refresh rate, the graphics card needs to be mid-range or above.
:::

:::quiz[🧠 Quiz 6-3]
**1. In the model name “RTX 4060”, what does the “40” usually stand for?**
- [x] The generation
- [ ] The memory capacity
- [ ] The number of fans

> Explanation: In NVIDIA’s model names, the first two digits are the generation and the last two the tier (60 is mid-range).

**2. Which of these is NOT something a graphics-card spec sheet lists?**
- [x] The speed ratings of the main memory (RAM)
- [ ] The recommended power supply wattage
- [ ] The video memory (VRAM) capacity

> Explanation: The speed rating of main memory is a memory spec; a graphics-card spec sheet lists VRAM, power, length and other things that belong to the card itself.

**3. A monitor is marked “144 Hz”. What does that mean?**
- [x] The screen can refresh up to 144 times a second
- [ ] The screen’s aspect ratio is 144 to 1
- [ ] The screen’s resolution is 1.44 million pixels

> Explanation: Hz is a unit of frequency; a 144 Hz refresh rate means it can show up to 144 frames per second, and higher is smoother.
:::

## 6-4 What kind of graphics card do you need?

Once the specs make sense, the next question is: **which level do I need?** The rule is “look at the use first, then the specs”, not “the pricier the better”.

| Use | Recommended graphics card level |
| --- | --- |
| Documents, browsing, video, online meetings | Integrated graphics is enough |
| Light gaming at 1080p | Entry-level discrete graphics card |
| 1080p at high quality or 1440p gaming, high refresh rate | Mid-range or above discrete graphics card |
| 4K gaming, chasing ray-tracing effects | High-end discrete graphics card |
| Video editing, 3D modelling, AI image generation | Care about VRAM capacity and computing power; 12 to 16 GB or more is safer |

When choosing, consider the **whole system** together — not just one card:

- **The monitor’s resolution**: the higher the resolution, the more pixels the card must calculate. The same card that runs smoothly at 1080p may struggle at 4K.
- **The power supply’s wattage and connectors**: too small, or without the right power cables, and the card will be unstable.
- **Case space**: graphics cards keep getting longer and thicker; before buying, measure the room inside the case and the slots the card takes.
- **Whether the CPU can keep up**: if the CPU is too old, a strong graphics card may never show its worth; this is called a “bottleneck”.

There is one more common problem: buying a high-refresh-rate monitor but driving it with integrated graphics — the picture still will not get smooth. **The monitor, the graphics card and the CPU must match one another**; if any link is weak, the whole result is held back.

:::tip[💡 Tip]
Before upgrading, open Task Manager and look at the graphics card’s usage: if GPU usage is often near maximum in 3D games, a new graphics card will be felt; if the GPU sits idle while the CPU is pegged at 100%, what needs upgrading is the CPU or more memory.
:::

:::warning[⚠️ Common mistakes]
Do not decide just because “the card is huge” or “it has lots of fans”, and do not equate “has a discrete GPU” with “good performance”: an entry-level discrete card may be only a little better than integrated graphics. Before buying, look up reviews and specs for the actual model.
:::

:::example[📝 Example 1: Picking a graphics card level for three people]
**Question**: ① Teacher Zhang only uses the computer for documents and YouTube; ② Xiao Hao wants to play light games on a 1080p screen; ③ Xiao Mei wants to edit 4K video and make 3D animation. What level of graphics card does each one need?

**Steps**:

1. Teacher Zhang’s uses are documents and video, with little picture calculation → integrated graphics is enough.
2. Xiao Hao plays 1080p games → an entry-level discrete card will do.
3. Xiao Mei does 4K editing and 3D animation, needing lots of video memory and computing power → upper-mid-range or above, with 12 to 16 GB of VRAM or more.
4. None of the three needs “the most expensive one”, only one that fits their use.

**Answer**: ① integrated graphics ② entry-level discrete graphics card ③ upper-mid-range discrete graphics card (with VRAM capacity in mind).
:::

:::example[📝 Example 2: Will this graphics card fit in my computer?]
**Question**: Xiao Yu wants to buy a graphics card that is “31 cm long, 3 slots thick, dual 8-pin power, recommended 750 W supply”. His case fits graphics cards up to 28 cm, and his power supply is 500 W with only one 8-pin cable. What happens if he just buys it?

**Steps**:

1. Length: 31 cm is longer than the 28 cm the case allows → it will not go in, or it will clash with the front fans or the drive cage.
2. Thickness: with 3 slots, check that the slots below the motherboard are not blocked.
3. Power: the card needs two 8-pin cables, his supply has only one → not fully connected, it will not start.
4. Wattage: the label recommends 750 W and his supply is only 500 W → not enough power; it may keep restarting or even damage parts.

**Answer**: It will not fit, and even if squeezed in it cannot be powered steadily. He should first replace the case with one that fits and the power supply with one of enough wattage and the right connectors, or choose a shorter, less power-hungry graphics card.
:::

:::quiz[🧠 Quiz 6-4]
**1. Which uses least need an upgrade to a high-end discrete graphics card?**
- [x] Writing reports, browsing, watching videos
- [ ] 4K gaming
- [ ] 4K video editing

> Explanation: Documents and video need little picture calculation, so integrated graphics runs smoothly; 4K gaming and high-quality editing are what need upper-mid-range or better graphics cards.

**2. For 1440p high-refresh-rate gaming, besides the graphics card, what else should you check?**
- [x] The power supply wattage, case space and monitor specs all have to match
- [ ] Only that the graphics card is expensive enough
- [ ] Only that the monitor is replaced with a larger one

> Explanation: The graphics card, power supply, case and monitor affect one another; if any link is weak, the whole result suffers.

**3. After buying a new graphics card, 3D games are still not smooth, and you find the CPU pegged while the GPU sits idle. What is the problem?**
- [x] The CPU has become the bottleneck and is holding the graphics card back
- [ ] The graphics card is broken
- [ ] The monitor is too big

> Explanation: When the CPU cannot keep up, the graphics card sits idle waiting for data; that is a bottleneck. What needs upgrading here is the CPU, not another graphics card.
:::

:::try[🧪 Try it]
Open your computer’s Task Manager (on Windows, press Ctrl + Shift + Esc), switch to the “Performance” tab, and see whether a GPU is listed with its name and memory usage. Then go to Settings → Display and note your screen’s resolution and refresh rate. Compare with the tables in this chapter and think about which level your computer falls into.
:::

:::challenge[🔥 Challenge]
Make a little “graphics card and monitor profile” for the computer at home or at school: write down the graphics card model (or the integrated graphics name), the memory capacity, and the screen’s resolution and refresh rate, then use the tables in this chapter to judge which uses it suits and which use might be a struggle. If you cannot find the information, think about where it could be looked up (system settings, Device Manager, the maker’s spec sheet).
:::

:::key[🔑 Key terms]
**GPU (graphics processing unit)**: a chip built for huge numbers of repeated calculations, responsible for working out the picture. **Graphics card**: a circuit board carrying the GPU, video memory and a cooling fan, plugged into the motherboard’s PCIe x16 slot. **Video memory (VRAM)**: the graphics card’s own memory, holding textures and frame data. **Integrated graphics (iGPU)**: drawing capability built into the CPU or motherboard, sharing main memory. **Discrete graphics card**: a separate card with its own GPU and memory. **PCIe x16 slot**: the longest slot on the motherboard, used for the graphics card. **Pixel**: a small dot that makes up the picture. **Resolution**: how many pixels the picture has, for example 1920 × 1080. **Refresh rate**: how many frames the screen can show per second, in Hz. **fps**: frames per second.
:::

:::exam[🏆 Chapter 6 exam]
**1. What kind of work is the GPU best at?**
- [x] Repeating the same calculation many times at once
- [ ] Handling complex tasks that need step-by-step judgement
- [ ] Keeping files for the long term

> Explanation: A GPU has many small arithmetic units and suits parallel processing of huge numbers of repeated calculations; step-by-step judgement is the CPU’s speciality, and keeping files is the job of storage.

**2. What is the VRAM on a graphics card?**
- [x] Memory dedicated to the graphics card, holding textures and frame data
- [ ] The memory slots on the motherboard
- [ ] The wattage of the power supply

> Explanation: VRAM is video memory; a discrete graphics card has its own, used to hold picture-related data.

**3. Where is integrated graphics usually built?**
- [x] Inside the CPU or on the motherboard
- [ ] Inside the power supply
- [ ] Inside the hard disk

> Explanation: Integrated graphics is built into the CPU or motherboard; it has no dedicated memory and shares main memory with the system.

**4. After installing a discrete graphics card, where should the monitor cable be plugged in?**
- [x] The HDMI or DisplayPort connector on the graphics card
- [ ] A connector on the motherboard
- [ ] On the power supply

> Explanation: In the graphics card’s connector, the picture is calculated by the discrete card; in the motherboard it goes through integrated graphics.

**5. In the model “RX 7600”, what does the “7” usually stand for?**
- [x] The generation
- [ ] The video memory capacity
- [ ] The recommended power supply wattage

> Explanation: In AMD’s model names, the first digit is the generation and the following digits are the tier.

**6. Which statement about graphics card specs is correct?**
- [x] A bigger number does not always mean newer; look at the generation and the tier
- [ ] More fans always means stronger
- [ ] A bigger card always means better performance

> Explanation: Compare graphics cards on generation, tier and memory capacity; outside size and fan count are no guarantee of performance.

**7. What does “recommended power supply” mean?**
- [x] The wattage the whole computer’s power supply is recommended to have
- [ ] The weight of the graphics card itself
- [ ] The brightness of the screen

> Explanation: A graphics card uses a lot of power, so the spec sheet recommends a minimum wattage for the whole computer’s power supply.

**8. What does the monitor spec “2560 × 1440” mean?**
- [x] The resolution: that many pixels in all across the picture
- [ ] The screen’s refresh rate
- [ ] The length of the graphics card

> Explanation: This is the resolution: 2560 pixels across and 1440 pixels down, what people usually call 1440p.

**9. Which use most needs attention to the graphics card’s VRAM capacity and computing power?**
- [x] 4K video editing and 3D modelling
- [ ] Writing reports and sending email
- [ ] Online meetings

> Explanation: Video editing and 3D modelling handle a great deal of frame data, so they ask more of the GPU’s computing power and VRAM capacity.

**10. When upgrading a graphics card, which of these is NOT something you must check first?**
- [x] Whether the keyboard uses mechanical switches
- [ ] The power supply’s wattage and connectors
- [ ] Whether the case has room for the length of the graphics card

> Explanation: A graphics card upgrade requires checking power, case space and the motherboard slot; the keyboard type has nothing to do with the graphics card.
:::
