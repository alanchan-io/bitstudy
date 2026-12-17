---
title: 'Ports and Peripherals'
order: 8
level: 1
minutes: 18
summary: 'Get to know ports and peripherals: USB naming, wired and wireless networking, monitors, keyboards, mice and printers, audio and Bluetooth.'
---

:::note[📌 Chapter overview]
This chapter is about “how things get connected to a computer, and how to use them once they are connected.” We will first sort out the confusing USB naming, then look at wired and wireless networking, how to hook up a monitor, keyboard, mouse and printer, and finally audio and Bluetooth. After reading it, when you see a connector or a cable you will know what it can do — and what it cannot.
:::

## 8-1 USB naming and how to choose

The sockets on the outside of a computer case are called **ports**; the keyboard, mouse, monitor, printer or flash drive plugged into a port is called a **peripheral**. The back panel of a motherboard has quite a few sockets, and many of them look alike — which is why people often buy the wrong cable or the wrong device.

Let's start with the most common one: USB. When talking about USB, you must keep **shape** and **speed** separate, because they are two different things.

First, the shape:

| Connector shape | Appearance | Where you usually see it |
| --- | --- | --- |
| USB Type-A | Rectangular, flat | Desktop rear panel, chargers, flash drives |
| USB Type-C | Oval, plugs in either way | Laptops, phones, newer motherboards |
| Micro-USB | A smaller trapezoid | Old phones, old peripherals |
| Mini-USB | An earlier flat trapezoid | Old cameras, old card readers |

Now speed. USB spec names have been renamed several times, and old and new names are still mixed together, so it is easy to get confused. Here are the common ones in a table:

| Current name | Former name | Theoretical speed | Roughly in MB per second |
| --- | --- | --- | --- |
| USB 2.0 | — | 480 Mbit/s | about 60 MB/s |
| USB 3.2 Gen 1 | USB 3.0, USB 3.1 Gen 1 | 5 Gbit/s | about 625 MB/s |
| USB 3.2 Gen 2 | USB 3.1 Gen 2 | 10 Gbit/s | about 1,250 MB/s |
| USB 3.2 Gen 2x2 | — | 20 Gbit/s | about 2,500 MB/s |
| USB4 | — | 20 or 40 Gbit/s | depends on the version |

Watch out for the two units: Mbit/s means “millions of bits per second”, and MB/s means “millions of bytes per second”. One byte is eight bits, so you divide by 8 to get the file-speed figure people are used to. The conversions in the table are theoretical only; in real use there is usually a further discount — cable quality, the capability of the device itself and the spec of the port all play a part.

Two USB Type-C ports can be very different. One may be only USB 2.0 speed; another may be USB 3.2 Gen 2 or even USB4. Charging can range from a few watts to over a hundred watts — USB Power Delivery (USB-PD) is the fast-charging standard for USB-C. Whether it can drive a monitor depends on whether that port supports video output. So **the same connector shape does not mean the same capabilities**.

Then how do you read the markings? Common clues are the SuperSpeed “SS” logo, tiny print that says “5 Gbit/s” or “10 Gbit/s”, a lightning bolt (it can charge), or a monitor icon (it can output video). If nothing is printed, the safest move is to check the spec sheet of the motherboard or laptop: it will usually say something like “USB-C (USB 2.0)” or “USB 3.2 Gen 2”.

:::tip[💡 Tip]
When identifying a port, ask two questions: “Does the shape fit?” and “What does the spec label say?” Check the shape first, then the spec, and you will not be fooled by connectors that “look the same”.
:::

:::warning[⚠️ Common mistakes]
“It's Type-C, so it must be fast and can connect to anything” is the biggest misunderstanding. Remember too that some cheap Type-C cables only charge and have no data wires — plug in a device and it will not be detected at all.
:::

:::example[📝 Example 1: Why is the external drive so slow to back up?]
**Problem**: Xiaoli bought an external SSD and used the included Type-C cable to plug it into her laptop's Type-C port to back up photos — but the speed was only about 30 MB per second. She checked the laptop's spec sheet and saw “USB-C ×1 (USB 2.0)”. What is going on?

**Steps**:

1. Check the connector shape first: both ends are Type-C, so it fits — no problem there.
2. Now the spec: that laptop port is marked USB 2.0, theoretical speed 480 Mbit/s, which works out to about 60 MB/s.
3. However fast the external drive is, it can only run at the speed of the slower end.
4. So about 30 MB per second is normal behaviour for USB 2.0 — the drive is not broken.

**Answer**: The bottleneck is that the laptop's USB-C port supports only USB 2.0. To go faster, use a port rated USB 3.2 or above, or a computer with a high-speed port.
:::

:::example[📝 Example 2: Choosing a cable for a 4K monitor]
**Problem**: Xiaokai wants to connect his laptop to a 4K monitor, and the laptop has only one USB-C port. The shop assistant shows three cables: A, “USB 2.0 Type-C charging cable”; B, “USB-C to DisplayPort cable, marked 8K 60Hz”; C, “USB 3.2 Gen 1 Type-C data cable (data only)”. Which should he choose?

**Steps**:

1. A is for charging and has no video function — no good.
2. C only transfers data and does not support video — no good.
3. B is explicitly marked for video output and supports up to 8K 60Hz, so a 4K monitor is fine.
4. When choosing a cable, ask “can this cable send the picture out?” — not just what the connector looks like.

**Answer**: Choose B. Also confirm that the laptop's USB-C port itself supports video output — otherwise no cable will help.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the theoretical speed of USB 3.2 Gen 2?**
- [x] 10 Gbit/s
- [ ] 480 Mbit/s
- [ ] 5 Gbit/s

> Explanation: USB 3.2 Gen 1 is 5 Gbit/s, Gen 2 is 10 Gbit/s, and Gen 2x2 is 20 Gbit/s. 480 Mbit/s is the speed of USB 2.0.

**2. About USB Type-C, which statement is correct?**
- [x] The connector shape is the same, but speed and charging capability can still differ
- [ ] Anything Type-C must support USB4
- [ ] Type-C can only charge and cannot transfer data

> Explanation: Type-C refers to the shape of the connector; the speed, charging and video output that come with it depend on the spec of that port and that cable.

**3. Xiaohua bought a new mouse but the computer does not detect it at all. He notices the mouse's cable is Type-C, but the label on the cable only says “charging cable”. What is the most likely reason?**
- [x] That cable only charges and has no data wires inside
- [ ] The mouse must have a separate battery to work
- [ ] The computer's USB port is broken

> Explanation: Some cables are for charging only and have no data wires, so the computer does not recognise the device; just swap in a cable marked for data transfer.
:::

## 8-2 Networking: wired and wireless

There are two ways for a computer to get online: plug in a cable, or go over radio waves. Each has its advantages and disadvantages; first let's meet their components.

**Wired networking** uses a network cable. The connectors at both ends are called RJ45 — the thing people call a “crystal head”. It is wider than a telephone connector and contains eight thin wires. Common cable grades include Cat 5e and Cat 6, most of which can do 1 Gbit/s (1,000 Mbit per second, about 125 MB/s). If you want 2.5 Gbit/s or 10 Gbit/s, the cable, the router and the computer's network port all have to be upgraded together.

To get online, a computer needs a **network card**. Most desktop motherboards already have one built in (that RJ45 socket on the back panel), but you can also add a PCIe network card or use a USB network adapter; laptops usually have one built in.

**Wireless networking** is Wi-Fi. The Wi-Fi 5, Wi-Fi 6 and Wi-Fi 7 you often hear about are different generations:

| Generation | Technical name | Common bands | Theoretical speed (roughly) |
| --- | --- | --- | --- |
| Wi-Fi 4 | 802.11n | 2.4 GHz, 5 GHz | up to about 600 Mbit/s |
| Wi-Fi 5 | 802.11ac | 5 GHz | about 1 to 3 Gbit/s |
| Wi-Fi 6 | 802.11ax | 2.4 GHz, 5 GHz | up to about 9.6 Gbit/s |
| Wi-Fi 6E | 802.11ax | adds the 6 GHz band | one more, cleaner band |
| Wi-Fi 7 | 802.11be | 2.4 GHz, 5 GHz, 6 GHz | theoretically tens of Gbit/s |

The lower the band, the better it goes through walls and the slower it is; the higher the band, the faster it is but the more easily walls block it. So 2.4 GHz suits places far from the router, while 5 GHz and 6 GHz suit short distances where you want speed.

**Theoretical speed and actual speed are very different.** There are several common reasons:

1. The limit of the plan itself: whatever Mbit/s you signed up for with the provider is the ceiling.
2. Every link can be a bottleneck: the provider's line, the modem, the router, the computer's network card — if any one of them is slow, the whole chain is held back.
3. Distance and obstacles: walls, floors and metal weaken the signal.
4. Interference: the neighbours' Wi-Fi, microwave ovens and Bluetooth devices can all interfere with one another.
5. Too many devices online at once: the router's bandwidth has to be shared.

Many people look at the “signal bars” in the corner of the screen and assume full bars means fast. In fact **signal bars show signal strength only, not speed**: bars can be full while you are connected on the slower 2.4 GHz band, or limited by your plan's speed.

**Why do people say wired is more stable?** A network cable is not affected by radio interference, has lower latency, and its speed does not rise and fall with distance or walls; wireless bandwidth, by contrast, is shared by all devices. So for online games, video meetings and downloading large files, a wired connection is usually the safer choice.

:::tip[💡 Tip]
When the network feels slow, do one simple comparison: measure the speed once with a cable to the router, and once over Wi-Fi. If the wired test is slow too, the problem may be the plan or the modem; if wired is fast and Wi-Fi is slow, the problem is in the wireless environment. That is how you can treat the right cause.
:::

:::warning[⚠️ Common mistakes]
“Full bars, so it must be the provider's fault” is a common misjudgement. The reverse happens too: you buy the latest Wi-Fi 7 router but the computer's network card only supports Wi-Fi 5, so the speed never goes up. Network speed is decided by **the slowest link**.
:::

:::example[📝 Example 1: Full bars — so why is it still slow?]
**Problem**: Xiaozhou's household plan is 500 Mbit/s. His laptop shows full Wi-Fi bars, but a speed test gives only 40 Mbit/s. List the possible causes and say what to do next.

**Steps**:

1. Full bars only means a strong signal, not speed — remember that first.
2. Run a speed test with a cable straight to the router: if the wired test is also 40 Mbit/s, the problem may be the plan, the modem or the router.
3. If wired is fast and Wi-Fi is slow, the problem is in the wireless environment: you may be on 2.4 GHz, too far from the router, behind a wall, or using an older-generation router.
4. Next steps: move closer to the router, switch to 5 GHz, check the router's specs, or temporarily stop other devices that are downloading.

**Answer**: First compare wired speed with wireless speed to tell a line problem from a wireless problem, then act on the result.
:::

:::example[📝 Example 2: What is the fastest I can get?]
**Problem**: Xiaomei's plan is 300 Mbit/s, her router's network port is 1 Gbit/s, and her computer's motherboard has a built-in 2.5G network card. On a wired connection, roughly how fast can she get at best?

**Steps**:

1. Put the three links side by side: plan 300 Mbit/s, router 1 Gbit/s, network card 2.5 Gbit/s.
2. Network speed gets stuck at the slowest link.
3. The slowest is the plan at 300 Mbit/s.

**Answer**: About 300 Mbit/s at best. To go faster she must first move to a faster plan; changing only the computer's network card will not help.
:::

:::quiz[🧠 Quiz 8-2]
**1. What does a full Wi-Fi signal bar actually tell you?**
- [x] The signal between the device and the router is strong
- [ ] The internet speed must be fast
- [ ] This month's data allowance is not used up yet

> Explanation: Signal bars only show strength, not actual speed; speed is also affected by band, plan and interference.

**2. In which situation is switching to a wired connection most advisable?**
- [x] Video meetings and online games at home
- [ ] Only sending and receiving email
- [ ] Viewing a single web page

> Explanation: Wired networking is free from wireless interference, has lower latency and stable speed — good for uses that need a steady connection.

**3. What is the main difference between Wi-Fi 6E and Wi-Fi 6?**
- [x] Wi-Fi 6E adds a 6 GHz band
- [ ] Wi-Fi 6E can no longer connect on 2.4 GHz
- [ ] Wi-Fi 6E is slower than Wi-Fi 4

> Explanation: Wi-Fi 6E builds on Wi-Fi 6 and adds the 6 GHz band, giving more channels and less interference.
:::

## 8-3 Monitors, keyboards, mice and printers

A **monitor** has to be connected to a computer's video output. These are the common connectors:

| Connector | Appearance | Where you usually see it | What to watch for |
| --- | --- | --- | --- |
| HDMI | Flat trapezoid | Monitors, TVs, projectors | Versions differ in the resolution and refresh rate they can carry |
| DisplayPort | Square with one clipped corner | Computer monitors | Common on newer versions; supports multi-monitor chaining (MST) |
| USB-C (with video) | Oval | Laptops, some monitors | Some ports can also charge the laptop (USB-PD) |
| VGA | Blue trapezoid with 15 pin holes | Old monitors, old projectors | Analogue signal, gradually being retired |
| DVI | White, rectangular | Old monitors | Older digital signal |

Before buying a cable, confirm that the connectors at both ends match, or that a matching adapter exists. Also mind the version: an older version of HDMI may not carry 4K at a high refresh rate, and DisplayPort comes in 1.2, 1.4, 2.1 and so on.

**Resolution** decides how fine the picture is: 1080p is 1920×1080, 1440p is 2560×1440, and 4K is 3840×2160. **Refresh rate** is how many times per second the monitor updates the picture, measured in Hz; 60 Hz, 120 Hz, 144 Hz and 165 Hz are common. The higher the refresh rate, the smoother scrolling and game images are — but only if the graphics card can keep up.

To connect **two monitors**, check three things: first, the computer (graphics card or integrated graphics) has two or more video output ports, or a USB-C dock can supply them; second, two matching cables; third, the monitors themselves have the matching input ports. Once connected, go to the display settings and choose “Extend” so the two monitors show different content.

**Keyboards and mice** have three common connection methods:

| Method | Advantages | Drawbacks |
| --- | --- | --- |
| Wired (USB) | No batteries needed, lowest latency | More cables, limited by cable length |
| 2.4 GHz wireless (USB receiver) | Low latency, stable connection | Needs batteries or charging, uses one USB port |
| Bluetooth | Uses no USB port, can pair with several devices | Can be affected by interference, pairing is a little more fiddly |

**Printers** likewise have three common connections: a USB cable straight to the computer; a network cable to the router; or a Wi-Fi connection. All three usually need a driver installed. A printer on a network cable or Wi-Fi lets several computers at home share one printer.

:::tip[💡 Tip]
If the monitor shows nothing after you plug it in, first check whether the wrong input source is selected (many monitors have HDMI 1, HDMI 2, DisplayPort and so on), then make sure the cable is firmly seated, and only then suspect the cable or the port.
:::

:::warning[⚠️ Common mistakes]
Forcing an HDMI cable into a DisplayPort socket, or buying an adapter the wrong way round (you need “HDMI to DisplayPort” but bought the reverse) — both are common slip-ups. An adapter is not necessarily bidirectional, so check the direction before you buy.
:::

:::example[📝 Example 1: What do I need to connect two monitors?]
**Problem**: Xiaojie's desktop will connect two monitors: one 4K and one 1080p. What should he check?

**Steps**:

1. Look at the outputs on the back panel or the graphics card: are there two or more HDMI, DisplayPort or USB-C ports?
2. Look at the input ports on both monitors: the 4K one needs cables and versions that support 4K.
3. Get two matching cables (or adapters).
4. After connecting, in the system's display settings set the two monitors to “Extend” and arrange their positions.

**Answer**: Confirm that “the computer has enough outputs with suitable specs”, “the monitor inputs match”, and “the cable versions support the resolution and refresh rate” — then arrange them in the system settings.
:::

:::example[📝 Example 2: The wireless mouse suddenly stops working]
**Problem**: Xiaoting's wireless mouse stops responding halfway through, while the keyboard still works. What should she check, in order?

**Steps**:

1. First check whether the mouse's power switch is on, and whether the battery or charge still has power.
2. If the mouse came with a USB receiver, check whether the receiver has come loose and try another USB port.
3. If it is a Bluetooth mouse, open the Bluetooth page in settings to see the connection status, and re-pair if necessary.
4. Try it on another computer or with a fresh battery to confirm whether the mouse itself or the computer is the problem.

**Answer**: Check power and battery, then the receiver or Bluetooth connection, and finally cross-test on another computer — that tells you whether the mouse is broken or the connection is at fault.
:::

:::quiz[🧠 Quiz 8-3]
**1. When connecting two monitors to a computer, which of the following matters least?**
- [x] Whether the bezels of the two monitors are the same colour
- [ ] The computer has two or more video output ports
- [ ] Two matching cables are ready

> Explanation: Two monitors depend on the number of output ports, the cables and the monitors' inputs; bezel colour has nothing to do with whether a picture appears.

**2. About HDMI and DisplayPort, which statement is correct?**
- [x] Their connectors have different shapes, cannot be plugged into each other directly, and need an adapter
- [ ] Their connectors are exactly the same and fit each other
- [ ] HDMI can only carry sound, not video

> Explanation: HDMI and DisplayPort connectors have different shapes and need an adapter; both can carry video and audio.

**3. Xiaoyu often plays fast-reaction games. What does he care about most in a keyboard and mouse?**
- [x] Low latency — wired or 2.4 GHz wireless is more suitable
- [ ] The bigger and fancier the shape, the better
- [ ] It must have backlighting

> Explanation: Games are sensitive to latency; wired and 2.4 GHz dedicated receivers have lower latency than Bluetooth. Shape and backlighting have nothing to do with latency.
:::

## 8-4 Audio and Bluetooth

The **3.5 mm audio jack** is the most common audio connector. The back panel of a desktop usually has three colours: green for headphones or speakers (output), pink for a microphone (input), and blue for Line-in (external audio sources, less often used). Laptops usually have just one jack — a combined headphone and microphone connector, so a headset plug has one extra section compared with ordinary headphones.

Sound processing is handled by the **audio chip**, which is usually built into the motherboard and is plenty for daily music, videos and meetings. People who care more about sound quality may add a USB sound card or USB headphones, which is effectively moving the sound processing to an external device. Still, the biggest factor in “does it sound good” is the quality of the headphones or speakers themselves.

Common **speaker** setups include 2.0 (left and right, the most basic), 2.1 (left and right plus a subwoofer) and Bluetooth speakers (no cable, but you have to charge them). Whichever you use, remember to plug them in or charge them, and to pick the right audio output device on the computer.

**Bluetooth** is a short-range wireless communication technology that connects mice, keyboards, headphones, speakers, phones and watches to a computer without cables, with a range of about 10 metres. Bluetooth versions have evolved over time (4.x, 5.0, 5.2, 5.3, 5.4 and so on); newer versions mainly improve power saving, range and the number of simultaneous connections, and older and newer versions are usually backward compatible.

**Pairing** a Bluetooth device goes roughly like this:

1. Put the device into “pairing mode”: usually by holding the pairing button until the indicator starts flashing.
2. Turn on Bluetooth in the computer's settings and choose “Add device”.
3. Pick the device's name from the list and click it.
4. Once connected, the computer remembers the device and reconnects automatically next time.

Bluetooth has two common little problems. The first is **latency**: sound or commands arrive a few tens of milliseconds late. When watching video the system usually compensates automatically, but in a rhythm game you will notice it. The second is **interference**: Bluetooth and 2.4 GHz Wi-Fi use nearby frequencies and can affect each other at close range; being too far away, or having metal or water in between, also weakens the connection.

:::tip[💡 Tip]
If you plug in headphones but sound still comes from the speakers, first check whether the system's audio output is still set to the built-in speakers. The Windows notification area, the macOS sound settings and the settings of most meeting apps all let you switch which device is used.
:::

:::warning[⚠️ Common mistakes]
When Bluetooth headphones will not pair, it is usually not because they are broken but because they are still connected to another device (such as a phone), or they are already paired and not in pairing mode. Turn off Bluetooth on the other device first, then pair again.
:::

:::example[📝 Example 1: Bluetooth headphones will not pair]
**Problem**: Xiaoan's Bluetooth headphones were fine yesterday, but today the computer cannot find them. What should she check, in order?

**Steps**:

1. Confirm the headphones have power and are switched on.
2. Confirm the headphones are not connected to a phone or tablet; some headphones prefer to reconnect to their previous device.
3. Put the headphones back into pairing mode (usually by holding the pairing button until the light flashes).
4. Remove the old pairing record in the computer's Bluetooth settings, then add the device again.
5. If it still fails, change position or move closer, or cross-test with another computer.

**Answer**: Check the battery, whether they are connected to another device, whether they are in pairing mode, and finally remove the old record and pair again.
:::

:::example[📝 Example 2: Headphones plugged in, but no sound]
**Problem**: Xiaoting plugs wired headphones into the green jack on the front of her desktop, but the speakers keep playing and the headphones stay silent. Where could the problem be?

**Steps**:

1. Confirm it is the green output jack (a microphone jack will give no sound).
2. Confirm the plug is pushed all the way in and is not loose.
3. In the system's audio settings, check whether the current output device is still “Speakers” and switch it to “Headphones”.
4. If the headphones are USB headphones, check that the output device in the settings has been switched as well.

**Answer**: The most likely cause is that the system's audio output device was not switched; next come the wrong jack or a plug that is not fully in. Check both settings and jack.
:::

:::quiz[🧠 Quiz 8-4]
**1. What is the green 3.5 mm audio jack on the back panel of a desktop usually for?**
- [x] Headphones or speakers (audio output)
- [ ] A microphone (audio input)
- [ ] A network cable

> Explanation: Green is audio output, pink is microphone input, and blue is Line-in.

**2. When watching video with Bluetooth headphones, the sound lags half a beat behind the picture. What is the most likely cause?**
- [x] Latency of the Bluetooth connection
- [ ] The monitor's resolution is too high
- [ ] The wrong colour headphones were chosen

> Explanation: Bluetooth is a wireless link, so the signal takes a little time to reach the headphones — a brief delay that is more noticeable in games.

**3. If you want better sound quality, which of these usually matters most?**
- [x] The quality of the headphones or speakers themselves
- [ ] The colour of the computer case
- [ ] The sensitivity of the mouse

> Explanation: The audio chip and the file format both matter, but the first thing you hear is how good the headphones or speakers are.
:::

:::try[🧪 Try it]
Look at the ports on your computer or laptop: count how many USB Type-A and how many USB Type-C ports there are, whether there is an HDMI port, and whether there is an RJ45 network port. Then open the system settings and find Bluetooth to see how many devices are paired. Finally, compare with the motherboard or laptop spec sheet to see what each port's spec actually is.
:::

:::challenge[🔥 Challenge]
Xiaoming is buying a new desktop, with these requirements: ① connect two monitors, one 4K 60 Hz and one 1080p 144 Hz; ② stable online meetings; ③ a microphone and speakers. List at least five spec items you would confirm (graphics outputs, networking, audio and so on), and explain why each one matters.
:::

:::key[🔑 Key terms]
**Port**: a socket on the case used to connect a peripheral. **Peripheral**: a device connected outside the main unit, such as a monitor, keyboard, mouse or printer. **USB-PD**: USB Power Delivery, the charging standard for USB-C. **RJ45**: the connector at both ends of a network cable — the “crystal head”. **Network card**: the hardware that lets a computer join a network (wired or wireless). **Wi-Fi generation**: Wi-Fi 5, 6, 6E, 7 — the bigger the number, the newer the generation. **Refresh rate**: how many times per second a monitor updates the picture, in Hz. **Audio chip**: the chip on the motherboard that handles sound in and out. **Bluetooth**: a short-range wireless technology, typically about 10 metres.
:::

:::exam[🏆 Chapter 8 exam]
**1. What is the theoretical speed of USB 3.2 Gen 1?**
- [x] 5 Gbit/s
- [ ] 480 Mbit/s
- [ ] 20 Gbit/s

> Explanation: USB 3.2 Gen 1 (formerly USB 3.0) is 5 Gbit/s; 480 Mbit/s is USB 2.0, and 20 Gbit/s is USB 3.2 Gen 2x2.

**2. About USB Type-C, which statement is correct?**
- [x] The appearance is the same, but speed, charging and video output depend on the spec
- [ ] Anything that looks like Type-C must support USB4
- [ ] Type-C can only be used on phones

> Explanation: Type-C is only the shape of the connector; the actual capabilities depend on the port and the cable's specification markings.

**3. Xiaomei plugs an external drive into a port marked “USB 2.0” and gets only about 30 MB per second when copying files. What is the most likely reason?**
- [x] That port is USB 2.0, which limits the transfer speed
- [ ] The external drive must be faulty
- [ ] The computer's screen is too small

> Explanation: USB 2.0's theoretical speed is 480 Mbit/s, about 60 MB/s converted, so about 30 MB per second in practice is normal.

**4. Wi-Fi shows full bars but is slow. Which statement is correct?**
- [x] Signal bars show signal strength only, not speed
- [ ] Full bars always means fast
- [ ] Full bars means the plan is fine

> Explanation: Signal bars show signal strength; speed is also affected by band, plan, interference and other devices.

**5. About Wi-Fi bands, which statement is correct?**
- [x] 5 GHz and 6 GHz are faster, but walls block them more easily than 2.4 GHz
- [ ] 2.4 GHz is always faster than 6 GHz
- [ ] Wi-Fi can only work on 2.4 GHz

> Explanation: The higher the band, the faster the speed but the poorer the penetration; 2.4 GHz goes through walls well but is slower.

**6. Xiaohua's plan is 500 Mbit/s, the router is 1 Gbit/s, and the computer's network card is 2.5 Gbit/s. On a wired connection, roughly what is the maximum?**
- [x] 500 Mbit/s
- [ ] 2.5 Gbit/s
- [ ] 4 Gbit/s

> Explanation: Network speed gets stuck at the slowest link; in this example the slowest is the plan at 500 Mbit/s.

**7. What is most important to confirm when connecting a desktop to two monitors?**
- [x] The computer has enough video outputs and the cables match the monitors' input specs
- [ ] The two monitors are the same colour
- [ ] A VGA connector must be used

> Explanation: Check the number of outputs, the monitors' inputs and the cable specs, then arrange the monitors in the system settings.

**8. Which keyboard and mouse connection usually has the lowest latency?**
- [x] Wired USB
- [ ] Bluetooth
- [ ] An infrared joystick

> Explanation: Wired USB does not go through wireless transmission and has the lowest latency; 2.4 GHz wireless comes next, while Bluetooth is more easily disturbed.

**9. What is the pink 3.5 mm audio jack on the back panel of a desktop for?**
- [x] A microphone (audio input)
- [ ] Headphones (audio output)
- [ ] A network cable

> Explanation: Pink is microphone input; green is the output for headphones or speakers.

**10. Xiaojie plays a rhythm game with Bluetooth headphones and finds the sound lags behind the picture. What is the most likely reason?**
- [x] Bluetooth transmission has latency
- [ ] The monitor's refresh rate is too high
- [ ] The computer's hard drive is too small

> Explanation: Bluetooth is a wireless link, so the signal takes a little time to reach the headphones, causing a brief delay — more noticeable in games.
:::
