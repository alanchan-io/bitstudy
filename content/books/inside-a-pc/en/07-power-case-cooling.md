---
title: 'Power Supply, Case and Cooling: Delivering Power and Removing Heat'
order: 7
level: 1
minutes: 20
summary: 'Get to know the power supply, the case and cooling: how to read a power supply''s wattage, how air flows through a case, coolers and cleaning, and electrical safety.'
---

:::note[📌 Chapter overview]
In the previous chapters we met the CPU that does the computing, the motherboard that connects everything, the memory that holds working data temporarily, and the disk that keeps files. This chapter adds the three players that let all of them run safely: the **power supply unit** that brings electricity in, the **case** that holds the parts together, and the **cooling system** that carries heat away. After this chapter you will be able to read the wattage and certifications on a power supply, work out how a case's airflow should be arranged, and judge whether a computer is running too hot.
:::

## 7-1 The Power Supply Unit: the Heart of the Computer

The wall socket supplies 110 volts (or 220 volts) of **alternating current (AC)**, while every part inside a computer runs on low-voltage **direct current (DC)**. The component that turns AC into DC for the parts, and then distributes it to the motherboard, graphics card, drives and fans, is the **power supply unit** (PSU). Thinking of it as the heart of the computer fits well: if the heart stops beating, it does not matter how healthy the other organs are.

A power supply outputs several different voltages: the motherboard and graphics card mostly need 12 volts, while drives, fans and some chips use 5 volts and 3.3 volts. All of this power leaves through the connectors on the power supply, so knowing the connectors matters:

| Connector | Mainly used by | What it looks like |
| --- | --- | --- |
| 24 pin motherboard power cable | The motherboard itself | The widest, multi-pin cable; plugs into the right side of the motherboard |
| 8 pin (or 4+4 pin) CPU power cable | Power near the CPU | Usually at the top-left corner of the motherboard, near the CPU socket |
| PCIe power cable (6 pin or 8 pin) | Dedicated graphics card | Plugs into the side of the graphics card; often a 6+2 pin pair |
| SATA power cable | Hard drives, SSDs, some fans | Flat, rectangular, with several connectors in a row |
| Molex (big 4 pin) | Older fans, expansion cards | Four thick pins; less common today |

When buying a power supply you will see three common terms; get their meanings clear first:

- **Wattage (W)**: how much power the unit can *continuously* supply. Higher wattage does not mean it uses more electricity — it is the upper limit of what it can supply.
- **80 PLUS certification**: tells you how much energy is "wasted" when the unit turns AC into DC. The higher the conversion efficiency, the less electricity is wasted and the less heat is produced. Common levels, from low to high, include White, Bronze, Silver, Gold, Platinum and Titanium; under a typical load, a White-rated unit is roughly 80% efficient and a Gold unit is close to 90%.
- **Modular**: you connect the cables you need and leave the rest out, so the inside of the case is tidier and airflow is smoother. A non-modular power supply has all its cables fixed to the body.

One more thing to keep in mind: **the power supply is the last part you should skimp on, and the last part you should buy carelessly**. When it fails, it often is not the only casualty — unstable voltages can take the motherboard or a drive down with it. So avoid power supplies of unknown origin, with no label, or with unclear labelling; pick a model with a clear rating label and safety certification.

:::tip[💡 Tip]
When looking at a power supply, check the certification logo after the name and the "continuous output wattage" first. Two units may both say 600 W: one brand writes "continuous output 600 W", another only "600 W max" — the latter usually means it can only reach that for a short time and cannot be treated as the normal rating.
:::

:::warning[⚠️ Common mistakes]
Treating "maximum wattage" as "continuous wattage" leads to the computer shutting down or rebooting as soon as it hits a heavy load. For a power supply, only the "continuous output" figure counts; all the other numbers are for reference.
:::

:::example[📝 Example 1: Where does this cable go?]
**Question**: Xiao Zhi is building a PC and has three cables in hand: the widest one, marked 24 pin; an 8 pin cable marked PCIe; and an 8 pin cable marked CPU. Where does each one go?

**Steps**:

1. The widest 24 pin cable has 24 pins and is for the motherboard itself; it goes into the longest socket on the edge of the motherboard.
2. The 8 pin cable marked "PCIe" is for a dedicated graphics card; if the card needs an 8 pin connector, this is the cable to use.
3. The 8 pin cable marked "CPU" powers the CPU; it goes in the top-left corner of the motherboard, near the CPU socket.

**Answer**: 24 pin into the motherboard, PCIe 8 pin into the graphics card, CPU 8 pin into the CPU power socket at the top-left of the motherboard. The three are not interchangeable; putting one in the wrong place or forcing it can stop the computer from starting and may even damage parts.
:::

:::example[📝 Example 2: Is this power supply clearly labelled?]
**Question**: Xiao Mei sees two power supplies. A only says "super powerful 700 W big wattage"; B says "continuous output 600 W, Bronze certified, modular". Which one is worth considering? Why?

**Steps**:

1. A only says "700 W", without saying whether that is continuous or maximum, and has no certification — not enough information.
2. B clearly states "continuous output 600 W", which is continuous delivery; a Bronze certification means efficiency and quality meet a certain standard, and being modular also makes cable tidying easy.
3. Finally you still need to see how many watts your own parts need, which we estimate in the next section.

**Answer**: B is the better candidate, because its wattage, certification and design are all clearly stated; A's number is bigger but does not say what kind of wattage it is. Look at "continuous output" and certification when buying a power supply, not just the size of the number.
:::

:::quiz[🧠 Quiz 7-1]
**1. What is the main job of a power supply unit?**
- [x] Turn the AC from the wall socket into DC the computer's parts can use, then distribute it to each part
- [ ] Extract the hot air from the computer
- [ ] Store the computer's files

> Explanation: A power supply's job is "convert and distribute": it turns AC into DC such as 12 volts and sends it through the cables to the motherboard, graphics card and drives.

**2. What does "80 PLUS Gold" on a power supply mean?**
- [x] It means its efficiency in converting power meets a relatively high standard
- [ ] It means it can output at most 80 W
- [ ] It means it can only be used for 80 minutes

> Explanation: 80 PLUS is an efficiency certification with levels such as White, Bronze, Silver and Gold; the higher the level, the less power is wasted in the conversion.

**3. Which of these cables should NOT be plugged into the CPU power socket?**
- [x] An 8 pin cable marked PCIe
- [ ] An 8 pin cable marked CPU
- [ ] A 4+4 pin cable marked CPU

> Explanation: PCIe power cables are for graphics cards; the CPU has its own 8 pin (or 4+4 pin) cable. Their wiring differs, so they cannot be mixed up.
:::

## 7-2 How to Estimate Wattage

Many people think "wattage is how much electricity the computer uses", but the more accurate statement is: **a power supply's wattage is how much power it can supply at most**. Think of a tap whose maximum flow is fixed: the computer only draws the water it needs at any moment. Whether the wattage is enough depends on whether "what is needed" exceeds "what can be supplied".

Inside a desktop, the two biggest power consumers are usually the **CPU** and the **dedicated graphics card**. Memory, SSDs, fans, the motherboard and the network card add little — often just a few tens of watts between them. So when estimating, focus on the big two and ignore the rest:

| Type of computer | Main parts | Whole-system consumption (approx.) | Recommended PSU wattage |
| --- | --- | --- | --- |
| Office PC (web, reports, video) | CPU with integrated graphics | About 100 to 200 W | 300 to 400 W |
| Typical gaming PC | Mid-range CPU and dedicated graphics card | About 350 to 500 W | 550 to 750 W |
| High-end gaming or content-creation PC | High-end CPU and high-end graphics card | May exceed 600 W | 850 W or more |

A simple rough rule is: **add the CPU's TDP and the graphics card's TDP, add about 50 to 100 W for everything else, and then leave about 30% headroom.** For example, a 65 W CPU and a 200 W graphics card plus about 50 W for other parts comes to roughly 315 W; add 30% and that is about 410 W, so a 500 W power supply is very comfortable.

Why leave headroom? Three reasons: first, a power supply is less efficient and gets hotter when it runs close to full load; second, you may upgrade the graphics card or add a drive later; third, a power supply's output capability drops slightly after a few years of use. Leaving about 30% of headroom makes the computer quieter and more stable.

:::tip[💡 Tip]
Confirm two things: the power supply's "continuous output wattage", and the "recommended power supply wattage" printed in the graphics card's manual, which is usually a figure the maker has tested. Take whichever of the two is higher and you are unlikely to go wrong.
:::

:::warning[⚠️ Common mistakes]
Treating "maximum wattage" as "continuous wattage", or assuming a bigger number is automatically better. In fact, a 1000 W power supply of unknown origin may be less reliable than a certified 650 W unit.
:::

:::example[📝 Example 1: Estimate the wattage for this set of parts]
**Question**: Xiao Hua is building an office PC: the CPU's TDP is 65 W (with integrated graphics, so no dedicated card), 16 GB of memory, one SSD, and two case fans. Roughly how much does the whole system use, and what wattage power supply should be bought?

**Steps**:

1. The CPU is about 65 W.
2. There is no dedicated graphics card, so no separate graphics power to add.
3. The other parts (memory, SSD, fans, motherboard) add up to about 50 W.
4. Total is around 115 W; add 30% headroom and it is about 150 W.

**Answer**: The system uses little more than 100 W, so a 300 to 400 W office power supply is plenty; there is no need to buy a 750 W unit.
:::

:::example[📝 Example 2: A check before upgrading the graphics card]
**Question**: Xiao Mei's computer has a 450 W power supply and a 65 W CPU. She wants to install a graphics card whose label says "recommended power supply 650 W". Can she just swap it in?

**Steps**:

1. The graphics maker recommends 650 W, meaning the whole system draws a fair amount when the card runs at full speed.
2. Her existing power supply is only 450 W, well below the recommendation.
3. The CPU's 65 W alone is not the point; the graphics card and other parts must be added too.
4. So before swapping, she should first move to a certified power supply of 650 W or more, and check that it has enough PCIe connectors.

**Answer**: No, she cannot just swap it in. An undersized power supply makes the computer shut down during games or heavy loads; upgrade to a power supply that meets the recommendation first, then install the graphics card.
:::

:::quiz[🧠 Quiz 7-2]
**1. When estimating a whole computer's power use, which two parts matter most?**
- [x] The CPU and the dedicated graphics card
- [ ] The keyboard and the mouse
- [ ] The case and the monitor

> Explanation: The CPU and the dedicated graphics card are the two biggest power consumers in a desktop; everything else usually adds up to only a few tens of watts.

**2. Why is it recommended to leave "about 30% headroom" when choosing a power supply?**
- [x] So the unit need not run at full load all the time, stays more stable, and leaves room for future upgrades
- [ ] Because higher wattage means lower electricity use
- [ ] Because 30% of the wattage helps store your files

> Explanation: Headroom lets the power supply run in its more efficient range, keeps temperatures lower and the system quieter, and leaves room for later upgrades.

**3. A computer has a 65 W CPU, a 200 W graphics card and about 50 W of other parts. Using the rough method in this book, which power supply is a good fit?**
- [x] About 500 W
- [ ] About 150 W
- [ ] About 1200 W

> Explanation: 65 + 200 + 50 = 315 W; add 30% and that is about 410 W, so a power supply of around 500 W is enough.
:::

## 7-3 The Case and Airflow

A case is not just a "box". It decides whether parts will fit, how air flows through, where dust gets in, and how quiet the computer is. The first thing to match when buying a case is **size**: motherboards come in different sizes, and the case has to match the right one for the board to fit.

| Case type | Motherboards it roughly fits | Characteristics |
| --- | --- | --- |
| Full Tower | Large motherboards | Most spacious; room for many drives and long graphics cards |
| Mid Tower | Standard ATX and smaller boards | The most common size, a balance of room and footprint |
| Small cases (Mini Tower etc.) | Small boards such as Mini-ITX | Space-saving, but fewer parts to choose from and cooling needs more care |

The path air takes through the inside of a case is called the **airflow**. The most basic principle is: **cool air comes in from the front or bottom, and hot air goes out the back or the top.** Because hot air rises, intake fans usually go at the front (blowing inward) and exhaust fans at the back or top (blowing outward). Get it backwards and the result is "hot air that never leaves the case".

Some details that relate to airflow:

- **Number and speed of fans**: more fans is not automatically better; the key is that "air in" and "air out" are roughly equal. Fan speed can be adjusted through the motherboard settings; there is no need to run at full speed all the time.
- **Dust filters**: the filters at the front and bottom of the case need regular cleaning. If too much dust piles up, air cannot get in and cooling suffers.
- **Cable management**: a thick bundle of power cables sitting in the airflow makes it harder for air to move. Tying the cables together and routing them along the edge is a free way to run cooler.
- **Front-panel connectors**: the power button, reset button, indicator lights and front USB ports on a case almost all plug into specific pins on the motherboard. The motherboard manual explains which pin does what. If they are wired wrongly you only get a light that does not light or a button that does nothing — in most cases nothing breaks — but the first time, follow the manual carefully.

:::tip[💡 Tip]
Look first at the **side** of a case: does it have a large mesh panel or intake opening? A case with a sealed glass front looks pretty, but its intake area is small, so cooling takes more thought.
:::

:::warning[⚠️ Common mistakes]
Mounting the front fan so it blows outward. The check is simple: look at the arrow on the side of the fan — the arrow points the way the air goes. The front should blow inward and the back should blow outward.
:::

:::example[📝 Example 1: Is this airflow right?]
**Question**: Xiao An's case has three fans: two at the front blowing into the case, one at the back blowing out of the case. Is that a sensible arrangement?

**Steps**:

1. The two front fans blowing inward bring cool outside air in, so more air comes in than goes out.
2. The one rear fan blowing outward pushes the hot air inside out.
3. Cool air in at the front, hot air out at the back — that matches the basic principle.
4. Because intake is greater than exhaust, the pressure inside the case is slightly higher, and air will still be pushed out through other mesh openings, so overall it is fine.

**Answer**: Sensible. Front in, back out is exactly the standard airflow direction; if you want it more balanced, you can add an outward-blowing fan at the top.
:::

:::example[📝 Example 2: What size case is this?]
**Question**: Xiao Jie has an ATX motherboard and buys a small case labelled "Mini-ITX only". What problem will there be?

**Steps**:

1. Mini-ITX is the smallest motherboard size.
2. An ATX motherboard is much bigger than Mini-ITX, and the screw holes are in different places.
3. So this motherboard simply will not fit in this small case.
4. Before buying, check the case's spec sheet: does the "supported motherboard form factors" list include ATX?

**Answer**: It will not fit. The case and motherboard sizes must match; before buying, confirm the case supports your motherboard's size.
:::

:::quiz[🧠 Quiz 7-3]
**1. What is the correct principle for case airflow?**
- [x] Cool air comes in from the front or bottom; hot air goes out the back or top
- [ ] Cool air comes in from the back; hot air goes out the front
- [ ] All fans blow outward so that there is no air inside the case

> Explanation: Hot air rises, so the usual arrangement is front-in/back-out and bottom-in/top-out; if the direction is reversed, the hot air cannot get out.

**2. Which of these is NOT a factor that affects case cooling?**
- [x] The colour of the keycaps on the keyboard
- [ ] The number and speed of the fans
- [ ] Whether the case's dust filter has been cleaned

> Explanation: Fans, airflow direction, dust and cable management all affect cooling; the colour of the keyboard has nothing to do with the temperature inside the case.

**3. Xiao Mei finds that pressing the power button on the front panel does nothing. What is the most likely cause?**
- [x] The front-panel connector is not correctly attached to the motherboard pins
- [ ] The case colour is too dark
- [ ] The monitor brightness is too low

> Explanation: The case's power button, indicator lights and front ports all need to be connected to the matching pins on the motherboard; if wired wrongly or not at all, the button does nothing.
:::

## 7-4 Cooling, Dust and Cleaning

Every part inside a computer does work, and some of that work becomes heat. If the heat cannot escape, parts first slow down (throttle), and in worse cases the computer shuts itself off to protect them. So cooling is not something only "enthusiasts need" — it is a basic function every computer must have.

There is really only one way to cool a computer: **let air flow past the hot parts and then out of the case.** Several parts do this job:

| Cooling part | What it cools | How it works |
| --- | --- | --- |
| CPU cooler | The CPU | A metal heatsink sits on the CPU and a fan blows the heat away |
| Graphics card fan | The chip on the graphics card | The card has its own heatsink and fan |
| Case fan | The whole case interior | Brings cool air in and pushes hot air out |
| Thermal paste | Between the CPU and the cooler | Fills the tiny gaps in the metal contact surface so heat crosses more easily |

There are two common cooling methods: **air cooling** (a heatsink plus a fan, i.e. a tower cooler) and **liquid cooling** (a pump sends liquid to a radiator, where fans blow the heat away). Many people assume liquid cooling is always quieter and stronger, but that is not necessarily true: an all-in-one liquid cooler adds a pump, and its fans may also be running at low load. Which one to choose depends on case space, budget and needs — liquid cooling is not a must.

Dust is the invisible enemy of cooling. Dust settles on heatsinks and filters, blocking the air, and the temperature slowly climbs. When cleaning, note:

1. **Turn the computer off and unplug the power cable first**, then wait a while for the parts to cool.
2. Use an **air blower (dust blower) or a soft brush** to remove the dust; do not hold a vacuum cleaner against the circuit board — its suction can pull small parts off and may also build up static.
3. Focus on the **dust filters, fan blades and heatsinks**, and do not press hard on the fan blades.
4. Clean as soon as dust appears; do not wait a year between cleanings. If the case sits on the floor, clean more often.

How do you know the computer is too hot? Some signs: fans that stay at full speed and make a racket; the picture slowing down for a moment then recovering while gaming; the computer shutting down for no reason; the top of the case feeling hot to the touch. When these happen, check in this order: "is the filter dirty → are the fans turning → is the airflow direction right → has the cooler come loose → has the thermal paste aged". Thermal paste dries out over time, and reapplying it can lower temperatures, but removing and refitting a CPU cooler takes care — if you are unsure, do not do it yourself.

:::tip[💡 Tip]
Free temperature-monitoring software can show the CPU and graphics card temperatures. At idle they are usually around 30 to 50 degrees Celsius, and under heavy load they may climb to 70 or even 80-odd degrees; if the idle temperature stays high for a long time, check the dust and the fans.
:::

:::warning[⚠️ Common mistakes]
Leaving the side panel off "to make it cooler". Without the side panel the airflow is disrupted, and dust and foreign objects get in more easily; what you should do is clean the dust and tidy the airflow, not open the case up.
:::

:::example[📝 Example 1: Why does the computer shut itself off?]
**Question**: Xiao Hua's computer is three years old; lately it suddenly shuts down while gaming, and the fans have become very loud. How should he troubleshoot?

**Steps**:

1. Think of the most common cause first: dust. Open the case and check whether the dust filter and heatsink have a layer of dust on them.
2. Then check whether the fans turn normally and whether there are unusual noises.
3. Use monitoring software to check the CPU and graphics card temperatures: do they shoot up as soon as the computer is used?
4. Check where it is placed: is it against a wall, or inside a cabinet with no ventilation?
5. Deal with them in order: clean the dust, confirm the airflow direction, improve the placement; if it still overheats, consider checking the cooler or asking for professional repair.

**Answer**: Troubleshoot in the order "dust → fans → temperature → placement → cooler". When a computer that is a few years old suddenly overheats, the cause is most often dust blocking the airflow.
:::

:::example[📝 Example 2: Is liquid cooling always better?]
**Question**: Xiao Mei wants to buy an office computer. The salesperson suggests paying extra for an all-in-one liquid cooler, saying "liquid cooling is always quieter and cooler than air cooling". Is that true?

**Steps**:

1. Liquid cooling does have advantages, for example moving more heat when space is tight or with a high-end CPU.
2. But liquid cooling adds a pump, which also makes noise; at low load it is not necessarily quieter than air cooling.
3. An office CPU does not generate much heat to begin with; the stock fan or a tower air cooler is usually plenty.
4. Spending the budget elsewhere (for example more memory or a bigger SSD) may be more noticeable.

**Answer**: Not necessarily. Not every use needs liquid cooling; an office PC is well served by air cooling. Look at your own use and heat output first, then decide whether to go liquid.
:::

:::quiz[🧠 Quiz 7-4]
**1. What does thermal paste do?**
- [x] It fills the tiny gaps between the CPU and the cooler so heat passes to the cooler more easily
- [ ] It raises the CPU's clock speed
- [ ] It sticks the dust in place

> Explanation: Thermal paste is not glue but a heat-conducting medium: it fills the gaps in the contact surface so heat can pass smoothly from the CPU to the cooler.

**2. Which of these is the safer way to clean inside a case?**
- [x] Switch off and unplug first, then remove the dust with an air blower or a soft brush
- [ ] Vacuum the circuit board directly while the computer is on
- [ ] Wipe the motherboard with a damp cloth

> Explanation: Cut the power and wait for the parts to cool; an air blower or soft brush will not damage parts, a vacuum cleaner may build up static, and a damp cloth must never touch a circuit board.

**3. Which of these is NOT a common sign of an overheating computer?**
- [x] The desktop wallpaper changes by itself
- [ ] The fans run at full speed and are very loud
- [ ] The computer suddenly shuts down under heavy load

> Explanation: Full-speed fans, throttling and sudden shutdowns are all common signs of overheating; a changed wallpaper has nothing to do with temperature.
:::

:::try[🧪 Try it]
On your own (or a family member's) computer, do three checks that need no disassembly: ① open Task Manager or a system monitor and look at the usual CPU and memory usage; ② shine a flashlight at the dust filters on the front and bottom of the case and see how dusty they are; ③ hold your hand gently near the exhaust at the back of the case and feel whether it is warm air. Write down what you observe and think about why.
:::

:::challenge[🔥 Challenge]
Write a shopping list for a "mid-range gaming PC": assume the CPU and graphics card draw 65 W and 220 W, and other parts about 60 W. Work out the approximate whole-system consumption, the recommended power supply wattage, which connectors are needed, and explain which case size and how many fans you would choose and how you would mount them. Then think: if the budget is limited, which item would you spend on first?
:::

:::key[🔑 Key terms]
**Power supply unit (PSU)**: the device that turns AC into DC and distributes it to the parts. **Wattage (W)**: the maximum power the unit can supply continuously. **80 PLUS**: a certification for power conversion efficiency, with levels such as White, Bronze, Silver and Gold. **Modular**: the power cables can be attached as needed. **Airflow**: the path air takes through the case, usually front-in/back-out and bottom-in/top-out. **Thermal paste**: a heat-conducting medium placed between the CPU and the cooler. **Air cooling and liquid cooling**: two ways of carrying heat away, with air or with liquid. **Throttling**: automatically reducing speed to protect a part when it gets too hot.
:::

:::exam[🏆 Chapter 7 exam]
**1. What does a power supply convert the electricity from the wall socket into?**
- [x] Low-voltage DC that the parts can use
- [ ] Higher-voltage AC
- [ ] A wireless network signal

> Explanation: The power supply turns AC into the DC that the motherboard, graphics card and drives need, mainly at 12 volts, 5 volts and 3.3 volts.

**2. Where does the 24 pin power cable go?**
- [x] The motherboard
- [ ] The graphics card
- [ ] The hard drive

> Explanation: The 24 pin cable is the widest motherboard power cable and plugs into the socket on the motherboard itself.

**3. Which of these is a feature of a "modular power supply"?**
- [x] You can attach only the cables you need
- [ ] It needs no power at all
- [ ] It can only be used in laptops

> Explanation: On a modular power supply you connect only the cables you need, leaving the rest out, so the inside of the case is tidier.

**4. Which statement about wattage is correct?**
- [x] Wattage is the most power the unit can "continuously" supply
- [ ] Wattage is how many kilowatt-hours the computer uses in a day
- [ ] The higher the wattage, the faster the computer runs by itself

> Explanation: Wattage is a supply capability, not a consumption figure or a performance measure; how much the computer actually uses depends on the current load.

**5. For an office PC, which power supply wattage is the most reasonable?**
- [x] 300 to 400 W
- [ ] 850 W or more
- [ ] 50 W

> Explanation: An office PC draws a little over 100 W, so a 300 to 400 W power supply is enough; there is no need for a high-wattage unit.

**6. What is the basic principle of case airflow?**
- [x] Cool air comes in at the front or bottom; hot air leaves at the back or top
- [ ] All fans blow the same way, so there is no air inside the case
- [ ] Remove the side panel and leave it off

> Explanation: Front-in/back-out and bottom-in/top-out are the usual arrangement; taking off the side panel disrupts the airflow and lets in more dust.

**7. What should be confirmed first when choosing a case?**
- [x] Whether the motherboard size the case supports matches the one you have
- [ ] Whether the case colour is fashionable
- [ ] Whether there are stickers on the case

> Explanation: The case and motherboard sizes must match — if it does not fit, nothing else follows; colour and stickers do not affect whether it works.

**8. Where is thermal paste applied?**
- [x] Between the CPU and the cooler
- [ ] On the case fans
- [ ] On the outside of the power supply

> Explanation: Thermal paste goes between the CPU and the surface of the cooler, filling the gaps to help heat conduction.

**9. A computer that has been used for years becomes loud and suddenly shuts down while gaming. What is the most likely cause?**
- [x] Dust has made cooling worse, so the fans run at full speed and the computer shuts down to protect itself from overheating
- [ ] The screen resolution is set wrong
- [ ] The keyboard battery is flat

> Explanation: Dust build-up worsens the airflow and raises the temperature, so the fans run at full speed, and when it gets too hot the computer shuts itself off for protection.

**10. Which statement about liquid cooling is correct?**
- [x] Liquid cooling is not necessarily quieter; whether to use it depends on the use and the design
- [ ] Every computer must have liquid cooling
- [ ] Liquid cooling gives off no heat at all

> Explanation: Liquid cooling adds a pump, and at low load it is not necessarily quieter; whether to use it depends on the CPU's heat output and the space in the case.
:::
