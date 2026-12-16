---
title: 'How Data Turns into Answers'
order: 3
level: 1
minutes: 18
summary: 'See what one record of data looks like: a row is one example, a column is one clue, and the last column is the correct answer. Then look at where data comes from, why it goes wrong, and the full flow from data to answer.'
---

:::note[📌 Chapter overview]
The raw material of machine learning is data. This chapter takes the word “data” apart: what a record of data looks like, which columns are clues (features), which column is the answer (label), where data comes from and why it breaks. You will find that whether AI is accurate is often decided largely before training even begins.
:::

## 3-1 Data, features and labels: what one record looks like

The most common shape of data is a “table”. Start with an example: we want a computer to decide “will it rain tomorrow?”, and we have a record of the past few days.

| Date | Humidity | Air pressure | Cloud cover | Did it rain yesterday? | Will it rain today? (label) |
| --- | --- | --- | --- | --- | --- |
| March 1 | 78 | 1008 | 60 | Yes | **Yes** |
| March 2 | 65 | 1015 | 30 | No | **No** |
| March 3 | 82 | 1005 | 85 | No | **Yes** |
| March 4 | 70 | 1012 | 40 | Yes | **No** |
| March 5 | 88 | 1002 | 90 | Yes | **Yes** |

This table is exactly the shape machine learning is most familiar with:

- **Each row** is one record of data, that is, one example: the observations for one day.
- **Each column** is one attribute: humidity, air pressure, cloud cover, whether it rained yesterday.
- The columns used as clues for judging are called **features** — the first four columns.
- The rightmost column (the correct answer, “yes” or “no”) is called the **label**.

The label of a record often comes in more than one form, matching different tasks:

| What the label looks like | Task name | Example |
| --- | --- | --- |
| Pick one of two classes (yes / no) | Binary classification | Will it rain tomorrow? Is this email spam? |
| Pick one of several classes | Multi-class classification | Is this photo a cat, a dog or a rabbit? |
| A number | Regression (predicting a value) | How many millimetres of rain tomorrow? What is the house price? |

The words **classification** and **prediction** look very similar, but they are used a little differently:

- **Classification** is “choosing a class”: yes or no, cat or dog.
- **Regression** is “estimating a number”: how many degrees, how much money, how many minutes.

Some textbooks call all of these “prediction”, and that is fine too; just remember the distinction **whether the answer is a class or a number**, because it affects how you judge whether the AI is doing well (Chapters 4 and 5 will each explain this).

:::tip[💡 Tip]
Whenever you look at any data table, do one thing first: **circle the answer column**. That column is the label, and the other columns that can be used to guess the answer are the features. This habit quickly shows you what a dataset is teaching the computer.
:::

:::warning[⚠️ Common mistakes]
Confusing “label” with “feature” is the mistake beginners make most often. A feature is “a clue we know now”; a label is “the correct answer we want to know and that we already know during training”. If a column cannot be obtained at all in real use, it cannot be used as a feature — for example, to predict whether it will rain tomorrow, using “will it rain tomorrow” as a clue would be cheating.
:::

:::example[📝 Example 1: Circle the features and the label]
**Task**: This store record table is meant to teach a computer to predict “will this customer buy a drink”. Which columns are features? Which is the label?

| Time | Weather | People in the store | Will the customer buy a drink? |
| --- | --- | --- | --- |
| Noon | Hot | 25 | Yes |
| Morning | Cool | 6 | No |

**Steps**:

1. The answer we want to know is “will they buy a drink” → that is the rightmost column, the label.
2. The clues that can be used to guess this answer are: time, weather, number of people in the store → the features.
3. Check: can these features actually be obtained at the moment we “want to predict”? Yes, so they can be used.

**Answer**: The features are “time, weather, number of people in the store”; the label is “will the customer buy a drink”.
:::

:::example[📝 Example 2: Classification or regression?]
**Task**: Are these two tasks classification or regression? ① Deciding whether this review is “positive” or “negative” ② Estimating how much a second-hand phone can sell for.

**Steps**:

1. Positive / negative is “pick one of several options” → classification.
2. Price is a number, and there are many possibilities → regression.
3. The test is this: is the label a class or a number?

**Answer**: ① classification, ② regression (predicting a value).
:::

:::quiz[🧠 Quiz 3-1]
**1. In a data table, what does “each row” usually mean?**
- [x] One record of data, that is, one example
- [ ] One kind of feature
- [ ] A model

> Explanation: A row of the table is one record of data; each column is one attribute of that example.

**2. In which column is the “label”?**
- [x] The column with the correct answer we want to predict
- [ ] Any column at all
- [ ] Only the first column

> Explanation: The label is the column with the correct answer; the other columns used as clues are called features.

**3. What kind of task is “estimating how many millimetres of rain will fall tomorrow”?**
- [x] Regression (predicting a value)
- [ ] Classification
- [ ] Writing poetry

> Explanation: The answer is the number of millimetres, so this is predicting a value, which is regression; the answer to classification is one of several classes.
:::

## 3-2 Where data comes from

Data for machine learning does not fall out of the sky by itself; it comes from many places:

| Source | Example | What to watch out for |
| --- | --- | --- |
| **Filled in by people** | Questionnaires, membership registration data, forms | People may fill it in wrongly, at random, or not at all |
| **System logs** | Website clicks, purchase records, driving logs | Only records what happened; what did not happen is not visible |
| **Sensors** | Weather stations, phone location, heart-rate watches | May break down or drift out of calibration |
| **Annotators** | A person labelling photo after photo: “this photo has three cats” | Annotators get tired, are subjective, and use inconsistent standards |
| **Public datasets** | Government open data, academic databases | The era, format and definitions may not match what you need |
| **Data produced by AI** | Using AI to generate fake photos to add to the training data | It may amplify the AI's own bias too |

Of these, “annotation” (putting labels on data) is often the most laborious step. Every one of ten thousand photos has to be looked at by someone, judged, and given the correct answer, which takes far longer than you would think. Many AI companies simply outsource annotation to specialised teams, and this has created a new kind of job.

Remember one more important idea: **training data and the real world are never exactly the same.** A tech company trains a model on last year's data, and this year's new tricks are something the model has never seen; a model trained on one city's traffic data is not necessarily accurate when moved to another city. The gap between training data and real data is a common reason AI is off the mark.

:::tip[💡 Tip]
When you see an AI feature, you can ask: “What data might it have been trained on?” Many limits and biases are hidden in where the data came from.
:::

:::warning[⚠️ Common mistakes]
“More data means more accuracy” is half right and half wrong. If the way the data was collected is itself biased (for example, only people who bought a certain brand are registered), then more data only makes the bias worse. Ask “how was this data collected?”, not just how much there is.
:::

:::example[📝 Example 1: First think about where the data comes from]
**Task**: A drinks shop wants to build a model predicting “which drink sells best when the weather is hot”. What data could it get its hands on? Name at least three kinds.

**Steps**:

1. Sales records: which drinks were sold each day, and how many cups → system logs.
2. Weather: temperature, chance of rain → weather station or online data.
3. Time: day of the week, whether it is a holiday → system logs.
4. A person putting together “sales of a given drink on a given day” from the records → annotation.

**Answer**: Sales records, weather data, date and holiday information, and a summary table put together by hand.
:::

:::example[📝 Example 2: Training data differs from reality]
**Task**: A company trains an AI customer-service agent on customer conversations from five years ago. Why might it perform worse than expected?

**Steps**:

1. The products, prices and campaign names from five years ago are all different from today's.
2. Customers also use new ways of asking and new words.
3. When it meets a question the model has never seen, it can only answer with outdated information, or even get it wrong.

**Answer**: Because the training data is five years old and does not cover today's situation; when the data is out of date, the answers lag behind or go wrong.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which of the following data sources is most likely to have the problem of “filled in wrongly”?**
- [x] Questionnaires and registration forms that users fill in themselves
- [ ] A weather station's rain sensor
- [ ] Click counts recorded automatically by a computer

> Explanation: Data filled in by people inevitably contains mistakes, nonsense or gaps; system logs and sensors are produced automatically by machines.

**2. Why does AI often do worse than expected in the real world?**
- [x] Because the data it was trained on may differ from the real situation
- [ ] Because computers do not like the real world
- [ ] Because users do not know how to use a mouse

> Explanation: Training data is only part of the real world; when it meets proportions, places or new situations it has not seen, the model may be off the mark.

**3. What does “annotation” mean?**
- [x] Putting the correct answer on each record of data
- [ ] Naming folders
- [ ] Putting data in the cloud

> Explanation: Annotation is the job of a person putting the correct answer on each record of data, and it usually takes a lot of time.
:::

## 3-3 What can go wrong with data

Data is rarely perfect to begin with. This section lists several kinds of bad data; the more of them you have seen, the better you will be able to judge AI's results.

| What bad data looks like | Example | Effect on the model |
| --- | --- | --- |
| **Missing** | Some people's age field is blank | The model judges these records inaccurately, or cannot use them at all |
| **Wrong** | The height field says 1700 cm | It learns a strange pattern, dragging down overall performance |
| **Inconsistent format** | The same shop appears as “Taipei store”, “Taipei branch” and “TPE” | The model treats one shop as three |
| **Mislabeled** | A photo that is clearly a dog is labelled cat | The model learns the wrong answer and drifts further off |
| **Biased** | Data only for one group of people, few for other groups | Judgements about other groups are inaccurate (Chapter 9 covers this in detail) |
| **Out of date** | Using prices from ten years ago as data | Predictions of today's prices will be off |
| **Duplicated** | The same photo is included 100 times | The model wrongly thinks this kind is especially common |

Data cleaning (dealing with wrong, missing and duplicated data) often takes up most of the time in a real project. There is a saying: “**garbage in, garbage out**” — whatever data you feed the AI, that is the kind of model it learns.

And data is not “obviously broken”. If a person 1.7 metres tall is written as 1700 cm, the computer will not stand up and say “that's wrong”; it will quietly include that number in its calculation and make the result baffling.

:::tip[💡 Tip]
When AI gives an absurd answer, don't rush to call it stupid. Look back and see whether the data has errors, gaps, duplicates, or several different ways of writing the same thing. Fixing the data is often more useful than changing the model.
:::

:::warning[⚠️ Common mistakes]
“Cleaning data” is not just deleting the data that looks bad. Delete too much and the data stops representing the real world (for example, keeping only the biggest spenders); what you should do is correct errors, fill gaps and unify formats.
:::

:::example[📝 Example 1: Find three data problems]
**Task**: A membership form contains: “Name: Wang Xiaoming”, “Age: -5”, “City: Taipei”, “City: T A I P E I”, “Phone: (blank)”. What problems does this data have?

**Steps**:

1. The age is negative → wrong.
2. The city appears in both Chinese and English → inconsistent format.
3. The phone is blank → missing.

**Answer**: The age is wrong, the city's spelling is inconsistent, and the phone is missing; all three kinds of problem will make the model's judgement inaccurate.
:::

:::example[📝 Example 2: The consequence of mislabeled data]
**Task**: In a photo dataset for telling cats from dogs, 100 dog photos have been mislabeled as cat. What will a model trained on this data be like?

**Steps**:

1. The model will learn “what a dog looks like” as cat too.
2. Next time it sees a real dog, it may answer “cat”.
3. Checking such a large pile of labels by hand is also very time-consuming.

**Answer**: The model will learn that dogs look like cats and answer “cat” when it sees a dog; so before training you should spot-check the labels and correct mistakes.
:::

:::quiz[🧠 Quiz 3-3]
**1. What does “garbage in, garbage out” mean?**
- [x] If the data has problems, the model learned from it will have problems too
- [ ] The computer automatically sorts rubbish data
- [ ] The computer needs to take out the rubbish often

> Explanation: The model learns from the data, so if the data fed in is low quality, the result produced is low quality too.

**2. Which kind of data problem is most likely to make a model learn the wrong answer?**
- [x] Mislabeled data (a cat photo labelled dog)
- [ ] File names not sorted by date
- [ ] The columns of the table have been reordered

> Explanation: The label is the correct answer; if the answer is labelled wrongly, the model learns the wrong thing as right.

**3. Why does data cleaning often take up most of the time?**
- [x] Real data often has gaps, errors, duplicates and inconsistent formats, and each has to be dealt with
- [ ] Because cleaning data means buying a new computer
- [ ] Because data cleaning is the only important step

> Explanation: Data collected in the real world is often not clean and comes in many formats that have to be checked one by one, so cleaning is often the most time-consuming work.
:::

## 3-4 From data to answer: the full flow

Putting the earlier sections together, a machine learning project goes roughly like this:

| Step | What to do | Term |
| --- | --- | --- |
| 1. Define the problem | What exactly are we predicting? (Will it rain? Will they buy?) | Task definition |
| 2. Prepare the data | Collect, organise and clean it; decide which columns are features | Data processing |
| 3. Train | Split the data into “for learning” and “for testing”, and train the model on the first part | Training |
| 4. Evaluate | Test it on data it did not learn from, and see how accurate it is | Evaluation |
| 5. Use | Put the model into the real situation and use new data to make judgements | Inference / deployment |
| 6. Monitor | Check the accuracy regularly, and retrain when the data goes out of date | Maintenance |

There is a very important detail here, which Chapter 6 will return to: **you cannot use all the data for training.** You have to hold back part of it as “exam questions” that it never sees, so you can tell whether it really learned or just memorised the questions. It is like a student taking an exam: if the exam questions are exactly the same as the practice questions, you cannot tell whether the student actually understands.

Also, this flow is not finished once you go through it. Real-world data keeps changing, and the model slowly “goes out of date”: users change their habits, the seasons change, new products appear. So step 6, “monitor and retrain”, is ongoing work.

:::tip[💡 Tip]
When introducing an AI project to someone, tell it in this order: first what is being predicted, then what data it uses, and only last what model it uses. Most people ask “what model does it use?” first, when in fact the first three things have a bigger effect on the result.
:::

:::warning[⚠️ Common mistakes]
Don't take “the model is very accurate on the test data” to mean “it will definitely be accurate once it goes live”. Test data is historical data too; new situations after it goes live may be completely different from the test.
:::

:::example[📝 Example 1: What is missing from this flow?]
**Task**: After getting a dataset, Xiaolin trains a model on all of it and then announces “we have 99% accuracy”. What is wrong?

**Steps**:

1. He used all the data for training, which is like using the practice questions as the exam questions.
2. The model may just have memorised the answers; that does not mean it learned.
3. You have to hold back part of the data from training for a fair evaluation.

**Answer**: No test data was held back, so the 99% accuracy may be because it memorised the answers, not because it really has the ability.
:::

:::example[📝 Example 2: Why does the model become less accurate after going live?]
**Task**: A model predicting crowds at a shopping centre is very accurate when it first goes live, but half a year later its error keeps growing. What is the most likely reason?

**Steps**:

1. In six months, new stores may have opened, a metro line may have changed, or shopping habits may have changed.
2. The data it was originally trained on can no longer represent the current situation.
3. This is the inaccuracy caused by “data going out of date”.

**Answer**: The situation changed and the training data went out of date, so the model needs retraining on new data — that is, “monitor and retrain”.
:::

:::quiz[🧠 Quiz 3-4]
**1. Why should part of the data be held back so the model never sees it during training?**
- [x] Only then can you fairly test whether it really learned
- [ ] Because there is too much data for the computer to hold
- [ ] Because training is faster that way

> Explanation: The held-back data is the “exam”, used to check whether the model really has the judging ability rather than having memorised the answers to the practice questions.

**2. Why does a model need regular monitoring after going live?**
- [x] The real world changes, and the model may become inaccurate as its data goes out of date
- [ ] Because the model gets lazy
- [ ] Because the computer needs to be restarted every day

> Explanation: When the situation changes, a model trained on old data may become inaccurate, so you need to keep checking accuracy and retrain.

**3. Which step in the whole flow most often decides whether the result is good or bad?**
- [x] The quality and representativeness of the data
- [ ] The size of the computer screen
- [ ] The formatting style of the code

> Explanation: Data is the source of learning; the quality and representativeness of the data often set the ceiling on how well the model can perform.
:::

:::try[🧪 Try it]
Find a public data table (for example, a statistics table on a government open data platform), circle which column is the label and which are features, then find three places that may have errors or gaps.
:::

:::challenge[🔥 Challenge]
Pick an everyday problem you want to solve with AI (for example, “predict whether it will rain tonight”) and write out all six steps: what is being predicted, what data to collect, which columns are features, which column is the label, how to hold back test data, and how you would know it had become inaccurate after going live.
:::

:::key[🔑 Key terms]
**Data table**: a table in which a row is one example and a column is one attribute. **Feature**: a column used as a clue for judging. **Label**: the column with the correct answer. **Classification**: the answer is one of several classes. **Regression**: the answer is an estimated number. **Annotation**: putting the correct answer on data. **Missing / wrong / biased**: three common types of bad data. **Garbage in, garbage out**: the quality of the data decides the quality of the model. **Test data**: the part of the data held back from training and used only for evaluation.
:::

:::exam[🏆 Chapter 3 exam]
**1. What does one row of a data table represent?**
- [x] One record of data (one example)
- [ ] One feature
- [ ] One model

> Explanation: A row of a table is one record of data; a column is one attribute of that example.

**2. Which of the following is a “feature”?**
- [x] The column used as a clue for judging
- [ ] The column with the correct answer
- [ ] The name of the data table

> Explanation: A feature is a clue used to guess the answer; the label is the correct answer.

**3. “Will this customer buy?” — what kind of task does this label belong to?**
- [x] Classification
- [ ] Regression
- [ ] Annotation

> Explanation: The answer is “will” or “won't”, one of several classes, so it is classification.

**4. “Estimating tomorrow's temperature” belongs to which kind of task?**
- [x] Regression (predicting a value)
- [ ] Classification
- [ ] Clustering

> Explanation: Temperature is a number, and predicting a value is regression.

**5. What kind of problem is most likely in data carefully put together by annotators?**
- [x] Inconsistent labelling standards or wrong labels
- [ ] The files are too big
- [ ] The computer is too slow

> Explanation: Human annotation gets tired and is subjective, and standards may not be consistent, so labels may be wrong.

**6. What is the result of “a gap between training data and reality”?**
- [x] It becomes inaccurate when it meets situations it has never seen after going live
- [ ] The model upgrades itself
- [ ] There is no effect at all

> Explanation: The model has only learned the examples in its training data; when reality varies a lot, it goes beyond the model's experience.

**7. Which of the following is “inconsistent format” data?**
- [x] The same shop written as “Taipei store”, “Taipei branch” and “TPE”
- [ ] Some fields are empty
- [ ] Someone's weight is written as a negative number

> Explanation: Several ways of writing the same thing is inconsistent format; blank is missing, and a negative number is wrong.

**8. Why can't you use all the data for training?**
- [x] You need to hold back some data as exam questions to evaluate the model fairly
- [ ] Because the data does not fit
- [ ] Because the model does not like too much data

> Explanation: Only data the model has never seen can test whether it really learned rather than memorised the answers.

**9. What is the most common reason a model gradually becomes less accurate after going live?**
- [x] The real situation changes and the training data goes out of date
- [ ] The computer has got old
- [ ] Users press the wrong key

> Explanation: The world changes, and the original data no longer represents the current situation, so the model needs retraining.

**10. What does “garbage in, garbage out” remind us of?**
- [x] The quality of the data directly decides the quality of the model
- [ ] The computer needs to be cleaned often
- [ ] Sorting rubbish is important

> Explanation: The model learns from the data, so the quality of the data directly decides the quality of the result, which is why cleaning data is crucial.
:::
