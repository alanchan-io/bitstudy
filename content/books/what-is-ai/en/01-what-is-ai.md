---
title: 'What Is AI? Spotting It in Everyday Life'
order: 1
level: 1
minutes: 18
summary: 'Spot the AI around you — in face unlock, navigation and video recommendations — then learn, in plain words, that AI is neither a robot nor magic, and how AI, machine learning and generative AI relate to one another.'
---

:::note[📌 Chapter overview]
This chapter has no formulas and no code. We will do just three things: find “AI” in your everyday life, work out what it is actually doing, and sort out a few terms that often get mixed up — AI, machine learning and generative AI.
:::

## 1-1 Where AI shows up in everyday life

You might think AI is a brand-new high technology, but it has been living in your phone, your computer and online services for a long time — you just never paid much attention.

Open your phone and think about how the things below get done:

| Service you see | What it is doing | Is this AI? |
| --- | --- | --- |
| Face unlock, fingerprint unlock | Compare the image and decide whether it is really you | Yes (image recognition) |
| The photo library automatically groups the same face together | Find similar faces among thousands of photos | Yes (image recognition) |
| Type “cat” and find cat photos | Recognise what is in the photo | Yes (image recognition) |
| “Recommended for you” on a video site | Predict which kind of video you might like | Yes (recommendation system) |
| Map navigation estimates traffic time | Use past traffic to predict how long the trip will take now | Yes (prediction) |
| Next-word suggestions when typing on a phone | Guess what you are about to type | Yes (language model) |
| Customer-service chatbots | Understand your question and pick or write an answer | Yes (conversational system) |
| Mail automatically sorts advertising messages | Decide whether a message looks like spam | Yes (classification) |
| A calculator working out 123 × 456 | Follow a fixed formula to get the result | No (this is an ordinary program) |
| An alarm clock ringing at 7 a.m. | Run when the time is up | No (this is a timer) |

See the last two rows? **Having a chip, being able to move and being able to compute does not make something AI.** The key question is not how impressive it is, but “how does it make decisions”: if every step was written down in advance as a fixed rule by a person, that is an ordinary program; if it “learns” how to judge from a large number of examples, that is AI.

:::tip[💡 Tip]
To tell whether a service uses AI, ask yourself: “For the same input, would the answer change as it sees more data?” If it would — and it “learned on its own from the data” how to judge — then it is very likely AI.
:::

:::warning[⚠️ Common mistakes]
Don't treat every “online service” as AI. Looking something up matches keywords and shows results in a fixed format; some ranking or recommendation in a search engine really does use AI, but “being able to find information” is not AI in itself.
:::

:::example[📝 Example 1: Which services use AI?]
**Task**: Of the following three things, which use AI? ① A typewriter prints the letter you press ② Your phone's photo library automatically files a group photo of you and your friends under “People” ③ A calculator works out 12 + 30 = 42.

**Steps**:

1. Typewriter: whichever key you press, that letter is printed. The rule is fixed and nothing is learned from data → not AI.
2. Photo library grouping: to “recognise” faces among tens of thousands of photos, it has to learn from a large number of images what a face looks like → AI.
3. Calculator: addition is a fixed formula, and every calculator does the same thing → not AI.

**Answer**: Only item ② uses AI.
:::

:::example[📝 Example 2: How did this feature decide?]
**Task**: Mei has noticed that at 8 a.m. her phone often pops up a reminder: “It is going to rain today — take an umbrella before you go out.” How might this reminder be produced?

**Steps**:

1. The phone knows the time is 8 a.m. (from the alarm clock or calendar).
2. The phone knows your habits (you leave the house at this time every day).
3. The phone knows today's weather forecast (fetched over the internet).
4. It puts these three things together and decides “right now is the most useful moment to remind you to take an umbrella” → this is a system that makes a judgement from data.

**Answer**: It combines three kinds of data — the time, your habits and the weather — to make a prediction and a reminder, so it is an AI application.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which of the following is most likely to use AI?**
- [x] A phone photo library automatically grouping photos of the same face together
- [ ] A calculator working out 123 × 456
- [ ] An alarm clock ringing when the time comes

> Explanation: Grouping faces requires learning from a large number of photos what a face looks like; a calculator and an alarm clock both work by fixed rules.

**2. What is the key question when deciding whether a program is AI?**
- [x] Whether it learned how to judge from a large number of examples, rather than following fixed rules entirely
- [ ] Whether the code was written in the newest popular programming language
- [ ] Whether the computer it runs on is expensive

> Explanation: The dividing line between AI and a traditional program is where the rules come from: in a traditional program a person writes the rules; in AI the rules are learned from data.

**3. Which of the following is an ordinary program, not AI?**
- [x] A calculator adding two numbers
- [ ] Mail automatically sorting advertising messages
- [ ] A phone suggesting the next word as you type

> Explanation: Addition is a fixed formula, every step written down by a person; spam sorting and next-word suggestions both have to be learned from data.
:::

## 1-2 AI is not a robot, and it is not magic

Many people, when they first hear “artificial intelligence”, picture a robot from a film that walks, talks and has feelings. In fact, AI and robotics are two different problems:

- **AI** is about “how to make a smart judgement” — recognising a picture, understanding speech, guessing the next sentence, recommending a video.
- **Robots** are about “how to move in the real world” — motors, wheels, robot arms, sensors.

A robot with a body is not necessarily smart; a smart AI does not necessarily have a body. The voice assistant in your phone can hold a conversation but has no hands or feet; an automatic arm in a factory can move but usually just repeats a fixed motion, and may not use AI at all.

So what is AI actually doing? In the plainest terms:

**AI is a system that “sums up a pattern from many examples, then uses that pattern to answer new questions”.**

Here is an example. How do you know there is a cat in a photo? Nobody made you memorise “the definition of a cat”; you have seen many cats and gradually picked out the features they share: pointed ears, whiskers, a triangular nose. The next time you see a cat you have never met, you can recognise it too. AI learns in a very similar way — except that the examples it looks at may be millions of photos, and the “features” it learns cannot always be put into plain words.

Two things to remember:

1. **AI does not “understand” what you are saying.** It is good at finding statistical correlations, such as “the arrangement of pixels in this picture is very similar to pictures previously labelled cat”, but it does not know that a cat is an animal that purrs and loves afternoon naps.
2. **AI makes mistakes.** Because it sums up from examples, it can answer wrongly when there are not enough examples, when the examples are biased, or when a new question is unlike anything it has seen before — and it often gives a wrong answer with great confidence.

:::tip[💡 Tip]
Think of AI as a “super intern who has read a huge amount of data”: widely read and very fast, but without common sense, and it will not tell you it doesn't know. You need to check its answers. We will keep coming back to this picture throughout the book.
:::

:::warning[⚠️ Common mistakes]
Saying “AI can think” makes people imagine that AI has its own thoughts and emotions. Today's AI systems have no consciousness or feelings; what they output is a result calculated from the rules they learned, not “what is in their mind”.
:::

:::example[📝 Example 1: AI or robot?]
**Task**: ① A robot vacuum that steers around the furniture by itself ② A phone voice assistant answering “What is tomorrow's temperature?” ③ A robot arm in a factory turning a part 90 degrees over and over. Which one is “AI without a body”, and which one is “a body that may not use AI”?

**Steps**:

1. The phone voice assistant has no body, but has to understand the question and decide what to answer → AI, no body.
2. The robot vacuum senses the furniture and decides on a route → it has a body and also uses AI.
3. The robot arm that turns 90 degrees over and over only makes a fixed motion and does not learn from data → it has a body but may not use AI.

**Answer**: ② is “AI without a body”; ③ is “a body that may not use AI”; ① has both.
:::

:::example[📝 Example 2: Why does AI give a wrong answer?]
**Task**: An AI photo classifier was trained on data in which most photos of dogs were of white dogs. Zhi uploads a photo of a black dog, and the classifier says “This is a wolf”. Why?

**Steps**:

1. The classifier's judgement comes from the examples it has seen.
2. Almost every dog it has seen was white, so it never learned what a “black dog” is.
3. It has to guess the closest thing it has learned, and ends up guessing wolf.

**Answer**: Because the training data did not include black dogs, it can only guess from the examples it has seen. This is an error caused by data bias, which Chapter 9 will discuss in detail.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which of the following is correct about the difference between AI and robots?**
- [x] AI is about how to make judgements; robots are about how to move in the real world
- [ ] AI always has a body; robots do not
- [ ] AI is just another name for a robot

> Explanation: They are technologies pointing in different directions: AI solves “judging”, robots solve “moving and acting”. They overlap, but they are not the same thing.

**2. What is the main point of the sentence “AI is a system that sums up a pattern from many examples”?**
- [x] Its rules come from examples in the data, not from a person writing them down one by one
- [ ] It is always smarter than a person
- [ ] It can work without any data

> Explanation: The point is that “the rules are summed up from data” — exactly what separates AI from a traditional program.

**3. Why do we say that, in a sense, AI “does not understand” what it is saying?**
- [x] What it learns is a statistical correlation; it has no human understanding or common sense
- [ ] Because it has no microphone
- [ ] Because it can only answer in Chinese

> Explanation: What AI learns is which things often appear together; it does not understand meaning the way a person does, and it has no consciousness.
:::

## 1-3 How AI, machine learning and generative AI relate

The news often mixes up AI, machine learning, deep learning and generative AI. In fact, they are layered inside one another:

| Term | In plain words | Example |
| --- | --- | --- |
| **AI (artificial intelligence)** | The broadest term for making machines do things that “look smart” | Chess programs, voice assistants, recommendation systems |
| **Machine learning** | One approach to AI: instead of writing rules, give the computer data and let it find the patterns | Spam filtering, house price prediction |
| **Deep learning** | One approach to machine learning: learn using “neural networks” layer upon layer | Image recognition, speech recognition |
| **Generative AI** | AI that “produces new content”: text, images, music, code | Chatbots, AI image generators |

A more everyday metaphor: think of “AI” as the big umbrella for “ways to make something do smart things”; “machine learning” is the approach most often used under that umbrella; “deep learning” is the most powerful set of tools inside machine learning; and “generative AI” uses those tools for applications that “write things out”.

Note this: **not all AI is machine learning, and not all machine learning is generative AI.** Some early AI (such as a chess program built on rules written by people) never learned from data at all; and a system that “predicts whether it will rain tomorrow” can give an answer but does not “produce” an article or a picture.

In this book, we care about three things most:

- **Recognise**: What is in this photo? (classification)
- **Predict**: How long until the next train arrives? (finding patterns in data)
- **Generate**: Write a leave request for me. (producing new content)

These three things match the book's three big themes: classification, prediction and generation.

:::tip[💡 Tip]
When you see the word “AI”, ask first: “Does it recognise things, guess numbers, or produce new content?” Most AI applications fall into one of these three groups, and then the question is much clearer.
:::

:::warning[⚠️ Common mistakes]
Don't assume “using AI always means doing better”. For some jobs, hard-coded rules are more reliable — for example working out income tax, or checking whether a password is too short. If a simple rule does the job well, you don't need AI.
:::

:::example[📝 Example 1: Sorting services into categories]
**Task**: Do these three services fall under “recognise”, “predict” or “generate”? ① A phone turning a recording of speech into text ② A website guessing what you will buy next month ③ AI drawing a birthday card for you.

**Steps**:

1. Speech to text: recognising which words the sounds are → recognise.
2. Guessing what you will buy next month: estimating a future number or item from past data → predict.
3. Drawing a birthday card: producing a picture that did not exist before → generate.

**Answer**: ① recognise, ② predict, ③ generate.
:::

:::example[📝 Example 2: Is this machine learning?]
**Task**: A program rejects a loan application whenever “age is greater than 65 and there is no proof of income”. Is this machine learning?

**Steps**:

1. Who wrote the rules for the decision? Two rules hard-coded from those conditions.
2. Does the program learn from data? No — it follows the same rule every time.
3. So this is just a traditional program. Even though it decides automatically, it is not AI.

**Answer**: No, it is not machine learning. This is a program written with fixed rules; it would only be machine learning if the rules had been learned from a large amount of historical loan data.
:::

:::quiz[🧠 Quiz 1-3]
**1. Which ordering best shows the “one inside another” containment relationship?**
- [x] Deep learning ⊂ machine learning ⊂ AI
- [ ] Machine learning ⊂ deep learning ⊂ AI
- [ ] AI ⊂ machine learning ⊂ deep learning

> Explanation: AI is the broadest term; machine learning is one approach within AI; deep learning is one approach within machine learning.

**2. What is the main characteristic of “generative AI”?**
- [x] It produces content that did not exist before, such as text, images or music
- [ ] It can only do addition
- [ ] It must be connected to a printer

> Explanation: The point of “generative” is “producing something new”, not just classifying or predicting.

**3. Which of the following is an application of “prediction”?**
- [x] Estimating from past weather data and cloud images whether it will rain tomorrow
- [ ] Drawing a picture by hand in a graphics app
- [ ] Copying and pasting the same piece of text

> Explanation: A weather forecast estimates the future from past data, which is a classic prediction; drawing by hand and copying and pasting are not AI.
:::

## 1-4 A short history of AI — and what it can and cannot do

The term AI first appeared at a conference in 1956, so it is now almost seventy years old. Its development has gone roughly through these stages:

| Period | Roughly what it was doing | Example |
| --- | --- | --- |
| 1950s–1970s | People wrote the rules and the computer reasoned by them | Chess programs, logic proofs |
| 1970s–1990s | Tried to write human experts' knowledge down as rules | Medical diagnosis, scheduling systems |
| 1990s–2010s | Switched to giving computers data to learn from; statistical methods came to the fore | Spam filtering, recommendations |
| 2010s | Data and computing power grew sharply; neural networks (deep learning) became strong | Image recognition, speech recognition |
| 2020s | Models became much larger and can write articles, draw pictures and write code | Generative AI, large language models |

One important lesson from history: **the approach of “a person writing the rules in advance” quickly gets stuck when it meets the complexity of the real world.** Think about writing a program to “recognise a cat”: cats have fur, whiskers and pointed ears — so what about a hairless cat (a Sphynx, for example)? What about a cat photographed in the dark at midnight? No matter how you write the rules, they are never finished. A system that has seen millions of photos and sums up the pattern for itself does better. This shift — from “writing rules” to “learning from data” — is the key turn in AI.

So what is today's AI good at, and what is it not good at?

| Very good at | Not yet good at |
| --- | --- |
| Recognising the general meaning of images, speech and text | Truly understanding cause and effect |
| Comparing large amounts of data in a short time | Explaining “why” it made this judgement (it often cannot say clearly) |
| Producing fluent text and plausible pictures | Guaranteeing that the content is correct and free of hallucination |
| Summing up patterns from examples | Staying reliable when it meets a situation it never saw in training |
| Making repeated, large-scale, rule-bound judgements | Understanding human emotions, being responsible, bearing consequences |

Put a mark next to the last row: **AI cannot be held responsible.** The advice it gives may be very good, or completely wrong; whether to use it in the end is still down to the person using it. This is the core of Chapter 10.

:::tip[💡 Tip]
When you meet a new AI tool, don't ask “how smart is it?” — ask “what kind of job is it suited to, and how would I notice if it got something wrong?” Thinking this way keeps you from being carried along by too-high expectations.
:::

:::warning[⚠️ Common mistakes]
“AI has already replaced humans” and “AI is all a con” are both extreme. A more practical attitude is this: treat it as a powerful tool, find out what it is good at and what mistakes it makes, and then decide which jobs are suited to it and which you must do yourself.
:::

:::example[📝 Example 1: Is this job suited to AI?]
**Task**: Hua wants to sort 500 event photos into “has children / no children” and write a short record of the event. Which part is more suited to AI? Which part should be checked by a person?

**Steps**:

1. Sorting 500 photos: the criteria are clear and the action is repetitive → suited to AI, but spot-check a few to see whether it got them right.
2. Writing the event record: AI can help draft it, but only a person knows what actually happened on the day.
3. A wrong name, date or fact can cause trouble → you must check it yourself.

**Answer**: Photo sorting is suited to letting AI do it first with a person spot-checking; for the event record, AI can draft it, but you must confirm and edit the content yourself.
:::

:::example[📝 Example 2: Why does “writing rules” get stuck?]
**Task**: Suppose you want to write a rule-based program that decides whether a photo is “sky”. What difficulties would you meet?

**Steps**:

1. You might write “the sky is usually blue”.
2. But on a cloudy day it is grey, at sunset it is orange-red, and at night it is black.
3. People also photograph blue walls and blue clothes, which the rules would misjudge.
4. The more cases you think of, the more complicated it gets, and the rules are never finished → switch to letting the computer learn from a large number of photos by itself.

**Answer**: The real world varies too much for a person to write every case as a rule; using a large number of examples to let the computer learn is where machine learning starts.
:::

:::quiz[🧠 Quiz 1-4]
**1. What was an important turning point in the history of AI?**
- [x] The shift from “people writing the rules” to “giving the computer data and letting it learn”
- [ ] The shift from colour screens to black-and-white screens
- [ ] The shift from laptops to desktop computers

> Explanation: The complexity of the real world made “writing rules” unworkable; only letting the computer sum up patterns from large amounts of data made results clearly better, and that is the rise of machine learning.

**2. Which of the following is something today's AI is still not good at?**
- [x] Guaranteeing that the content it produces is correct
- [ ] Comparing large amounts of text within a second
- [ ] Recognising roughly what is in a photo

> Explanation: AI produces content that sounds plausible but is wrong (hallucination); it is good at comparing and recognising, but does not guarantee correctness.

**3. When AI gives bad advice, who is ultimately responsible?**
- [x] The person using it, because a person decides in the end whether to follow it
- [ ] AI itself, because it is conscious
- [ ] Nobody needs to be responsible

> Explanation: AI cannot bear responsibility; in the end it is a person who decides whether to use the answer, so the responsibility lies with the user.
:::

:::try[🧪 Try it]
Open the photo album on your phone and look at how the “People” category groups the photos; then open the recommendation list on a video site and see how the things it recommends relate to what you have watched. Write down one example of each, and think about what data it relies on to make the judgement.
:::

:::challenge[🔥 Challenge]
Pick three apps you use every day and write one sentence for each about an “AI judgement” it might make: for example “it decides which photos look like the same person”, “it predicts which videos you might want to watch”. Then think about how serious the consequences would be if that judgement were wrong.
:::

:::key[🔑 Key terms]
**AI (artificial intelligence)**: the general name for technologies that make machines behave in smart ways. **Machine learning**: an AI approach that does not hard-code the rules but sums them up from data. **Deep learning**: a machine learning method that uses neural networks with many layers. **Generative AI**: AI that produces new content such as text and images. **Classification**: deciding which class a piece of data belongs to. **Prediction**: estimating a future value from past data. **Training data**: the examples an AI learns from.
:::

:::exam[🏆 Chapter 1 exam]
**1. Which of the following is least likely to be AI?**
- [x] A calculator working out 2 + 3
- [ ] Face unlock on a phone
- [ ] A recommendation list on a video site

> Explanation: Addition and subtraction are fixed formulas and need no learning from data; face unlock and recommendations both need to sum up patterns from many examples.

**2. What is the most basic way AI works?**
- [x] Sum up patterns from many examples, then use them to answer new questions
- [ ] Guess answers at random
- [ ] Follow one fixed rule written by a person

> Explanation: The point of AI is “summing up patterns from examples”, then using the pattern to handle new questions it has never seen.

**3. What is the difference between AI and robots?**
- [x] AI is about judgement; robots are about movement
- [ ] AI always has wheels; robots do not
- [ ] The two are completely the same

> Explanation: AI solves “how to judge”; robots solve “how to move in the real world”. They can overlap, but they are not the same thing.

**4. Which of the following is “generating” rather than “classifying”?**
- [x] AI drawing a picture from a description
- [ ] Deciding whether this email is spam
- [ ] Recognising a face in a photo

> Explanation: Drawing a new picture is “producing content that did not exist before”; the other two judge which category existing data belongs to.

**5. Why is AI's judgement not always correct?**
- [x] It learns from data, so it guesses wrongly when the data is insufficient or biased
- [ ] Because its screen is too small
- [ ] Because it does not want to answer

> Explanation: AI's judgements come from the examples it has learned; if there are not enough examples, if they are biased, or if it meets a situation it has not learned, it may go wrong.

**6. What is the role of “machine learning” within AI?**
- [x] It is one approach to AI: letting the computer find the rules in data by itself
- [ ] It is software for printing reports
- [ ] It has nothing to do with AI at all

> Explanation: Machine learning is the most commonly used approach in AI: “learning from data” replaced “people writing rules”.

**7. Which of the following is an application of “prediction”?**
- [x] Using your phone's location data to estimate how many minutes until your next bus arrives
- [ ] Copying a piece of text in a document to another line
- [ ] Copying a file from the C drive to the D drive

> Explanation: Using past data to estimate what will happen in the future (when the bus will arrive) is prediction; copying text or files is just a file operation.

**8. What is AI not good at?**
- [x] Explaining clearly why it made this judgement, and guaranteeing that the content is correct
- [ ] Handling large amounts of text in a short time
- [ ] Recognising roughly what is in a photo

> Explanation: AI often cannot explain the reason for its judgement clearly, and it may produce content that looks plausible but is not correct.

**9. Does a rule-based program that rejects anyone “over 65” count as machine learning?**
- [x] No, because the rule is hard-coded by a person and nothing is learned from data
- [ ] Yes, because it rejects automatically
- [ ] Yes, because it uses a computer

> Explanation: The test is where the rules come from. The rule was written by hand, not learned from data, so it is not machine learning.

**10. Which is the right attitude towards AI?**
- [x] Treat it as a powerful tool, understand its limits, and let a person take responsibility for checking it
- [ ] Do whatever it says without question
- [ ] Never use it at all

> Explanation: Treating AI as a tool, understanding its limits, and keeping human checking and responsibility in place is how to use it safely and usefully.
:::
