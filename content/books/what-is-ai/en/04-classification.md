---
title: 'Classification: Teaching a Computer to Tell Things Apart'
order: 4
level: 1
minutes: 18
summary: 'Starting from "is this photo a cat or a dog", see how classification works: find the features, compare how alike things are, and output a class. Also meet confidence scores, thresholds, and how to tell whether a classifier is actually accurate.'
---

:::note[📌 Chapter overview]
Classification is one of the most common AI tasks: is it a cat or a dog? Is this email spam? Is there something abnormal in this X-ray? This chapter uses only intuition and no formulas; you will see the two core moves of computer classification — “find the clues” and “compare how alike things are” — and how to check whether it is doing it right.
:::

## 4-1 What is classification

Classification means: **give the computer a record of data and have it answer “which class does this belong to?”**

| Classification question | Possible classes | Data |
| --- | --- | --- |
| What animal is in this photo? | Cat / dog / rabbit | Photo |
| Is this email spam? | Spam / normal | Email content |
| Will this customer buy? | Will buy / will not buy | Purchase records |
| Is this review positive or negative? | Positive / neutral / negative | Text |
| Is there something abnormal in this X-ray? | Yes / no | Image |

We classify things in everyday life too: seeing a face, you instantly judge “a friend or a stranger”; at the convenience store checkout, you tell by colour “this is soda or mineral water”. People do it easily because we know how to look at features and how to generalise from examples. A computer has no such gift; it has to be “trained” before it can classify.

To teach a computer to classify, the standard process is this:

1. Prepare many examples, each labelled with the correct class (label).
2. Train the model so that it works out “which clues go with which class”.
3. Give it new data, and it outputs a class.

Let's walk through the simplest example. Suppose we are classifying “apple or orange”; the data looks like this:

| Shape | Colour | Size | Label |
| --- | --- | --- | --- |
| Round | Red | Medium | Apple |
| Round | Green | Medium | Apple |
| Round | Orange | Medium | Orange |
| Round | Orange | Large | Orange |
| Round | Red | Small | Apple |

Looking at this table, the model notices by itself: “colour is an important clue”, “size and shape may not be so crucial”. Later, given a fruit it has never seen, it guesses using the clues it learned.

:::tip[💡 Tip]
The first step in classification is not choosing a model — it is being clear about **which classes there are**. The more clearly the classes are defined (for example “positive / negative” rather than “good / bad”), the easier the training that follows.
:::

:::warning[⚠️ Common mistakes]
If classes overlap or are defined vaguely, the computer will never learn accurately, however hard it tries. For example, “is this a drink?” — bubble tea and soy milk count, so does soup count? The classes must first be defined clearly by a person.
:::

:::example[📝 Example 1: What kind of classification task is this?]
**Task**: A school wants a system to decide whether a leave request is “sick leave, personal leave or official leave”. What are the classes? What is the data?

**Steps**:

1. There are three answers to give: sick leave, personal leave, official leave → these three are the classes.
2. The data used to judge is the content of the leave request (the stated reason, attachments and so on).
3. Every training record has to be labelled by a person with which kind of leave it actually was.

**Answer**: The classes are sick leave / personal leave / official leave, and the data is the content of the leave request; this is a multi-class classification task.
:::

:::example[📝 Example 2: Why can people do it, but a computer has to learn?]
**Task**: Why does a person know at a glance that it is an apple? Why can't a computer know directly?

**Steps**:

1. A person has built up features from apples seen before: shape, colour, size.
2. A computer starts out knowing nothing; it only knows that this is a pile of numbers (the pixels of the photo).
3. It takes a large number of labelled examples before the computer can connect “a combination of numbers” with “apple”.

**Answer**: People build up features from experience; a computer has to “learn” these features from a large number of labelled examples.
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the task of classification?**
- [x] Given a record of data, decide which class it belongs to
- [ ] Work out a number as the answer
- [ ] Produce a new picture

> Explanation: The output of classification is a class, such as cat or dog; predicting a value is regression, and producing new content is generation.

**2. What is the most important first step in teaching a computer to classify?**
- [x] Prepare a large number of examples already labelled with the correct class
- [ ] Buy the fastest graphics card
- [ ] Learn advanced mathematics first

> Explanation: Classification is supervised learning, so there must be examples with labelled answers before the model knows what to learn.

**3. “Deciding whether a leave request is sick leave, personal leave or official leave” is which kind of classification?**
- [x] Multi-class classification
- [ ] Binary classification
- [ ] Regression

> Explanation: There are three or more possible answers, so it is multi-class classification; binary classification has only two possible answers.
:::

## 4-2 How a computer sees “how alike”

The core intuition of computer classification is one sentence: **see which class's examples this record is most like.**

But a computer does not look the way a person does; what it sees is “a string of numbers”. So the first step is to turn the data into numbers, and those numbers are the features. The fruit table above becomes:

| Shape | Colour | Size |
| --- | --- | --- |
| Round → 1 | Red → 1, green → 2, orange → 3 | Small → 1, medium → 2, large → 3 |

That way, a “round, orange, medium” fruit becomes the numbers (1, 3, 2). What the model has to do is find “which set of numbers is especially close to which class”.

It is easier to picture on a sheet of paper. Imagine drawing every fruit as a dot on a page:

- Red apples are all drawn near the top-left corner of the page.
- Orange oranges are all drawn near the bottom-right corner of the page.

When a new, unseen fruit arrives, the computer finds its place on the page, sees which pile it is closer to, and guesses that class.

This idea of “putting the data on a page and comparing distances” is called **feature space**. Human eyes can see a 2D page or 3D space; a computer can handle hundreds or thousands of dimensions. There are too many dimensions to picture, but the idea of “distance” is the same.

How is “distance” measured? In plain words: **count how many places differ between two records, and by how much.** The smaller the difference, the more alike they are. One of the most common ways is to look at “how much each feature differs, then add it all up” (mathematically, Euclidean distance — you don't need to memorise the formula).

:::tip[💡 Tip]
Choosing the right features is more useful than switching to a more complicated model. To tell apples from oranges, “colour” is almost enough; if the features you pick have nothing to do with the answer, no model is strong enough to help.
:::

:::warning[⚠️ Common mistakes]
The “unit” of a feature affects the distance comparison. If one feature's numbers run into the thousands (for example price) while another feature is only 0 to 1 (for example humidity), price will almost decide everything and drown out the other features. So in practice the numbers are often adjusted to the same scale.
:::

:::example[📝 Example 1: After turning them into numbers, how alike are they?]
**Task**: There are three records of fruit: A = (round, red, small), B = (round, orange, medium), C = (long, green, large). A is known to be an apple. Is the difference between C and A smaller than between B and A?

**Steps**:

1. A vs B: same shape (round), different colour (red vs orange), different size (small vs medium) → two places differ.
2. A vs C: different shape, different colour, different size → three places differ.
3. So A is closer to B and further from C.

**Answer**: No. The difference between A and B is smaller than between A and C, so A is more like B.
:::

:::example[📝 Example 2: A photo in the computer's eyes]
**Task**: For a 100 × 100 colour photo, what does the “data” the computer sees roughly look like?

**Steps**:

1. 100 × 100 has 10,000 cells (pixels).
2. Each cell has three numbers, red, green and blue (0 to 255).
3. So to the computer the whole photo is thirty thousand numbers.

**Answer**: The computer sees a photo as thirty thousand numbers, and classification compares that string of numbers with the photos it has learned to see how alike they are.
:::

:::quiz[🧠 Quiz 4-2]
**1. What is the core intuition of computer classification?**
- [x] Finding which class's examples this record is most like
- [ ] Guessing with eyes closed
- [ ] Asking the user's opinion

> Explanation: After turning the data into numbers, the classifier uses similarity (distance) to decide which class it is closest to.

**2. Why does a computer need to turn the data into numbers first?**
- [x] Because a computer calculates with numbers, the features must be numeric before they can be compared
- [ ] Because numbers look better
- [ ] Because pictures cannot be saved

> Explanation: A computer calculates with numbers, so it has to extract comparable feature numbers from images and text.

**3. Which feature is most helpful for “telling apples from oranges”?**
- [x] Colour
- [ ] Weight (both are about 200 g)
- [ ] Quantity

> Explanation: Colour is the most obvious difference; apples can be red or green and oranges are orange, while weight or quantity does not help much.
:::

## 4-3 Confidence scores and decision thresholds

A classifier usually does not just answer “cat”; it gives **how likely each class is**, for example:

| Class | Score |
| --- | --- |
| Cat | 0.82 |
| Dog | 0.15 |
| Rabbit | 0.03 |

Cat has the highest score, so it answers “cat”. This 0.82 is the **confidence score** (also called probability or confidence). It means “how likely the model thinks this photo is a cat”.

This score is useful because we can set a **threshold** ourselves: for example, “only decide automatically when the score is over 0.9; below 0.9, hand it to a person to look at”. This design of “hand it back to a person when unsure” is very important in the real world:

| Situation | Acceptable error | Common practice |
| --- | --- | --- |
| Recommending your next video | A bad recommendation matters little | Low threshold, recommend boldly |
| Sorting spam | Mistaking an important email is worse | Raise the threshold; rather miss some spam |
| Medical image reading | Missing a lesion may be very serious | Lower the threshold; rather check more |
| Issuing loans automatically | A wrong decision matters a lot | Give advice only; a person decides |

There is one more thing to watch about confidence scores: **models often answer wrongly with great confidence.** It is not rare for one to say 0.99 cat when it is actually a dog. This does not mean confidence scores are useless; it reminds us that a confidence score is only “what the model thinks”, not “what is actually true”.

:::tip[💡 Tip]
When AI gives a high score of 0.99, don't believe it straight away. Ask: has this model only learned “normal cats”, and would it still give a high score to a very unusual photo? A confidence score is for reference only; it is not a guarantee.
:::

:::warning[⚠️ Common mistakes]
Different models do not necessarily use the same “scale” for confidence scores: 0.8 from model A and 0.8 from model B do not mean the same reliability. So when choosing a threshold, test it on real test data; don't go by the number alone.
:::

:::example[📝 Example 1: Should it decide automatically?]
**Task**: A bank uses AI to decide whether a credit card transaction is fraudulent, and the model says: “suspicious 0.65, normal 0.35”. What would be best for the bank to do?

**Steps**:

1. 0.65 means somewhat suspicious, but not very certain.
2. Blocking the transaction outright may inconvenience the customer; letting it through may mean a loss.
3. A more reliable approach: notify the customer to confirm first, rather than blocking it or letting it through outright.

**Answer**: Having a person or the customer confirm is better; this score is not a suitable one for deciding automatically.
:::

:::example[📝 Example 2: What happens when you raise the threshold?]
**Task**: A spam classifier raises its threshold from “0.5 counts as spam” to “0.9 counts as spam”. What will the effect be?

**Steps**:

1. With a higher threshold, fewer emails reach 0.9 → fewer are judged spam.
2. Some real spam is no longer caught (more misses).
3. But there is also less chance of important email being misjudged (fewer false alarms).

**Answer**: More spam is missed, but the chance of killing important email is lower — this is a trade-off between kinds of error.
:::

:::quiz[🧠 Quiz 4-3]
**1. A classifier gives “cat 0.82, dog 0.15, rabbit 0.03”. What does this mean?**
- [x] The model thinks cat is the most likely, so it answers cat
- [ ] There are 82 cats
- [ ] There is definitely an 18% chance it is wrong

> Explanation: The scores show the model's relative confidence in each class; the class with the highest score is its answer.

**2. Why do some classification systems set a “threshold” instead of acting automatically on every judgement?**
- [x] Handing cases with a low score to a person can reduce the consequences of errors
- [ ] Thresholds are there to make the system slower
- [ ] They are there to increase the machine's power use

> Explanation: A threshold lets us decide “how certain is certain enough to act automatically”; when unsure, we hand it back to a person — this is a safety design.

**3. What does “a model that answers wrongly with great confidence” remind us?**
- [x] A confidence score is only the model's own feeling; it cannot be treated as a guarantee
- [ ] Confidence scores are completely useless
- [ ] The model is never wrong

> Explanation: Confidence scores are worth referring to, but they do not represent the facts; a model can still be wrong when its score is high.
:::

## 4-4 How to tell whether classification is doing well

After training a classifier, the most important step is: **test it on data it has never seen.**

Think of a class after an exam. If the exam questions are exactly the same as the usual practice questions, everyone scores high, but that does not mean they really learned. So we prepare a set of data “the model has never seen” as the exam questions, and that is called the **test data**.

After testing you get a table called a **confusion matrix**. Don't be afraid of the name; it really just looks at four cells:

| | Model says yes | Model says no |
| --- | --- | --- |
| **Actually yes** | Correct (true positive) | Missed (false negative) |
| **Actually no** | False alarm (false positive) | Correct (true negative) |

Take spam as an example:

- Really spam, model says spam → caught (good).
- Really spam, model says normal → missed (bad).
- Not spam, model says spam → false alarm (important email blocked — very bad).
- Not spam, model says normal → fine (good).

Common ways to score it:

| Metric | In plain words | Suited to |
| --- | --- | --- |
| **Accuracy** | The proportion of all judgements that were right | When the two classes are about equal in number |
| **Precision** | Of those marked “yes”, the proportion that really are “yes” | Cases where false alarms are feared |
| **Recall** | Of all the real “yes” cases, the proportion it caught | Cases where misses are feared |

An example: of 100 emails, 10 are spam. If the model does nothing and guesses “normal” for all of them, accuracy is still 90% — alarmingly high, but it caught not a single spam email. This is often called the “accuracy illusion”: **if you look only at accuracy, you are easily fooled by the number.**

So choose the metric by task:

- Medical screening → value **recall** (rather check more than miss a patient).
- Spam → value **precision** (don't kill important mail).
- Two classes evenly balanced and similar cost → accuracy is enough.

:::tip[💡 Tip]
Before judging whether an AI is accurate, ask: “What is the baseline?” If a dumb method (for example guessing the same class for everything) scores some number, the model has to be clearly better than that to mean anything.
:::

:::warning[⚠️ Common mistakes]
“99% accuracy” is not necessarily good; it depends on whether your data is itself tilted towards one class. If 99% of the examples are “normal”, the model can be lazy and guess “normal” for everything for 99%, having learned nothing.
:::

:::example[📝 Example 1: Work out the recall]
**Task**: 100 emails are tested, of which 10 are really spam. The model catches 8 spam emails and also misjudges 2 normal emails as spam. What proportion of spam did it catch? How many emails were wrongly flagged?

**Steps**:

1. There are 10 real spam emails, and 8 were caught correctly → the proportion caught is 8/10.
2. 2 normal emails were misjudged as spam → 2 false alarms.
3. The rest: 2 spam emails were missed.

**Answer**: The proportion of spam caught is 80% (2 missed); in addition, 2 normal emails were wrongly flagged.
:::

:::example[📝 Example 2: Which metric should be used?]
**Task**: A hospital wants to use AI to help read chest X-rays for abnormalities. Should it value “precision” or “recall” more? Why?

**Steps**:

1. This is a medical check: missing a patient who really is ill (a missed diagnosis) has very serious consequences.
2. Being wrongly judged ill can be followed up with more tests to confirm, so the risk is lower.
3. So it should try hard not to miss patients → value recall.

**Answer**: Value recall more (try not to miss abnormalities); even if there are a few more false alarms, they can be confirmed with further tests.
:::

:::quiz[🧠 Quiz 4-4]
**1. Why test with data “the model has never seen”?**
- [x] Only then can you fairly check whether it really learned rather than memorised the answers
- [ ] Because there is too much data
- [ ] Because testing is faster that way

> Explanation: Only unseen data tests real judging ability, avoiding a model that has simply memorised the answers in the training data.

**2. What is “recall”?**
- [x] Of all the real “yes” cases, the proportion the model caught
- [ ] The proportion of all judgements that were right
- [ ] Of those marked “yes”, the proportion that really are “yes”

> Explanation: Recall looks at “was anything missed”; precision looks at “were the things marked yes actually right”.

**3. If a dataset is 99% “normal” and a model guesses “normal” for everything, what is its accuracy?**
- [x] 99%
- [ ] 50%
- [ ] 0%

> Explanation: Guessing the same class for everything also gets 99% accuracy, which shows that accuracy alone easily misleads you about whether a model is good or bad.
:::

:::try[🧪 Try it]
Download or find a simple classification dataset (for example “the weight and colour of fruits”) and think intuitively: if a new red apple arrives, which feature is most useful? Write down your reason, then compare it with the relationship between the two in the data.
:::

:::challenge[🔥 Challenge]
Make your own confusion matrix: imagine an “AI decides whether you have a cold” situation, write out the four cases (have a cold → says yes, have a cold → says no, no cold → says yes, no cold → says no), give each a number (for example, how many out of 100 people), and work out the recall.
:::

:::key[🔑 Key terms]
**Classification**: putting data into a class. **Binary classification**: only two possible answers. **Multi-class classification**: more than two possible answers. **Feature space**: the space where all the data is placed to compare distances. **Similarity / distance**: a measure of how alike two records are. **Confidence score**: a number for how sure the model is about each class. **Threshold**: how high the score must be before it decides automatically. **Confusion matrix**: a four-cell table recording “right and wrong guesses”. **Accuracy**: the proportion of guesses that were right. **Precision**: of those marked “yes”, the proportion that really are “yes”. **Recall**: the proportion of all real “yes” cases that were caught. **Test data**: data the model has never seen.
:::

:::exam[🏆 Chapter 4 exam]
**1. What is the final task of a classifier?**
- [x] Answer which class this record belongs to
- [ ] Work out an exact number
- [ ] Write an article

> Explanation: The output of classification is a class, such as whether this email is spam.

**2. To compare “how alike” two things are, what must be done to the data first?**
- [x] Turn the features into numbers
- [ ] Print the data out
- [ ] Ask the user first

> Explanation: A computer calculates with numbers, so features have to be numeric before distances and similarity can be compared.

**3. What does “confidence score 0.9” mean?**
- [x] The model thinks this class is very likely
- [ ] The data really is 90% right
- [ ] The model spent ninety percent of its time

> Explanation: A confidence score is how sure the model is about its own judgement; it does not mean the facts must be so.

**4. Why set a “threshold” and hand uncertain cases to a person?**
- [x] Handing low-score cases to a person can reduce the losses caused by errors
- [ ] To make the system slower
- [ ] Because a person must always operate it

> Explanation: A threshold is a safety mechanism: if not sure enough, don't decide automatically — hand it to a person to confirm.

**5. Which statement about “a model that is very confident but answers wrongly” is correct?**
- [x] This really does happen, so a confidence score is for reference only
- [ ] The model is never wrong
- [ ] Confidence scores have no value at all

> Explanation: Models do answer wrongly with confidence, so a confidence score cannot be taken as a guarantee; you still need to spot-check and verify.

**6. Why should testing use data the model has never seen?**
- [x] To avoid its having simply memorised the answers to the practice questions
- [ ] Because there is too much data to hold
- [ ] Because training is faster that way

> Explanation: Only unseen data is a real “exam” that fairly assesses how strong the model is.

**7. What is “recall”?**
- [x] Of all the data that really is in a class, the proportion the model caught
- [ ] The proportion of all guesses that were right
- [ ] The total amount of data

> Explanation: Recall measures “was anything missed”; in situations where misses are feared (such as medicine) it is especially important.

**8. Medical image screening usually values which metric more?**
- [x] Recall (don't miss people who really are ill)
- [ ] File size
- [ ] Screen resolution

> Explanation: Missing a patient has serious consequences, while a false alarm can be checked again, so medical screening values recall especially highly.

**9. A dataset is 95% “normal”. What is the accuracy of a model that answers “normal” to everything?**
- [x] 95%
- [ ] 5%
- [ ] 50%

> Explanation: Guessing the majority class for everything gives accuracy equal to that class's proportion, which is why accuracy cannot be the only thing you look at.

**10. To tell “apple or orange”, which feature is most useful?**
- [x] Colour
- [ ] Weight
- [ ] Country of origin

> Explanation: Colour is the most obvious difference (apples red or green, oranges orange); weight and origin usually cannot classify them directly.
:::
