---
title: 'The Intuition Behind Neural Networks and Deep Learning'
order: 7
level: 1
minutes: 18
summary: 'Using the metaphors of "weighted voting" and "finding clues layer by layer", understand why neural networks are called neural networks, what deep learning is, and how they get from edges all the way to a cat''s face in a photo.'
---

:::note[📌 Chapter overview]
You may have heard the words “neural network” and “deep learning” and found them mysterious. This chapter will let you understand them without any formulas: a neural network is many “little weighted-voting units” stacked together, and deep learning is stacking many layers. You will see how it turns edges into shapes, shapes into eyes, and eyes into “this is a cat”.
:::

## 7-1 Why it is called a “neural” network

The name “neural network” comes from the brain. The human brain has many **nerve cells (neurons)** that connect to each other and pass signals along; a neuron receives many signals, adds them up, and if the total passes a certain level, passes a signal on.

AI's **neural networks** borrow this idea, but they are greatly simplified and very different from a real brain. You can think of it as a “**little weighted-voting unit**”:

1. It receives several numbers (for example “does it have pointed ears”, “is the face round”).
2. Each number is first multiplied by an “importance level” (this is called a **weight**, which is the knob from Chapter 6).
3. These are all added up.
4. If the total is high enough, it outputs “leans towards yes”, otherwise “leans towards no”.

An everyday example: imagine an enthusiastic auntie deciding “is this my nephew?”:

| Clue | Importance (weight) | This time |
| --- | --- | --- |
| Does he look like my sister | Very high | A little alike |
| Height | Medium | About right |
| Does he call me auntie | Very high | Yes |
| The colour of his clothes | Very low | Different |

She does not look at only one clue; she multiplies each clue by “how important I think this is” and adds them up to decide. A unit in a neural network does something similar: “each clue has its own weight, and together they decide whether to be triggered.”

Such a “weighted-voting” unit is called a **neuron**. One neuron is quite dumb and can judge only very limited things; but line many of them up together and they can make much more complex judgements — that is the next section.

:::tip[💡 Tip]
When you see “neural network”, don't think of a secret artificial brain. Just think “many little weighted-voting units stacked together” and you are fine.
:::

:::warning[⚠️ Common mistakes]
“Imitating the brain” does not mean “the same as the brain”. A neural network is only a mathematical model **inspired** by the brain; it has no emotions and no consciousness, and it does not work the way a real brain does.
:::

:::example[📝 Example 1: Is this a “weighted vote”?]
**Task**: A teacher decides whether an essay was copied: copying 50%, very similar wording 40%, correct citation format -30%, adding up to 60 points, and anything over 50 points needs a special check. Is this like a unit of a neural network?

**Steps**:

1. There are several clues (degree of copying, similar wording, citation format).
2. Each clue has a different importance (some even negative).
3. When the total passes the threshold, it outputs “yes”.

**Answer**: Very like it. A unit of a neural network multiplies several clues by their weights, adds them up, and then decides whether to output.
:::

:::example[📝 Example 2: Change a clue and it changes]
**Task**: If the auntie above raised the weight of “the colour of his clothes” to “highest”, how would her score change?

**Steps**:

1. A weight represents how important a clue is.
2. After raising it, someone with the same clothes colour gets a large bonus.
3. Different weight settings make the same record get different scores.

**Answer**: The judgement would lean more on clothes colour; that is what it means to say that changing the “weights (knobs)” changes the result.
:::

:::quiz[🧠 Quiz 7-1]
**1. What does one little unit of a neural network do?**
- [x] Multiplies several clues by weights, adds them up, and then decides whether to trigger
- [ ] Saves data to the hard drive
- [ ] Shows text on a screen

> Explanation: A neuron is a “weighted vote”: each clue is multiplied by its importance and added up, and if the total passes the threshold it outputs.

**2. What is a “weight” in a neural network?**
- [x] The importance of each clue, that is, an adjustable knob
- [ ] The size of the data file
- [ ] The thickness of the wires

> Explanation: A weight is an adjustable parameter in a neural network, and training is adjusting them.

**3. Which statement about the relationship between neural networks and the brain is correct?**
- [x] They are only simplified models inspired by the brain and do not work like a human brain
- [ ] A neural network is a copied human brain
- [ ] A neural network is just another name for the brain

> Explanation: The idea of a neural network comes from imitating neurons, but it is greatly simplified and has no consciousness or emotions.
:::

## 7-2 Weighted voting, layer by layer

If one neuron can only look at a few clues, how do you make complex judgements? The answer is simple: **string many neurons together, one layer after another.**

Imagine you are working out whether there is a cat in a photo:

| Layer | What it looks at | In plain words |
| --- | --- | --- |
| First layer | Light-dark changes between pixels | Finds edges, straight lines, arcs |
| Middle layers | Combinations of edges | Finds circles, sharp corners, triangles |
| Another layer | Combinations of shapes | Finds two ears, eyes, a nose |
| Output layer | The overall judgement | How high the “looks like a cat” score is |

The neurons in each layer look at the output of the layer before, each does its own “weighted vote”, and passes the result to the next layer. The further back the layer, the more composite the things it looks at.

This has a very interesting result: **nobody has to tell the model “cats have pointed ears”; the model learns from the data how to combine them.** You only give it a large number of cat photos and the answers, and it adjusts the whole “edges → shapes → parts → whole” ability by itself.

Stacking layer upon layer also lets the same idea be expressed in several ways:

| This is the same as saying | It means |
| --- | --- |
| “Many layers” | The neural network has many layers |
| “Deep learning” | Learning with very deep layers |
| “A deep model” | There are many layers inside |

But more layers come at a cost: more calculation, more data needed, and it becomes harder to explain why it made a particular judgement (this is often called a black box).

:::tip[💡 Tip]
When you see “deep learning”, think “a neural network with many layers”. More depth is not necessarily more intelligence; data and the way it is trained matter too.
:::

:::warning[⚠️ Common mistakes]
“More layers is always better” is a misunderstanding. A model that is too deep, if there is not enough data, overfits more easily and uses more electricity; the design of the model has to be just right.
:::

:::example[📝 Example 1: Building up layer by layer]
**Task**: If the first layer has already found “edges”, what might the second layer find? What might the third layer find?

**Steps**:

1. First layer: light-dark boundaries → edges.
2. Second layer: putting edges together → shapes (circles, straight lines, sharp corners).
3. Third layer: putting shapes together → parts (eyes, ears, wheels).
4. Final layer: putting the parts together → “this is a cat”.

**Answer**: The second layer finds shapes, the third layer finds parts, and at the end it combines them to judge what the whole thing is.
:::

:::example[📝 Example 2: Where is the “deep” in this?]
**Task**: Someone says “this model has 100 layers”. How does this relate to “deep learning”?

**Steps**:

1. A neural network is layer upon layer; many layers is “deep”.
2. “Deep learning” is learning with neural networks that have many layers.
3. 100 layers means this model counts as “very deep”.

**Answer**: 100 layers means this neural network has many layers, and this approach is called deep learning.
:::

:::quiz[🧠 Quiz 7-2]
**1. When a neural network strings many neurons together, layer after layer, what is the biggest benefit?**
- [x] Later layers can combine the clues from earlier layers into more complex judgements
- [ ] It makes the model file smaller
- [ ] It makes the model easier for people to understand

> Explanation: Combining clues layer by layer, from edges to shapes to parts, is what makes it possible to recognise complex things.

**2. What does the “deep” in “deep learning” mean?**
- [x] The neural network has many layers
- [ ] The model is very expensive
- [ ] The folders are deeply nested

> Explanation: Deep learning is a neural network with many layers; “deep” here refers to the number of layers.

**3. Which statement about the number of layers is correct?**
- [x] More layers is not necessarily better; with too little data it overfits more easily
- [ ] The more layers, the more accurate, always
- [ ] The number of layers has nothing to do with the result

> Explanation: More layers increase capacity but also need more data; too many make overfitting easy, so you should not chase depth for its own sake.
:::

## 7-3 Why deep learning suddenly got strong

Neural networks are not a new idea; they existed in the 1950s. Why did they only take off after the 2010s? Three conditions arrived at about the same time:

| Condition | In plain words | The problem in the past |
| --- | --- | --- |
| **More data** | The internet and phones produce huge amounts of photos and text | Before, there were only tens of thousands of records — not enough to learn from |
| **Stronger computing power** | Graphics cards can do a large amount of calculation at once | Before, one training run took weeks |
| **Better methods** | Ways of adjusting weights became more stable and more effective | With many layers, training easily failed |

The relationship between these three can be explained by learning a language:

- Data = how many sentences you have heard.
- Computing power = how long you can practise each day.
- Methods = whether your way of practising is right.

When all three improve together, the result is impressive. Today's most common “AI can suddenly recognise faces, do speech recognition, translate and chat” is mostly the same approach behind it: lots of data + strong computing power + very deep neural networks.

Take “recognising whether a photo contains a zebra” as an example:

1. Give the model tens of thousands of photos labelled “zebra / not zebra”.
2. The model works out for itself: black-and-white stripes, four legs, the shape of a horse … these features.
3. After many corrections, it judges new photos more and more accurately.

And the amazing thing is that nobody told the model “look at the stripes”. It just adjusted tens of millions of knobs and found that “stripes are important”.

:::tip[💡 Tip]
Next time you hear that some AI is strong, you can ask: “How much data did it use? How much computing power? What method did it use?” These three usually explain why it is strong better than “what is it called”.
:::

:::warning[⚠️ Common mistakes]
“Good at recognising photos” does not mean “it understands photos”. A model being able to judge that this image “looks like a zebra” does not mean it knows that a zebra is an animal, lives in Africa and can run. It just calculates with numbers.
:::

:::example[📝 Example 1: What if one of the three conditions is missing?]
**Task**: If only the methods improved, but there was very little data, could deep learning still be that strong?

**Steps**:

1. With little data, the model has seen few situations.
2. It easily treats a few accidental examples as a pattern (overfitting).
3. So however good the method is, without enough data it is hard to succeed.

**Answer**: Not easily. Data, computing power and methods all have to be in place together for deep learning to show its power.
:::

:::example[📝 Example 2: Does the model really “understand”?]
**Task**: A model sees a photo of black-and-white stripes and answers “looks like a zebra”. Does it know what a “zebra” is?

**Steps**:

1. The model's answer comes from the photos it has seen and the numbers it has learned.
2. It has no general knowledge about zebras (that they run, live in Africa, eat grass).
3. So it has only recognised “looks like a picture it has learned”, not really understood.

**Answer**: It does not understand. It is only comparing and judging numbers, which does not mean it knows what a zebra is.
:::

:::quiz[🧠 Quiz 7-3]
**1. What were the three main conditions that made deep learning strong in the 2010s?**
- [x] More data, stronger computing power, better methods
- [ ] Bigger screens, nicer keyboards, lighter mice
- [ ] More users, faster websites, more adverts

> Explanation: A large amount of data, strong computing power and better training methods all arriving together is what let deep learning really show its power.

**2. What did the model rely on to learn to tell zebras apart?**
- [x] Learning features that help the judgement from a large number of labelled photos
- [ ] Someone writing a “look at the stripes” rule in the program
- [ ] The model knowing by nature what a zebra looks like

> Explanation: The model was not taught by rules; it adjusted weights from the examples itself and found which features were useful.

**3. Does a model “being able to recognise zebras” mean it understands zebras?**
- [x] No — it has only recognised how much the image resembles the zebras it has learned
- [ ] Yes — it knows that zebras can run
- [ ] Yes — it means it has been to Africa

> Explanation: The model's “recognition” is a statistical similarity judgement; it has no knowledge or understanding of zebras.
:::

## 7-4 Besides pictures, where else deep learning is used

The earliest and most striking success of deep learning was “understanding pictures”, but it is used in many other places too:

| Application | Input | Output | Everyday example |
| --- | --- | --- | --- |
| Image recognition | Photo | What this is | Automatic photo album sorting, licence plate recognition |
| Speech recognition | Sound | Text | Voice assistants, voice input |
| Speech synthesis | Text | Sound | Read-aloud features, AI voice-overs |
| Machine translation | A sentence | Another language | Web page translation |
| Text classification | An article | A class | Judging whether a review is good or bad |
| Text generation | An opening or a question | A whole paragraph | Chatbots |
| Recommendation systems | Your behaviour | Content you might like | Video and shopping recommendations |
| Self-driving | Camera images | How to steer | Driver assistance systems |

You will notice something: **the input and output can be all kinds of things** — pictures, sound, text, numbers. Deep learning is used so widely because as long as you can turn the data into numbers, you can feed it to a neural network.

But it has some common limits too:

- **It needs a lot of data**: with little data it does not work well.
- **It doesn't explain why**: it is hard to say why it made this judgement.
- **It consumes computing power**: training is expensive and uses a lot of electricity.
- **It often slips up on “uncommon situations”**: for example rare diseases or rare accents.
- **It is easily fooled by “deliberate noise”**: adding tiny changes that the human eye cannot see to a photo can make it recognise the wrong thing.

These limits are the starting point for the next chapter (generative AI) and Chapter 9 (bias and safety).

:::tip[💡 Tip]
As long as you can turn something “into numbers” — photos into numbers, sound into numbers, text into numbers — there is a chance a neural network can handle it. This is why deep learning spans so many fields.
:::

:::warning[⚠️ Common mistakes]
Don't take AI's “recognising” for “understanding”. A model recognising a cat in a photo taken near your home does not mean it understands cats; if the lighting, angle or device changes, it may recognise the wrong thing too.
:::

:::example[📝 Example 1: Are these all deep learning applications?]
**Task**: Which of these are deep learning applications? ① Voice input to text ② Automatic web page translation ③ A calculator working out a multiplication.

**Steps**:

1. Voice input: turning sound into text takes a large amount of speech data to learn → yes.
2. Translation: mapping sentences into another language needs a large amount of parallel text → yes.
3. Calculator multiplication: works by a fixed formula → no.

**Answer**: ① and ② are deep learning applications; ③ is a traditional program.
:::

:::example[📝 Example 2: Why can the model be fooled?]
**Task**: Someone adds noise to a photo of a panda that the human eye can hardly see, and the model says it is a gibbon. Why?

**Steps**:

1. The model does not look with eyes; what it sees is a pile of numbers.
2. Although the added noise is not obvious to the human eye, it may happen to change the scores inside the model by a lot.
3. What the model learned is “the numerical pattern that looks like a panda”, not a real understanding of pandas.

**Answer**: The model judges by numbers and does not understand the content the way a person does; carefully designed noise can make it judge wrongly.
:::

:::quiz[🧠 Quiz 7-4]
**1. Why can deep learning be used in so many different fields?**
- [x] As long as the data can be turned into numbers, it can be fed to a neural network
- [ ] Because it understands everything
- [ ] Because it does not need data

> Explanation: Pictures, sound and text can all be turned into numbers, so deep learning can be applied across fields.

**2. Which of the following is NOT a deep learning application?**
- [x] A calculator working out 25 × 4
- [ ] Voice input turned into text
- [ ] Automatic web page translation

> Explanation: A calculator works by a fixed formula and does not need to learn from data, so it is a traditional program.

**3. What is a common limit of deep learning?**
- [x] It often slips up on rare situations it never saw in training
- [ ] It never makes mistakes
- [ ] It does not need any data

> Explanation: The model relies on the examples it has seen; for rare situations it has no experience, so it may judge wrongly.
:::

:::try[🧪 Try it]
Find a photo on your phone that you have taken, and write down, if a neural network were to decide “indoors or outdoors”, which edges, colours and lighting it might look at first; then think about which clues it might combine at the end to reach an answer.
:::

:::challenge[🔥 Challenge]
Turn the task “recognising handwritten digits from 0 to 9” into the layers of a neural network: what does the first layer see, what do the middle layers see, what should the last layer output? Draw it as a simple flowchart.
:::

:::key[🔑 Key terms]
**Neural network**: a model made of many “little weighted-voting units” stacked together. **Neuron**: a unit that receives several inputs, multiplies them by weights, adds them up and decides whether to output. **Weight**: the importance of each clue, an adjustable parameter. **Layer**: a row of units in a neural network. **Deep learning**: machine learning that uses neural networks with many layers. **Feature learning**: the model finding useful clues in the data by itself. **Black box**: a model whose judgement is hard to explain.
:::

:::exam[🏆 Chapter 7 exam]
**1. Where does the name “neural network” come from?**
- [x] It is inspired by neurons in the brain
- [ ] The inventor kept a neural cat
- [ ] Its casing looks like a nerve

> Explanation: The design of neural networks is inspired by how nerve cells pass signals, but the actual model is greatly simplified.

**2. What does one little unit of a neural network do?**
- [x] Multiplies several clues by weights, adds them up, and outputs according to a threshold
- [ ] Stores pictures
- [ ] Connects network cables

> Explanation: This is the “weighted vote”: different clues have different importance, and together they decide the output.

**3. What is a “weight”?**
- [x] The importance of each clue, an adjustable parameter
- [ ] The weight of a photo
- [ ] The weight of the computer

> Explanation: A weight is a knob in the model; training adjusts them to make the result more and more accurate.

**4. In image recognition, what might the first layer of the neural network see first?**
- [x] Edges and light-dark changes
- [ ] “This is a cat”
- [ ] “This cat wants to eat”

> Explanation: The earlier layers look at simple clues (edges), and later layers gradually combine them into shapes and parts before making the overall judgement at the end.

**5. What does the “deep” in “deep learning” mean?**
- [x] The network has many layers
- [ ] The folders are very deeply nested
- [ ] The code is very long

> Explanation: Deep learning is a neural network with many layers; “deep” refers to the number of layers.

**6. Which of the following are conditions for the rapid development of deep learning?**
- [x] More data, stronger computing power, better methods
- [ ] Smaller computers, thinner keyboards
- [ ] Bigger screens

> Explanation: Only when all three conditions are in place together does deep learning become truly practical.

**7. What does a model “recognising a zebra” mean?**
- [x] It judges that the photo's numbers look like what it has learned
- [ ] It knows zebras live in Africa
- [ ] It can feed grass to a zebra

> Explanation: The model makes a similarity judgement, not a real understanding; it has no general knowledge about zebras.

**8. Why is a model not good at “very rare situations”?**
- [x] Because the training data rarely contains such examples
- [ ] Because it dislikes rare things
- [ ] Because rare things cannot be saved

> Explanation: The model learns from examples; there is little data on rare situations, so it has little experience of them.

**9. Why does “a model can look at pictures” not mean it understands the content?**
- [x] It just calculates numbers; it has no consciousness or understanding
- [ ] Because it has no screen
- [ ] Because it cannot speak

> Explanation: The model only does numerical calculation and judgement; being able to recognise does not mean understanding.

**10. What does “black box” mean in AI?**
- [x] It is hard to explain why a model made a certain judgement
- [ ] A computer kept in a black box
- [ ] A computer that runs without electricity

> Explanation: A model has many knobs and layers, and it is hard to explain clearly why it judged a certain way, so it is often described as a black box.
:::
