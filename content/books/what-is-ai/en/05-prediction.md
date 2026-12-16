---
title: 'Prediction: Finding Patterns in Numbers'
order: 5
level: 1
minutes: 18
summary: 'Starting from "how many degrees will it be tomorrow", see how prediction AI finds trends in numbers: understand prediction through the intuition of a trend line, tell correlation from cause and effect, and know when predictions go wrong.'
---

:::note[📌 Chapter overview]
The classification in the last chapter had a class as its answer; the **prediction (regression)** in this chapter has a number as its answer. You will learn what a trend is, how to understand a trend line in plain words, why “two things often appear together” does not mean “one causes the other”, and the three situations in which prediction most often fails.
:::

## 5-1 What is prediction

**Prediction means: give the computer a record of data and have it estimate a number.**

| Prediction question | The number to estimate | Data it might use |
| --- | --- | --- |
| Tomorrow's temperature | Degrees Celsius | The past few days' temperature, humidity, wind direction |
| The price of this house | How much money | Floor area, location, age of the building |
| How long until this bus arrives | Minutes | Route, time of day, traffic |
| How many cups of coffee will sell next month | Cups | Past sales, weather, holidays |
| How long this person will take to finish a book | Hours | Pages, word count, past records |

Its difference from classification is just one thing: **is the answer a class or a number?**

- Classification: “Will it rain tomorrow?” → yes / no.
- Prediction: “How much rain will fall tomorrow?” → 12 mm.

Prediction has a very wide range of uses: your electricity bill, the weather forecast, the arrival time a navigation app estimates, how long a video site thinks you will watch — behind all of these are models that “estimate a number”.

How does a computer “estimate” a number? The simplest idea: **work out how the numbers changed in the past, then carry that change forward.** That “how it changes” is called a trend.

:::tip[💡 Tip]
When you can't tell classification from regression, see whether the answer can be given as “yes / no”. If it can, it is classification; if the answer must take the form “how much?”, it is predicting a value.
:::

:::warning[⚠️ Common mistakes]
“Prediction” is not “fortune-telling”. A prediction estimates the most likely number from past data and usually comes with a range, such as “tomorrow 22 to 25 degrees”; it is not an absolutely accurate answer.
:::

:::example[📝 Example 1: Classification or prediction?]
**Task**: Are these three questions classification or prediction (regression)? ① Will there be a typhoon day tomorrow ② How much rain will fall tomorrow ③ Is this text positive or negative.

**Steps**:

1. ① The answer is only “yes / no” → classification.
2. ② The answer is a number (millimetres) → prediction.
3. ③ The answer is a class → classification.

**Answer**: ① classification, ② prediction, ③ classification.
:::

:::example[📝 Example 2: From classification to prediction]
**Task**: A coffee shop wants to predict “how many cups of hot coffee will sell if it rains tomorrow”. If all they have is “how many cups sold yesterday”, is that enough?

**Steps**:

1. Relying only on yesterday's sales, it will guess wrongly as soon as the weather changes.
2. You can add the weather (rain, temperature), the day of the week, and whether it is a holiday.
3. The better the data reflects the factors that affect sales, the more likely the prediction is to be accurate.

**Answer**: Not enough. Besides yesterday's sales, add factors that may affect buying, such as the weather and holidays.
:::

:::quiz[🧠 Quiz 5-1]
**1. What is the difference between prediction (regression) and classification?**
- [x] The answer to prediction is a number; the answer to classification is a class
- [ ] Prediction needs no data
- [ ] Classification uses a computer; prediction does not

> Explanation: Both work out an answer from data; the difference is the type of answer: a number versus a class.

**2. Which of the following is prediction (regression)?**
- [x] Using the past few days' sales to estimate how many cups will sell tomorrow
- [ ] Deciding whether this email is spam
- [ ] Recognising who is in the photo

> Explanation: Estimating “how many cups” is a number, so it is prediction; the other two have a class as the answer, so they are classification.

**3. A prediction gives “tomorrow 22 to 25 degrees”. What does this mean?**
- [x] It is estimating a range, not an absolutely accurate number
- [ ] Tomorrow will definitely be 22 degrees
- [ ] Prediction is useless

> Explanation: A prediction estimates the most likely value and range from past data; it is not a guarantee.
:::

## 5-2 The intuition of a trend line

Imagine you are the manager of a school swimming pool. You have recorded the water temperature at 3 p.m. for the past five days:

| Day | Water temperature (°C) |
| --- | --- |
| Day 1 | 22 |
| Day 2 | 23 |
| Day 3 | 24 |
| Day 4 | 25.5 |
| Day 5 | 26 |

Plot these five numbers as points and draw a straight line through them, and you will see: **it rises by about 1 degree a day.** So you can guess: day 6 will be about 27 degrees.

This “straight line through the points” is the **trend line**. When AI makes a prediction, it is often doing something similar: finding a line that best describes how the data changes, then carrying it forward.

A trend line carries two pieces of information:

| Name | In plain words | The pool example |
| --- | --- | --- |
| **Starting point** | Roughly where it begins | Day 1, about 22 degrees |
| **Slope** | How much it changes per day (or per unit) | About 1 degree higher each day |

A large slope means fast change; a small slope means slow change; a slope of zero means it stays the same; a negative slope means it keeps falling (for example, sales slowly dropping in summer).

Real-world data is rarely as tidy as the pool temperature; it usually jumps up and down. So a trend line does not pass through every point; it **gets as close as possible to all the points** — some points fall above the line and some below, and that is normal. This line is the “pattern the model learned”.

A trend line does not have to be straight. The model can also draw a curved line (for example, “rising fast at first, then slowly flattening out”). But don't forget: the more complicated the line, the closer it can fit the past data, but also the more likely it is to treat “noise” as a pattern (Chapter 6 will discuss overfitting specifically).

:::tip[💡 Tip]
When you see a prediction, ask first: “Which period and which data is it finding the trend from?” For example, using “summer holiday sales” to predict “winter sales” gives a completely different trend.
:::

:::warning[⚠️ Common mistakes]
Don't think that because two numbers are both going up, they influence each other. This year's temperature and this year's ice cream sales both rise, but that does not mean “temperature makes ice cream sell better” is necessarily true — another explanation may be right too (for example, summer has arrived and both go up).
:::

:::example[📝 Example 1: Find the slope]
**Task**: A shop's business over five days: 10, 12, 14, 16, 18 customers. What is the slope of the trend line roughly? How many customers will there be roughly on day 7?

**Steps**:

1. The increase each day: 10→12→14→16→18, 2 more each day.
2. The slope is about “+2 per day”.
3. Day 6 is about 20, day 7 is about 22.

**Answer**: The slope is about +2 per day; day 7 will have about 22 customers.
:::

:::example[📝 Example 2: A trend is not always straight]
**Task**: In the first eight days after a new game is released, downloads shoot up and then slowly fall. Should the trend line be straight or curved?

**Steps**:

1. In the first few days it rises very fast (the line is steep).
2. In the later days it almost flattens out.
3. A straight line cannot describe both situations at once, so a curved line is more suitable.

**Answer**: Use a curved trend line; “fast at first, then slowing” is a common growth pattern.
:::

:::quiz[🧠 Quiz 5-2]
**1. What does the “slope” of a trend line represent?**
- [x] “How much it changes” per unit of time
- [ ] How many records there are
- [ ] The file size of the data

> Explanation: The slope describes the speed of change: positive rises, negative falls, zero stays the same.

**2. Five days of sales: 10, 12, 14, 16, 18. Roughly how many more customers each day?**
- [x] 2
- [ ] 5
- [ ] 18

> Explanation: Each number is 2 more than the one before, so the slope of the trend line is about +2 per day.

**3. Does a trend line always pass through every data point?**
- [x] Not necessarily; it just gets as close as possible to all the points
- [ ] Always, otherwise it is wrong
- [ ] The trend line has nothing to do with the data points

> Explanation: Real data jumps up and down; a trend line captures the overall direction and need not pass through every point.
:::

## 5-3 Correlation is not causation

Prediction models are very good at finding “two things that often appear together”. But be careful: **two things happening at the same time (correlation) does not mean one caused the other (causation).**

Here are some classic examples:

| Observed correlation | Common wrong conclusion | A more reasonable explanation |
| --- | --- | --- |
| When ice cream sales are high, drownings are high too | Eating ice cream makes people drown | Both are in fact caused by “summer being hot” |
| Cities with more tutoring centres have more car accidents | Tutoring centres cause car accidents | Both are related to “a large population” |
| The more fire engines arrive at a fire, the greater the damage usually is | Fire engines cause the damage | The bigger the fire, the more engines arrive and the greater the damage |

There is a concept called the “third factor”: two things look correlated perhaps only because some unnoticed third thing affects both at once. In the example above, “hot weather” is the third factor.

What does this mean in practice for using AI?

- If a model only learns “there is a connection” and then advises people “eat more ice cream to prevent drowning”, that would be a joke.
- Many business decisions and medical recommendations need “causation”, but AI can usually only tell you “correlation”.

So when you see an AI prediction, ask one more question: “**Did this number change really because of this cause, or did they just happen to change together?**”

:::tip[💡 Tip]
To judge whether it is causation, you can ask: “If I deliberately change A, will B really change as well?” If you can't do that or can't think of a reason, it is very likely correlation, not causation.
:::

:::warning[⚠️ Common mistakes]
“Big data” does not automatically solve the causation problem. However much data there is, “changing together” alone cannot prove “who caused whom”; proving causation takes an experiment or more rigorous research.
:::

:::example[📝 Example 1: Find the third factor]
**Task**: On some island it was found that “the more often it floods, the more umbrellas the convenience store sells”. Which third factor are both numbers related to?

**Steps**:

1. More flooding → more rain.
2. More umbrellas sold → also because of more rain.
3. Both are driven by the third factor “number of rainy days”.

**Answer**: The third factor is “rain”. When it rains a lot, both flooding and umbrella sales go up; flooding does not directly make umbrellas sell better.
:::

:::example[📝 Example 2: Is this advice reasonable?]
**Task**: Someone observes that “students who use a certain app have higher average scores” and advises all students to use it. What is wrong with this reasoning?

**Steps**:

1. It may be that students who already had better grades are the ones who want to use the app.
2. It may also be that students using the app come from schools with more resources.
3. “Higher scores” and “using the app” are correlated, which does not mean the app made scores higher.

**Answer**: There is a problem. Correlation is not causation; there may be a third factor (the students' own foundation, the school's resources) that causes both to appear together.
:::

:::quiz[🧠 Quiz 5-3]
**1. What does “correlation is not causation” mean?**
- [x] Two things appearing together does not mean one caused the other
- [ ] If there is correlation, there is definitely no causation
- [ ] The two have no relationship at all

> Explanation: Correlation only says “they often appear together”; behind it there may be a third factor, or it may be coincidence, and it cannot automatically be turned into causation.

**2. What is the most reasonable explanation for “when ice cream sales are high, drownings are high”?**
- [x] “Hot weather” makes both go up at the same time
- [ ] Eating ice cream makes it easy to drown
- [ ] People who drown buy a lot of ice cream

> Explanation: The third factor, hot weather, raises both ice cream sales and the chance of swimming (and so drowning).

**3. To prove “A caused B”, which of the following is the most reliable?**
- [x] Do an experiment: deliberately change A and see whether B changes with it
- [ ] Find two numbers that both keep going up
- [ ] Ask AI for its opinion

> Explanation: “Changing together” (correlation) alone cannot prove causation; the most reliable way is an actual experiment that controls other factors and sees whether B changes.
:::

## 5-4 When prediction fails

Prediction models rarely make mistakes within the range they were trained on; they are most likely to fail in the following three situations.

**1. Beyond the range they learned (extrapolation)**

A model has only learned “past” data. If you ask it to predict “a situation it has never seen”, it will very likely be guessing in the dark. For example, predicting future house prices from the past two years: as soon as housing policy changes a lot, it goes off the mark. It is like having learned addition between 1 and 100, then being asked to work out 100000 plus 99999 — you might not know.

**2. Reality suddenly changes**

A pandemic, a war, new technology, inflation … can all make past trends stop working overnight. Sales that were “growing steadily every year” may suddenly drop by half.

**3. The data is too limited or too biased**

If the training data comes only from one city, one season or one group of people, the trend it learns only applies to those people.

| Cause of failure | Example | How to prevent it |
| --- | --- | --- |
| Extrapolation | Using data from people aged 20 to 30 to predict the needs of 80-year-olds | Admit the range of the prediction and state who it applies to |
| Reality changes | Sales trends during a pandemic | Retrain regularly with new data |
| Data bias | Using data from only one school | Collect more varied data from more sources |
| Noise mixed in | The model treats an occasional fluctuation as a trend | Use more data and don't use an overly complicated model |

One more thing to remember: **a prediction should state its “range” and “uncertainty”.** Saying “tomorrow about 22 to 25 degrees” is much more honest than saying only “tomorrow 23.4 degrees”. A good prediction does not claim to be definitely right; it lets people know how trustworthy it is.

:::tip[💡 Tip]
Whenever you see a predicted number, you can ask: “What period, and whose data, was this calculated from?” This helps you quickly judge whether it fits your situation now.
:::

:::warning[⚠️ Common mistakes]
“Accurate” does not mean “useful”: a model may accurately predict rain, but what you really want to know is “should I take an umbrella” — the latter needs judgement, not just a number.
:::

:::example[📝 Example 1: The danger of extrapolation]
**Task**: A tutoring centre uses data on “the number of junior high students over the past three years” to predict “the number of primary school students over the next five years”. Is this reasonable?

**Steps**:

1. Data on junior high students does not correspond directly to the number of primary school students (students move on to the next school, families move house).
2. Extending three years of data five years forward goes beyond the range it learned.
3. It does not take changes such as a falling birth rate into account, so the prediction will be off.

**Answer**: Not very reasonable. This is extrapolation plus insufficient data; it should use data on primary school students and consider changes in the birth rate.
:::

:::example[📝 Example 2: Reality changes make the model fail]
**Task**: A restaurant's AI uses the past year's data to predict daily customer numbers, and suddenly there is a typhoon that closes schools and workplaces for three days. The model still predicts 200 people a day. Why is it wrong?

**Steps**:

1. Closing schools and workplaces is a situation that has never appeared before.
2. The model has no information about “typhoon”, so it can only guess by the old pattern.
3. In a situation like this, human intervention is needed, or retraining on new data.

**Answer**: Because reality suddenly changed and the model never learned this situation, it can only guess by the old pattern, and the result is badly off.
:::

:::quiz[🧠 Quiz 5-4]
**1. What is “extrapolation”?**
- [x] Using the range it learned to estimate situations outside that range
- [ ] Saving data to an external drive
- [ ] Making a copy of the model

> Explanation: Extrapolation means using a pattern from a known range to guess outside the range, and it is particularly risky.

**2. What is the most common reason a model suddenly becomes very inaccurate after going live?**
- [x] The real environment has changed and is different from when it was trained
- [ ] The computer screen got dimmer
- [ ] The model does not want to work

> Explanation: Changes such as pandemics, policy or the economy make the old trend stop working, so retraining is needed.

**3. How should a good prediction be presented?**
- [x] State the range and the uncertainty, so people know how trustworthy it is
- [ ] Give only one number and guarantee it is right
- [ ] No need to state where the data came from

> Explanation: A prediction cannot be 100% accurate; stating the range and how confident you are is the responsible approach.
:::

:::try[🧪 Try it]
Find a weather forecast and look at how it is presented: does it give only one temperature, or a high, a low and a chance of rain? Think about why weather forecasts are presented this way.
:::

:::challenge[🔥 Challenge]
Pick a number from your class or your home (for example how many people take the bus each day, or how much water you drink each day), record it for a week, draw a trend line, and guess next week's number. Then write down under what circumstances your prediction would be wrong.
:::

:::key[🔑 Key terms]
**Prediction (regression)**: estimating a number from data. **Trend**: the direction in which a number changes over time or with conditions. **Trend line**: the line that best describes how the data changes. **Slope**: how much it changes per unit. **Correlation**: two things often appearing together. **Causation**: one thing really causing another. **Third factor**: another cause that affects two things at once. **Extrapolation**: using a pattern from within a range to estimate situations outside it. **Uncertainty**: how reliable a prediction is.
:::

:::exam[🏆 Chapter 5 exam]
**1. What type of answer does prediction (regression) give?**
- [x] A number
- [ ] A class
- [ ] A picture

> Explanation: The output of regression is a quantity, such as a temperature, a price or a number of people.

**2. “Will it rain tomorrow” belongs to which kind?**
- [x] Classification
- [ ] Prediction (regression)
- [ ] Generation

> Explanation: The answer is only “yes / no”, which is a class, so it is classification.

**3. What does the slope of a trend line represent?**
- [x] How much it changes per unit
- [ ] The number of records in the data
- [ ] The month of the data

> Explanation: The slope describes the speed of change: rising, falling or staying the same.

**4. Data: 10, 12, 14, 16. How much does the trend line increase each day?**
- [x] 2
- [ ] 4
- [ ] 16

> Explanation: Each number is 2 more than the one before, so the slope is about +2 per day.

**5. What is the main meaning of “correlation is not causation”?**
- [x] Appearing together does not mean one caused the other
- [ ] Correlated data is all wrong
- [ ] Probability equals causation

> Explanation: Correlation is only “appearing at the same time”; there may be a third factor behind it, so you cannot call it causation directly.

**6. In the classic example of ice cream sales and drownings, what is the third factor?**
- [x] Hot weather
- [ ] The flavour of the ice cream
- [ ] The depth of the swimming pool

> Explanation: Hot weather raises both the chance of eating ice cream and of swimming (and so drowning).

**7. What is the biggest risk of “extrapolation”?**
- [x] Using a pattern from within the range to guess outside it easily goes off the mark
- [ ] It can break the hard drive
- [ ] The calculation gets faster

> Explanation: The model has never learned situations outside the range, so it can only guess hard, and it often strays from reality.

**8. Why does a model often guess wrongly after a pandemic?**
- [x] The real environment changed and the old trend no longer applies
- [ ] Because the pandemic made computers slow
- [ ] Because the folder was renamed

> Explanation: A change in the environment makes the old pattern stop working, which is why a model needs regular retraining.

**9. How should a good prediction be presented?**
- [x] Give a range and the uncertainty
- [ ] Give only one number and guarantee it is right
- [ ] Hide the source of the data

> Explanation: A prediction cannot be 100% accurate; stating the range and how reliable it is is the responsible approach.

**10. In which situation is it least wise to trust the model's prediction?**
- [x] A major change occurs that the model has never seen in training
- [ ] The data is the same as when the model was trained
- [ ] The prediction range is within the range it learned

> Explanation: Beyond the range it learned, or when a major change occurs, the model can only guess, so be especially careful.
:::
