---
title: 'Models and Training: Learning from Mistakes'
order: 6
level: 1
minutes: 18
summary: 'Think of a model as a "guessing machine": guess at random first, then check the answer, correct itself, and repeat many times until it becomes accurate. You will also see why a model "memorises" the practice questions (overfitting), and why the data is split into training, validation and test sets.'
---

:::note[📌 Chapter overview]
The previous three chapters kept saying “train the model”. This chapter takes that term apart: what is actually inside a model, what it is doing during training, why training too much makes it worse (overfitting), and why we hold back exam questions that it never sees. After reading it, you will understand what statements like “the model was trained for months” or “accuracy improved to 95%” in the news actually mean.
:::

## 6-1 What a model is: a machine that guesses

Set aside the impressive-sounding names for now: **a model is really just a set of “adjusted numbers” together with a fixed way of calculating.** You give it an input, and it calculates an answer using those numbers inside.

In the plainest metaphor: a model is like a **guessing machine with lots of knobs**.

- Each knob has a number on it, and these numbers are called **parameters**.
- Give it a record of data, and the machine works out an answer according to how the knobs are set.
- When it leaves the factory, the knobs are turned at random, so the answers are a mess.
- Training is turning the knobs over and over until the answers get more and more accurate.

A model for primary school students might have only a few dozen knobs; today's strongest AI models have hundreds of billions or trillions of knobs. **“A large model” usually just means “lots of knobs”.**

Put it in everyday terms:

| The model is used for … | Input | What the knobs decide | Output |
| --- | --- | --- | --- |
| House price prediction | Floor area, location, age of the building | How important each factor is | The estimated price |
| Spam classification | Email content | Which words and which senders are suspicious | Is it spam? |
| Speech to text | A stretch of sound | Which sound patterns go with which words | Text |
| Chatbot | The sentence you type | What word should come next | The reply text |

One more thing to remember: **being accurate does not mean understanding.** The model has only turned its knobs to the position where “guessing this way is usually right”; it does not know why. This is not a flaw — it is the starting point for understanding AI's limits.

:::tip[💡 Tip]
When you see “the model has X hundred million parameters”, think “it has X hundred million knobs”. A bigger number means more details it can remember, but also more data it needs for training and more electricity to run.
:::

:::warning[⚠️ Common mistakes]
Don't think “more parameters is always better”. Too many knobs and too little data, and the model will memorise the noise as well, which makes its judgements strange — the next section discusses this.
:::

:::example[📝 Example 1: Where is the model?]
**Task**: A company says its prediction model has 500 parameters. What does this mean?

**Steps**:

1. Parameters are the numbers inside the model that can be adjusted — the “knobs”.
2. 500 parameters means it has 500 knobs that can be adjusted.
3. Once training is finished, those knobs are fixed at the positions where it “guesses most accurately”.

**Answer**: It is a prediction machine with 500 adjustable numbers (knobs) inside.
:::

:::example[📝 Example 2: What if the knobs are set badly?]
**Task**: A model that has just left the factory and has not been trained has its knobs set at random. If you put in a photo of a cat, what might it output?

**Steps**:

1. The knobs are random, so the scores it calculates have no meaning.
2. It might say cat with a one-third chance, dog with a one-third chance, and rabbit with a one-third chance.
3. So an “untrained model” is basically about as good as guessing at random.

**Answer**: It might answer any class at random, because the knobs have not been set yet; training is setting the knobs to the positions where the answers come out right.
:::

:::quiz[🧠 Quiz 6-1]
**1. What are the “parameters” in a model most like?**
- [x] Adjustable knobs that decide how the output is calculated
- [ ] Photos stored on the hard drive
- [ ] The cable that connects to the internet

> Explanation: Parameters are the adjustable numbers inside the model, and training is adjusting them.

**2. How does a model that is still in training, with random knobs, perform?**
- [x] About as good as guessing at random
- [ ] Already very accurate
- [ ] It will definitely refuse to answer

> Explanation: With the knobs not set properly, the output has no meaning and performance is close to random guessing.

**3. What does the “number of parameters” usually represent?**
- [x] How many details the model can remember and adjust
- [ ] How much the model costs
- [ ] How fast the model runs

> Explanation: The parameter count reflects the capacity of the model; usually the more there are, the more capable it is, but it also needs more data and computing power.
:::

## 6-2 Training: correcting from mistakes

The process of training is really like learning to shoot baskets:

1. Take a shot first (guess an answer).
2. See how far off it is (check the answer).
3. Adjust your posture (adjust the knobs).
4. Take another shot, and repeat millions of times.

In computer terms, training is this loop:

| Step | What it does | Technical term |
| --- | --- | --- |
| 1 | Put a record of training data into the model and get a guess | Forward pass (in plain words: guess) |
| 2 | Compare the guess with the correct answer and work out “how wrong it is” | Loss |
| 3 | Nudge each knob in the direction of the error | Backpropagation (in plain words: adjust) |
| 4 | Move on to the next record and repeat the steps above | Iteration |
| 5 | After the whole dataset has been gone through many rounds, the knobs are about right | Training complete |

One key concept here is the **learning rate**: how much to adjust each time.

- Set too large: you turn the knobs many rounds at once, they go further and further off, and you “jump over” the correct position.
- Set too small: you turn only a tiny bit each time, and it takes a very long time to get there.

So training is not “working it all out in one go”, but “moving toward the correct answer in small steps”. The training process can also be tracked by the “loss”: loss is “how wrong it is”, and the smaller the number, the more accurate the guess. The goal of training is to bring the loss as low as possible.

There is also an interesting phenomenon: if training only runs for a short while, the model may not have learned enough and makes many mistakes; but if it trains for too long, it may start to memorise the noise in the data too — the next section explains this.

:::tip[💡 Tip]
Just remember three words: **guess, compare, adjust**. Training a model is the loop “guess an answer → compare it with the correct answer → adjust the knobs”, repeated countless times.
:::

:::warning[⚠️ Common mistakes]
“Low loss” does not mean “a great model”. Low loss only means it performs well on the **training data**; if it has just memorised it, it may still be a disaster on new data.
:::

:::example[📝 Example 1: Recognising the training steps]
**Task**: A teacher says: “The model guessed ‘dog’ for a photo labelled ‘cat’, which is wrong, so the knobs need adjusting.” Which steps of training does this correspond to?

**Steps**:

1. The model guessed “dog” → that is the forward pass (guess).
2. Comparing it with the correct answer “cat”, it finds it is wrong → calculate the loss.
3. Adjust the knobs in the direction of the error → backpropagation.
4. Repeat with the next photo.

**Answer**: This is one complete round of “guess → compare → adjust”; training is this loop repeated many times.
:::

:::example[📝 Example 2: What happens if the learning rate is too large?]
**Task**: Someone says “set the learning rate super large and adjust it in one step — isn't that faster?” What problem would this cause?

**Steps**:

1. A large learning rate means turning the knobs many rounds each time.
2. Turning too far overshoots the correct position, then the next time it turns back, possibly oscillating back and forth.
3. The loss may not go down but keep getting bigger.

**Answer**: A learning rate that is too large makes the knobs overshoot and oscillate, so the model learns poorly instead; you need to pick a size that is just right.
:::

:::quiz[🧠 Quiz 6-2]
**1. What is the order of the three most basic actions in training?**
- [x] Guess the answer → compare with the correct answer → adjust
- [ ] Read the file → save → shut down
- [ ] Print → scan → photocopy

> Explanation: Training is the loop “guess, compare, adjust”, repeated countless times to make the model more and more accurate.

**2. What does “loss” represent?**
- [x] How far the model's guess is from the correct answer
- [ ] How many photos were thrown away
- [ ] How much electricity the model used

> Explanation: Loss measures the size of the error; the goal is to make it as small as possible.

**3. What happens if the “learning rate” is too large?**
- [x] It adjusts too much at once and may go further and further off
- [ ] Training finishes instantly and is very accurate
- [ ] The model gets bigger

> Explanation: A learning rate that is too large makes the knobs overshoot and may oscillate around the correct position.
:::

## 6-3 Overfitting and underfitting

This is one of the most important concepts in machine learning, and an exam is the easiest way to understand it.

**Overfitting = memorising the practice questions without really understanding.**

Imagine Xiaoming memorising the answers to 100 practice questions before an exam, remembering every number very well. As soon as the exam questions change the numbers, he can't do them. The model's “practice questions” are the training data; it can get the answers to the training data almost 100% right, but collapse when new data comes along.

**Underfitting = not learning at all.**

It is like a student who reads one page and goes to the exam, having not even learned the basic rules. A model like this gives a poor guess no matter what data it is given.

| State | Performance on training data | Performance on new data | In plain words |
| --- | --- | --- | --- |
| Underfitting | Poor | Poor | Did not learn |
| Just right | Good | Good | Really learned |
| Overfitting | Very good (almost full marks) | Poor | Just memorised |

Why does overfitting happen? Common causes:

- **The model is too complex**: too many knobs, so it remembers every messy detail.
- **Too little data**: not enough examples, so the model clings to a few accidental details.
- **Training for too long**: it keeps training until it treats every bit of noise as a pattern.

So how do you avoid it? A few common approaches:

1. **Get more data**: more data and more variety make memorising harder.
2. **Simplify the model**: fewer knobs forces it to pick out only the most important patterns.
3. **Stop earlier**: don't assume that getting full marks on the training data means it is better.
4. **Add a little noise or a penalty**: so the model does not take every detail seriously (this is called regularisation — just knowing the name is enough).

There is one more important intuition: **the goal is not “getting 100 on the practice questions”, but “also getting a high score on exam questions you have never seen”.**

:::tip[💡 Tip]
When you see “training accuracy 99.9%, but it often gets things wrong in real use”, your first reaction should be: “Is this overfitting?” Then go and look at its score on data it has never seen.
:::

:::warning[⚠️ Common mistakes]
Overfitting is not “the model is broken”; it is “it studied too hard”. It is not a programming error but a common phenomenon caused by a mismatch between the data and the complexity of the model; the usual fix is to add data or variety, not to make the model bigger.
:::

:::example[📝 Example 1: Overfitting or underfitting?]
**Task**: A model is 98% correct on training data but only 60% on test data. Is this overfitting or underfitting?

**Steps**:

1. Performance on training data is very good (98%).
2. Performance on new data is very poor (60%).
3. Big difference → this is classic “memorised”.

**Answer**: Overfitting. It has remembered too much of the training data and fails when new data comes along.
:::

:::example[📝 Example 2: How to improve overfitting?]
**Task**: What advice would you give this model?

**Steps**:

1. Prepare some more data (especially examples covering all kinds of situations).
2. Simplify the model a little, so it does not have so many knobs.
3. Don't train for so long.
4. Afterwards, check its performance on data it has never seen.

**Answer**: You can add data, simplify the model, stop training earlier, or check with a better validation method.
:::

:::quiz[🧠 Quiz 6-3]
**1. Using an exam as a metaphor, what is “overfitting”?**
- [x] Memorising the answers to the practice questions, so you can't do them once the questions change
- [ ] Not studying at all
- [ ] Being late on exam day

> Explanation: Overfitting means knowing the training data too well; performance drops when it is replaced with new data.

**2. What are the typical features of “underfitting”?**
- [x] Performance is poor on both the training data and new data
- [ ] Very good on training data, very poor on new data
- [ ] Very good on both

> Explanation: Underfitting means the model has not learned the pattern at all, so it performs poorly on both the training data and new data.

**3. Which of the following is NOT a way to avoid overfitting?**
- [x] Making the model bigger with more knobs
- [ ] Adding training data
- [ ] Stopping training earlier

> Explanation: Making the model bigger actually makes overfitting more likely; adding data, simplifying the model and stopping earlier are the helpful approaches.
:::

## 6-4 Validation and testing: practice questions, mock exams and the real exam

Chapter 3 mentioned that some data has to be held back so the model never sees it. Here we tell the whole story.

In practice, the data is usually split into three parts:

| This part of the data | Purpose | Analogy |
| --- | --- | --- |
| **Training data** | For the model to learn from and adjust its knobs | The practice questions you do every day |
| **Validation data** | To check during the process whether it is going off course, and to pick the best version | A mock exam |
| **Test data** | For the one final, fair assessment of the score | The real exam |

Why three parts? Because if you use the same set of “exam questions” to adjust the knobs every time, you are in fact **cheating on the exam questions**: you will accidentally memorise their answers. So there is first a “mock exam” to fine-tune with, and only at the end a “real exam” you have never touched that gives the score.

There is another important principle: **test data can only be used once** (or very few times). If you look at the score on the same test data every time you change something slightly, after a while the model will “overfit” that data, and the higher the score the less you can trust it.

Besides splitting the data, some fields also do “cross-validation”: the data is split into different parts in turn for training and testing, and the results averaged, to avoid happening to get lucky or unlucky. Just knowing the name is enough; the idea is “testing several times gives more peace of mind”.

In reality, looking only at “accuracy” is often not enough; you also need to look at:

- **Performance on different groups** (men and women, different ages, different regions).
- **Performance on edge cases** (very dark photos, very rare words).
- **What other metrics there are** (precision and recall from Chapter 4).

:::tip[💡 Tip]
Whenever someone says “our model has 95% accuracy”, you can ask three questions: ① Is the test data something the model has never seen? ② Whose data is this? ③ What would a dumb method (guessing the same class for everything) score?
:::

:::warning[⚠️ Common mistakes]
Don't use the same data both for training and for testing. The “accuracy” you get that way is only the model's score for memorising the answers, not its real ability.
:::

:::example[📝 Example 1: How to split the three parts?]
**Task**: A dataset has 1,000 records. Someone says “800 for training, 100 for validation, 100 for testing”. Is this split reasonable?

**Steps**:

1. Training gets the most (800) — the model needs enough examples to learn.
2. Validation gets a small part (100) — to check during the process.
3. Testing gets a small part (100) — for the final fair score.
4. The three parts must not reuse the same record.

**Answer**: Reasonable. The key is “separate, no overlap”: the test data must be kept until the very end, and must not be used for training either.
:::

:::example[📝 Example 2: Is the result trustworthy?]
**Task**: Someone says: “I trained and tested on the same 1000 records, and the accuracy is 99%!” How would you judge this?

**Steps**:

1. Training and testing used the same data → the model may just have memorised the answers.
2. This 99% does not mean it will be accurate on new data either.
3. You need to find data “the model has never seen” and test again.

**Answer**: Suspicious. Because training and testing used the same data, the accuracy means nothing; you need test data it has never seen for it to be fair.
:::

:::quiz[🧠 Quiz 6-4]
**1. The data is split into “training / validation / test”. What is each part for?**
- [x] Training: learn; validation: adjust during the process; test: the final fair score
- [ ] All three are used for training
- [ ] Only the training data is useful; the other two are just backups

> Explanation: Training lets the model learn, validation helps you pick a good version, and testing gives a score on data that has never been seen at all.

**2. Why can the test data only be used very few times?**
- [x] If you keep looking at the score on the same test data, after a while you “overfit to the exam questions”
- [ ] Because the test data gets damaged
- [ ] Because the computer can only read it once

> Explanation: If you adjust according to the score on this data every time, the model indirectly learns it, and the score is no longer fair.

**3. Which part of the data corresponds to a “mock exam”?**
- [x] Validation data
- [ ] Training data
- [ ] Test data

> Explanation: Validation data is used to check the model during the process, like a mock exam; test data is like the final real exam.
:::

:::try[🧪 Try it]
Design a little “model” of your own: use “the number of pages in a book” to guess how many hours it will take to read. Write down your guessing rule first, then check how accurate it is on three books, and finally test it on a book you have never seen. See whether your “model” is memorising the answers too.
:::

:::challenge[🔥 Challenge]
Imagine you are a teacher and have to explain “overfitting” to a primary school student. In no more than five sentences, with one everyday example (for example memorising a recipe, or memorising a route), make the idea clear.
:::

:::key[🔑 Key terms]
**Model**: a set of adjusted parameters plus a fixed way of calculating. **Parameter**: a number inside the model that can be adjusted (a knob). **Loss**: the error between the guess and the correct answer. **Backpropagation**: the process of adjusting parameters according to the error. **Learning rate**: how much the parameters are adjusted each time. **Overfitting**: memorising the training data and going off the mark on new data. **Underfitting**: learning nothing at all. **Training data / validation data / test data**: the three parts of the data used to learn, to tune, and to score fairly.
:::

:::exam[🏆 Chapter 6 exam]
**1. What are the “parameters” in a model?**
- [x] Numbers that can be adjusted, which decide how the output is calculated
- [ ] The pictures in the data
- [ ] Part of a web address

> Explanation: Parameters are the adjustable knobs inside the model, and training is adjusting them.

**2. What is the order of the three basic actions of training?**
- [x] Guess the answer → compare right and wrong → adjust the parameters
- [ ] Save → shut down → restart
- [ ] Printer → scanner → screen

> Explanation: Training is repeating the loop “guess, compare, adjust”; with enough repetitions it gets more and more accurate.

**3. What does “loss” measure?**
- [x] The gap between the model's guess and the correct answer
- [ ] The size of the folder
- [ ] The battery level

> Explanation: The smaller the loss, the closer the model is to the correct answer; the goal of training is to reduce the loss.

**4. What happens if the learning rate is set too large?**
- [x] Each adjustment overshoots and may oscillate back and forth
- [ ] Training finishes instantly and is the most accurate
- [ ] The model gets bigger by itself

> Explanation: The learning rate decides how much to adjust at a time; too large overshoots the correct position and learns poorly instead.

**5. How does “overfitting” show itself?**
- [x] Very good on training data, very poor on new data
- [ ] Very poor on both
- [ ] Very good on both

> Explanation: Overfitting is like memorising the answers to the practice questions: good performance in training, but it fails when new data arrives.

**6. What does “underfitting” mean?**
- [x] The model has not learned the pattern; it performs poorly on both training data and new data
- [ ] The model memorised too much
- [ ] There is too little data to train

> Explanation: Underfitting means the model is too simple or not trained enough, so even the training data is not learned well.

**7. Why keep a “test data” set?**
- [x] To give a fair score at the end on data it has never seen
- [ ] As a backup
- [ ] To make training faster

> Explanation: Test data must not take part in training, so that the model's strength can be fairly assessed at the end.

**8. Which of the following is NOT a way to improve overfitting?**
- [x] Adding more knobs
- [ ] Adding more varied data
- [ ] Simplifying the model

> Explanation: Adding knobs lets the model remember more details, which makes overfitting more likely.

**9. What is the main purpose of “validation data”?**
- [x] Checking the model and choosing a version during training
- [ ] The final real exam
- [ ] Storing it in the cloud

> Explanation: Validation data is like a mock exam, used for adjusting and choosing during training; test data is the final real exam.

**10. Which statement is most correct?**
- [x] Whether training succeeded depends on how the model performs on data it has never seen
- [ ] As long as the training data is 100% correct, it is a good model
- [ ] The more parameters there are, the less overfitting there will be

> Explanation: What really matters is “ability on new data”, not having memorised the training data.
:::
