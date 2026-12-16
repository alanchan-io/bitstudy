---
title: 'Rule-Based Programs vs. Machine Learning: Handing the Rules to the Data'
order: 2
level: 1
minutes: 18
summary: 'First use "writing rules" in a traditional program to show how computers follow instructions, then see the trouble you hit when the rules never end, and finally understand machine learning through a picture-story: give examples, find patterns, make a model.'
---

:::note[📌 Chapter overview]
This chapter is the turning point of the whole book. You will see what a program built on “people writing rules” looks like, why some problems cannot be written as rules, and how machine learning solves them in a different way: instead of writing rules, you give it many examples and let the computer find the rules for itself.
:::

## 2-1 Traditional programs: people write the rules

A computer cannot think by itself; it only follows instructions step by step. A traditional program is exactly that: **a person thinks through all the rules and writes them down, and the computer runs them.**

In plain words, a traditional program looks like this:

1. Take the input (for example, the age the user types in).
2. Use an “if … then …” test.
3. Output the result.

| Situation | The rule a person wrote |
| --- | --- |
| A high-speed rail ticket machine checking for a discount | If the age is under 12, apply the child fare |
| An alarm clock deciding whether to ring | If the current time equals the set time, ring |
| A website checking how strong a password is | If the password has fewer than 8 characters, show “Too short” |
| A game deciding who won | If the score is greater than 100, show “Level cleared” |
| An elevator deciding which floor to stop at | If the pressed floor equals the current floor, open the doors |

These rules have some very nice properties:

- **Predictable**: the same situation always gives the same result.
- **Explainable**: every rule can be pointed to, and it is obvious why a result came out that way.
- **Easy to change**: to add a rule, just write another one.

So traditional programs are very well suited to jobs where “the rules are clear and can be written down completely”. You don't need AI to make a high-speed rail fare table.

:::tip[💡 Tip]
When you meet a job, ask first: “Can I state the rule clearly in one ‘if … then …’ sentence?” If you can, a traditional program is usually enough, and there is no need to bring in AI.
:::

:::warning[⚠️ Common mistakes]
Don't treat “the computer decides automatically” as AI. Deciding automatically only means the program runs; it does not mean it has “learned” anything. If the rules were written by a person, it is a traditional program.
:::

:::example[📝 Example 1: Write this rule down]
**Task**: The school library has a rule: “A book borrowed for more than 30 days is overdue.” Write out the rule for this program.

**Steps**:

1. What is the input? The number of days the book has been borrowed.
2. What is being decided? Whether the number of days is greater than 30.
3. Rule: if the number of days borrowed is greater than 30, show “Overdue”; otherwise show “On time”.

**Answer**: This is one “if … then …” rule, so it is a traditional program and does not need AI.
:::

:::example[📝 Example 2: The advantage of a traditional program]
**Task**: Why should a high-speed rail fare table use a program with “written rules” rather than machine learning?

**Steps**:

1. The fare rules are clear: age, status and distance are all written in the regulations.
2. The same ticket must always get the same price; it cannot be right one time and wrong the next.
3. If something goes wrong, you need to be able to point to which rule was written wrongly.

**Answer**: Because the rules are clear and you need stability and no mistakes, a traditional program with “rules written by people” is the most reliable.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is a characteristic of a traditional program?**
- [x] The rules are written by a person, and the computer follows them
- [ ] The rules are summed up by the computer itself from data
- [ ] The program decides for itself whether to obey the rules

> Explanation: In a traditional program the rules are written by a person and stay fixed; summing up patterns from data is machine learning.

**2. Which of the following jobs is most suited to a traditional program?**
- [x] Checking whether the time is past 11 p.m. and, if so, reminding you to go to bed
- [ ] Recognising a face in a photo
- [ ] Translating a piece of Chinese into English

> Explanation: “Is the time past eleven?” has a clear rule that can be written in an “if”; face recognition and translation both need to learn from many examples.

**3. What does “predictable” mean for a traditional program?**
- [x] The same input always gives the same result
- [ ] The program predicts the future
- [ ] The program can guess the lottery numbers

> Explanation: The rules are fixed, so the same situation must give the same result — that is what predictable means.
:::

## 2-2 When the rules never end

For some jobs, no matter how a person writes the rules, they are never finished. Take a classic example: **how do you decide whether a photo contains a cat?**

If you try to write the rules, you might think like this:

1. A cat has two pointed ears.
2. A cat has whiskers.
3. A cat's face is round, and its eyes are big or small.

Then you run into trouble:

- What if the photo is taken from the side and only one ear is visible?
- What if the photo was taken at night and is too dark to see the whiskers?
- What if it is a hairless cat with no fur, or a cat with very short whiskers?
- Do toy cats or drawings of cats count?
- What if a cat is hiding under a blanket with only its eyes showing?

Every rule you add forces you to add an exception as well; the more rules you write, the more you still miss something. The early days of artificial intelligence suffered from this: trying to write human experts' knowledge down as one rule after another fell apart as soon as it met the variety of the real world.

A few more examples of “the rules never end”:

| Problem | Why the rules are hard to write |
| --- | --- |
| Deciding whether an email is spam | Scam emails change their wording every day, so you keep missing some and catching the wrong ones |
| Working out what a piece of speech is saying | Every person's accent, speed and background noise are different |
| Predicting whether it will rain tomorrow | Air pressure, humidity, wind direction, terrain … too many factors |
| Recommending videos you might like | “Liking” something is very hard to write as a rule |
| Judging from a medical image whether there is a lesion | Lesions come in endless shapes and cannot be described by a few conditions |

At this point, to solve the problem at all you have to change your thinking: **if the rules cannot be written, could we let the computer learn from a large number of examples instead?**

:::tip[💡 Tip]
When you hit a case where “the rules never end”, try turning the question around: are there ready-made examples of the answer that we could show the computer? If there are, it is suited to machine learning.
:::

:::warning[⚠️ Common mistakes]
Don't think “the rules cannot be written” means “the computer will definitely learn it”. Without enough correct examples, machine learning fails too; it just fails in a different way from written rules.
:::

:::example[📝 Example 1: A rule problem or a learning problem?]
**Task**: Of these two jobs, which is more suited to “writing rules” and which to “learning from examples”? ① Deciding whether a number is even ② Deciding whether this photo shows a smiling face.

**Steps**:

1. There is only one rule for even numbers: divide by 2 and the remainder is 0 → suited to writing a rule.
2. Smiling faces come in endless shapes, and every face is different → very hard to write as a complete rule.
3. There are many photos of smiling faces, and you can label them “smiling / not smiling” for the computer to look at → suited to machine learning.

**Answer**: ① is suited to writing rules; ② is suited to learning from examples (machine learning).
:::

:::example[📝 Example 2: Find the holes in the rule]
**Task**: Someone wrote the rule “any photo with two pointed triangles at the top is a cat”. What kinds of photos would fool this rule?

**Steps**:

1. Two pointed triangles are not necessarily cat ears; they could be the outline of a mountain.
2. They could also be an owl's ears, or even the roof of a steeple.
3. Conversely, a cat showing only one ear, or seen from the side, would be missed by this rule.

**Answer**: Photos of roofs, mountains and owls would be mistaken for cats, while many real cat photos would be missed. This is the best proof that “the rules never end”.
:::

:::quiz[🧠 Quiz 2-2]
**1. Why is “deciding whether a photo contains a cat” hard to write as rules?**
- [x] Cats' appearance, angle and lighting vary endlessly, and there are too many exceptions
- [ ] Because there are too few photos of cats
- [ ] Because computers do not like cats

> Explanation: A rule has to describe every possible case, but the appearance of cats and the conditions they are photographed in vary too much to write a complete rule.

**2. Which of the following is least suited to a traditional rule-based program?**
- [x] Turning a piece of speech into text
- [ ] Adding up the total price of items in a shopping cart
- [ ] Checking whether a file name ends in .txt

> Explanation: Speech has endless variation in accent, speed and noise and needs to learn from many examples; adding up prices and checking file names have clear rules.

**3. When “the rules never end”, what new idea does machine learning offer?**
- [x] Give the computer a large number of examples and let it sum up a way of judging by itself
- [ ] Use no rules at all and let the computer guess at random
- [ ] Ask more experts to write longer rules

> Explanation: Machine learning does not mean having no rules; it hands the job of “finding the rules” to the data and the computer.
:::

## 2-3 Machine learning: letting the computer find the rules in the data

Now let's see how machine learning works. In the plainest terms, it takes only three steps:

1. **Prepare examples**: give the computer many examples whose answers are already known. For example, ten thousand photos, each labelled “cat” or “not cat”.
2. **Let it find the pattern by itself**: the computer repeatedly adjusts its internal way of judging until it can guess the answers to these examples accurately enough.
3. **Use it to answer new questions**: next time you give it a photo it has never seen, it answers “looks like a cat” or “does not look like a cat” according to the pattern it learned.

There are a few technical terms here; just remember them in everyday language:

| Term | In plain words | In the cat example |
| --- | --- | --- |
| **Data** | The examples themselves | Ten thousand photos |
| **Feature** | A clue taken from an example to look at | The colour, shape and size of the photo |
| **Label** | The correct answer for this example | “Cat” or “not cat” |
| **Training** | The process of letting the computer adjust its way of judging from examples | Looking at the photos over and over, correcting its judgement |
| **Model** | The way of judging learned once training is finished | An ability to “answer cat when it sees a photo like this” |
| **Inference** | Using the model to answer new questions | Judging a photo it has never seen |

This way of learning from “examples with answers” is called **supervised learning** — like having a teacher beside you telling you the right answer. There is also **unsupervised learning**: you give only the data, with no answers, and the computer groups similar things together by itself (for example, automatically sorting a big pile of news articles into several groups). This book will not go deeper into it, but it is good to know it exists.

There is also **reinforcement learning**: the computer tries things in an environment, gets a reward when it does well and a penalty when it does badly, like learning a strategy by playing a game. Chess programs and robots learning to walk often use this approach.

:::tip[💡 Tip]
Remember the line “examples → training → model → new question”. All the machine learning terms are just describing different points on that line.
:::

:::warning[⚠️ Common mistakes]
A “model” is not the data itself, nor a program full of rules. A model is a set of learned numbers (you can think of it as a set of “preference settings for judging”). With only a model and no program, it does nothing; with only data and no training, no model is produced either.
:::

:::example[📝 Example 1: Sorting features from labels]
**Task**: To let a computer decide whether an email is spam, the data includes “email content”, “sender”, “contains a link” and “whether this email is spam”. Which are features? Which is the label?

**Steps**:

1. Features are the data used as clues: email content, sender, whether it contains a link.
2. The label is the correct answer: whether this email is spam.
3. What the computer learns is how to go from the “clues” to the “answer”.

**Answer**: The features are “email content, sender, whether it contains a link”; the label is “whether it is spam”.
:::

:::example[📝 Example 2: When is inference?]
**Task**: After Ming trains a model that recognises fruit, he shows it a photo of an apple he just bought, and it answers “apple”. What is this stage called?

**Steps**:

1. The earlier training stage is over; the model has learned.
2. Now a “new photo it has never seen” is given to the model to judge.
3. This is using the model to answer a new question.

**Answer**: This is inference.
:::

:::quiz[🧠 Quiz 2-3]
**1. What is usually the first step of machine learning?**
- [x] Prepare many examples whose answers are already known
- [ ] Write a complete rule-based program
- [ ] Buy the most expensive computer

> Explanation: Machine learning starts from data: you first prepare a large number of examples (data and labels), and only then does training come into it.

**2. What does “label” mean in machine learning?**
- [x] The correct answer for each example
- [ ] A sticker on the screen
- [ ] The file name of the program

> Explanation: The label is the correct answer for the example, such as “this photo is a cat”.

**3. Which description is closest to “model”?**
- [x] A way of judging learned from examples, which can be used to answer new questions
- [ ] A folder for storing photos
- [ ] A printer

> Explanation: The model is the judging ability you end up with after training; at inference time you use it to answer questions it has never seen.
:::

## 2-4 Why machine learning needs lots of data and computing power

You might ask: if it is only summing up patterns from examples, why does it need so much data, and such a powerful computer? The reason is easy to follow.

**Why it needs a lot of data:**

- With too few examples, the pattern it learns might be a coincidence. If it has only seen three cats, it might think “all cats are white”.
- The real world has a lot of variation, so the data needs to cover all kinds of situations (day, night, front, side).
- The more data there is, the more chance rare situations will be seen too.

**Why it needs computing power:**

- Training a model means looking at tens of thousands or millions of examples again and again, doing a lot of calculation each time — it takes a great deal of time.
- Adjusting once is not enough; it takes millions or billions of adjustments before it slowly becomes accurate.
- This kind of “large amount of repeated calculation” is exactly what a graphics card (GPU) is good at, so AI training often uses GPUs.

| Aspect | Traditional program | Machine learning |
| --- | --- | --- |
| Where the rules come from | Written by a person | Learned from data |
| How much data is needed | A small amount | A large amount, and varied enough |
| How much computing power is needed | Ordinary | A lot during training, less during inference |
| How to fix a mistake | Find the rule written wrongly and change it | Add data and retrain |
| How easy it is to explain the result | Very easy | Often have to “guess the cause from the result” |

But remember this too: **more data is not always better — quality matters more.** If the examples themselves are labelled wrongly, or only one kind of cat was photographed, then no matter how much data there is, it will only learn a skewed pattern. This is the “data bias” that Chapter 9 will discuss.

:::tip[💡 Tip]
If you hear that some AI “was trained on a billion photos”, don't be scared by the number. You can think of it as: it may just have looked at the same thing a billion times, until it got very accurate.
:::

:::warning[⚠️ Common mistakes]
Don't think “buy a faster computer and the AI will get smart by itself”. When the data is wrong or the examples are not representative, more computing power just means learning the wrong thing faster.
:::

:::example[📝 Example 1: Why does data need variety?]
**Task**: A model has only seen “cats photographed indoors in daylight”, and makes one mistake after another on photos taken outdoors at night. Where is the problem?

**Steps**:

1. The training data covered only one situation: indoors, daytime.
2. Outdoors at night, the light and background are different — for the model, this is a new situation it never learned.
3. The model is not stupid; the data was just not varied enough.

**Answer**: The training data did not cover outdoor and night situations, so the model does badly when it meets a scene it has not learned.
:::

:::example[📝 Example 2: Why use a GPU?]
**Task**: Why do AI companies buy piles of graphics cards (GPUs) to train models?

**Steps**:

1. Training repeats the same calculation millions of times.
2. A CPU is like one very capable person handling a few things at a time; a GPU is like thousands of workers acting at the same time.
3. A large amount of repeated calculation is exactly where the GPU shines.

**Answer**: Because a GPU can do a large number of repeated calculations at the same time, which makes training finish faster.
:::

:::quiz[🧠 Quiz 2-4]
**1. Why does machine learning need a lot of data?**
- [x] With too few examples, the pattern learned may be a coincidence and cannot cover the variety of the real world
- [ ] Because big data files look better
- [ ] Because the program requires at least ten thousand records

> Explanation: Data is the source of learning: with few examples it may learn a coincidental pattern and find it hard to handle real situations.

**2. Why does training a model need so much computing power in particular?**
- [x] Training has to calculate over a large number of examples repeatedly
- [ ] Because writing a program means typing a lot of characters
- [ ] Because the model uses a lot of electricity

> Explanation: Training is a job of “repeated, large amounts of calculation”, which is exactly what a GPU is good at.

**3. Which statement about data quality versus quantity is correct?**
- [x] Quality matters just as much: data with wrong labels leads to a skewed pattern
- [ ] As long as there is enough, quality does not matter at all
- [ ] As long as the quality is good, one or two examples are enough

> Explanation: Both quantity and quality matter; wrongly labelled or highly biased data will make the model learn wrongly no matter how much of it there is.
:::

:::try[🧪 Try it]
Find a photo on your phone and write three sentences about “what clues a person uses to recognise what is in the photo”. Then think about how, if you wanted a machine to learn it, those clues would have to be turned into data for it.
:::

:::challenge[🔥 Challenge]
Pick a small problem you know well (for example, telling two kinds of drinks can apart). Write one way to judge it “using rules” and one way to let the computer judge it “using examples”, then compare the difficulties each is likely to run into.
:::

:::key[🔑 Key terms]
**Rule-based program**: a program in which a person writes the rules for judging and the computer follows them. **Data**: the examples used for machine learning. **Feature**: a clue taken from an example and used for judging. **Label**: the correct answer for an example. **Training**: the process of letting the computer adjust its way of judging from examples. **Model**: the way of judging you end up with after training, which can answer new questions. **Inference**: using the model to answer a new question it has never seen. **Supervised learning**: learning from examples that come with correct answers for the computer to compare against. **Unsupervised learning**: learning without correct answers, where the computer groups similar data by itself. **Reinforcement learning**: letting the computer try things in an environment, with rewards for doing well and penalties for doing badly.
:::

:::exam[🏆 Chapter 2 exam]
**1. What is the biggest difference between a traditional program and machine learning?**
- [x] In a traditional program a person writes the rules; in machine learning the rules are learned from data
- [ ] Traditional programs are more expensive
- [ ] Machine learning does not need a computer

> Explanation: The biggest difference is where the rules come from: with written rules, a person has to think each one through; machine learning sums them up from data.

**2. Which of the following problems is most suited to a traditional program?**
- [x] Checking whether an ID number fits a fixed format
- [ ] Recognising faces in photos
- [ ] Deciding whether a review is positive or negative

> Explanation: ID numbers have a clear, fixed format rule; face recognition and review sentiment both need to learn from a large number of examples.

**3. In machine learning that “recognises cats”, what are the photos?**
- [x] Data
- [ ] Labels
- [ ] The model

> Explanation: The photos are the examples themselves, so they are data; “cat / not cat” is the label.

**4. What does “label” mean?**
- [x] The correct answer for each example
- [ ] The number of pixels in the photo
- [ ] The model of the computer

> Explanation: The label is the correct answer for the example, such as “this photo is a cat”.

**5. What is the stage called when you use a trained model to judge a new photo?**
- [x] Inference
- [ ] Training
- [ ] Labelling

> Explanation: Using a model that has already learned to answer a new question is inference; training is the earlier process of learning from examples.

**6. What does “supervised learning” mean?**
- [x] The examples come with correct answers, and the computer learns by comparing against them
- [ ] Someone stands beside the computer watching it
- [ ] The model decides the rules for itself, with no answers to compare against

> Explanation: Supervised learning is marked by examples that carry labels (correct answers), like having a teacher beside you checking the answers.

**7. Why does a model that has “only seen white cats” go wrong when it meets a black cat?**
- [x] The data was not varied enough, and the model never learned what a black cat looks like
- [ ] Because the model dislikes black
- [ ] Because the computer screen is broken

> Explanation: The model's judgement comes from the examples it has seen; for situations the data does not cover, it has to guess, and it easily goes wrong.

**8. Why is a GPU often used when training AI?**
- [x] A GPU is good at doing a large amount of repeated calculation at the same time
- [ ] A GPU is cheaper than a CPU
- [ ] A GPU can write programs by itself

> Explanation: Training needs a large amount of repeated calculation, and the special strength of a GPU is handling many calculations at once.

**9. What happens if the data quality is poor (for example, many answers are labelled wrongly)?**
- [x] The model learns a skewed pattern and gets worse with more training
- [ ] There is no effect at all
- [ ] The model will correct the data by itself

> Explanation: The model learns from the data, so wrong data gets learned too; the computer does not automatically tell right from wrong.

**10. Which sentence best captures the point of machine learning?**
- [x] Give the computer a large number of examples and let it sum up the rules for judging by itself
- [ ] Ask the computer to think up longer rules
- [ ] Let the computer guess at random — it will be right eventually

> Explanation: The core value of machine learning is “summing up patterns from examples”, rather than a person writing all the rules first.
:::
