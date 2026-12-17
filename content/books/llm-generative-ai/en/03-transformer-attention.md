---
title: 'Transformers and Attention: How a Model Reads Context'
order: 3
level: 2
minutes: 24
summary: 'Why is a model that only "looks at the last few words" not good enough? This chapter explains Transformers and self-attention in plain language: what Query, Key and Value compare, how multi-head attention and positional information work together, and finally how the model turns scores into one word after another.'
---

:::note[📌 Chapter overview]
The previous chapter said that the model uses "attention" to give the same word different vectors in different sentences. This chapter takes that apart: first we look at why the old-style sequence model (RNN) was not good enough, then we introduce the heart of the **Transformer** — a plain-language version of **self-attention**: each word sends out a "Query", compares it with the "Key" of every word, and then takes a "Value" according to the weight. Finally we look at multi-head attention, positional information, and how the model draws the next token from the scores.
:::

## 3-1 Why do we need attention?

### The old way: reading one word after another

Before the Transformer appeared, the common approach was an **RNN (recurrent neural network)** or an LSTM:

```text
我 → 昨天 → 在 → 圖書館 → 借了 → 一本 → 書
```

The model reads only one word at a time and passes its current "memory" to the next step. The problems are:

| Problem | Description |
| --- | --- |
| Slow sequential processing | It has to wait for the previous word to be computed before it can compute the next, so it is hard to parallelise |
| Forgetting over long distances | In a long sentence, information from the beginning may already have faded by the time it reaches the end |
| Hard to compare | Working out who "it" refers to requires the model to notice a noun far away, which the old approach struggles with |

For example, this sentence:

> Xiaoming lent the book to Xiaohua because **he** has an exam tomorrow.

Who does "he" refer to? A person sees at once that it is Xiaohua (the one who has an exam). The model has to compare "he" with several earlier nouns before it can guess correctly.

### The Transformer breakthrough

In 2017, the paper "Attention Is All You Need", published by Google, proposed the **Transformer**. Its key idea is:

> **Instead of passing memory along step by step, let every word "look" directly at all the words in the sentence and decide for itself where to pay attention.**

It is like spreading all the papers on the table and comparing them at once, rather than slowly going through them one by one from a drawer.

:::tip[💡 Tip]
The "parallel" nature of the Transformer lets it compute the attention for a whole sentence at once on a GPU; this is one reason modern large language models can be trained at such a large scale.
:::

:::warning[⚠️ Common mistakes]
"Attention means the model is really thinking" — no. Self-attention is only a mathematical way of computing "which words are related to each other"; it has no understanding or intention in the human sense.
:::

:::example[📝 Example 1: Which word is a candidate for "it"?]
**Task**: In the sentence "The cat chased the mouse because **it** was hungry", who does "it" most likely refer to? Explain from the point of view of attention.

**Steps**:

1. The nouns related to "was hungry" are "the cat" and "the mouse".
2. Semantically, the cat that "chased the mouse" is more likely to be the one that "was hungry".
3. The model will give "the cat" a higher attention score and "the mouse" a lower one.

**Answer**: Most likely "the cat"; self-attention gives different words different weights depending on the context.
:::

:::example[📝 Example 2: The difference between an RNN and a Transformer]
**Task**: Which of the following is an advantage of the Transformer over the RNN? ① It can process a whole sentence in parallel ② It does not need word vectors ③ It does not need training.

**Steps**:

1. ① is a design feature of the Transformer: it computes attention for the whole sentence at once.
2. ② The Transformer still needs word vectors as input.
3. ③ Every machine learning model needs training.

**Answer**: ①.
:::

:::quiz[🧠 Quiz 3-1]
**1. What is the main drawback of an RNN?**
- [x] It processes one word after another, so it is slow and long-distance information fades easily
- [ ] It cannot handle text
- [ ] It needs a quantum computer to run

> Explanation: An RNN processes sequentially, is hard to parallelise, and information tends to fade after many steps.

**2. What is the core idea of the Transformer?**
- [x] Let every word compute attention against all the words in the sentence at the same time
- [ ] Look at only one word at a time and ignore the rest
- [ ] Look up every possible answer in a dictionary

> Explanation: Self-attention lets every position refer directly to every position in the whole input.

**3. In "Xiaoming lent the book to Xiaohua because he has an exam tomorrow", which words is "he" most likely to need to attend to?**
- [x] "Xiaohua" and "exam"
- [ ] Only "Xiaoming"
- [ ] Punctuation marks

> Explanation: Semantically, the person who has an exam is more likely to be Xiaohua; the model uses attention weighting to find the related words.

**4. What does it mean that the Transformer can process in parallel?**
- [x] All positions in a sentence can compute attention scores at the same time
- [ ] The model uses several computers at once
- [ ] Each word does not need an order

> Explanation: Self-attention can operate on the matrix of the whole input in one go, so training is efficient.
:::

## 3-2 Self-attention: Query, Key and Value

At the heart of self-attention is a metaphor: **looking for a book in a library**.

| Term | Metaphor | What it corresponds to |
| --- | --- | --- |
| Query | The "what am I looking for" in your mind | What information the current word is looking for |
| Key | The title on the cover of each book | The "feature label" of each word |
| Value | The contents of each book | The information each word actually carries |

The process can be divided into four steps:

1. Multiply each word's vector by three matrices to produce its own **Q, K, V**.
2. Take the current word's Q and compute its similarity (usually the dot product) with the K of every word in the sentence → a set of scores.
3. Use **softmax** to turn the scores into weights that sum to 1 (the attention weights).
4. Take a weighted average of all the V with these weights → this is the word's new vector "after reading the context".

Let's look at a simplified example:

```text
句子：我 喜歡 吃 蘋果
目前詞：蘋果
Q(蘋果) · K(我)   = 0.1
Q(蘋果) · K(喜歡) = 0.3
Q(蘋果) · K(吃)   = 0.5
Q(蘋果) · K(蘋果) = 0.1
→ softmax → 權重約 0.15、0.25、0.38、0.14（示意）
→ 蘋果的新向量 = 0.15×V(我) + 0.25×V(喜歡) + 0.38×V(吃) + 0.14×V(蘋果)
```

### Why does this work?

- "apple" appears after "eat" → it is pulled towards the meaning "fruit".
- "apple" appears next to "launch event" → its vector is pulled by the Value of the other words towards "technology company".
- So the same word gets different vectors in different contexts.

### Masking: why you can't peek at the future

The task of a large language model is to "predict the next word". When computing the attention at the n-th position, the model must not see the (n+1)-th word — otherwise it is cheating. The method is to add a mask to the attention scores, setting the scores of future positions to "negative infinity", so that their weight after softmax is 0.

:::tip[💡 Tip]
Some models (such as BERT) "look both ways" (bidirectional attention); some models (the GPT series) look only to the left (causal attention). The former is often used for understanding tasks, the latter for generating text.
:::

:::warning[⚠️ Common mistakes]
"Attention weights are what the model really cares about" — attention weights are only an intermediate result in the computation; their relationship with "explainability" is often exaggerated, and they cannot be used directly to say what the model "knows".
:::

:::example[📝 Example 1: What are Q, K and V?]
**Task**: In self-attention, if we use the "looking for information" metaphor, what do Query, Key and Value correspond to?

**Steps**:

1. Query is "what I want to find".
2. Key is the "title or index" of the information.
3. Value is the "actual content" of the information.

**Answer**: Query is the search condition, Key is the index of each piece of information, and Value is the content. The model first compares Q with K, then takes V according to the weights.
:::

:::example[📝 Example 2: Why mask the future?]
**Task**: If, when computing the attention for "apple", the model were allowed to see the "very sweet" that comes after it, what would the problem be?

**Steps**:

1. The model's task is to predict the next word.
2. If it has already seen the following word, it is simply "peeking at the answer".
3. During training it would rely on the peek and fail to learn real prediction ability, and at inference time it could not be used.

**Answer**: It would leak information and make training inconsistent with actual generation; so a mask is used to restrict the model to the earlier positions.
:::

:::quiz[🧠 Quiz 3-2]
**1. What does the Query in self-attention represent?**
- [x] The information the current word wants to look up
- [ ] The actual content of the word
- [ ] The summary of the whole document

> Explanation: Query is "what I want to find"; it is compared with the Key of every word, and then Value is taken according to the weights.

**2. What is the sum of the weights computed by self-attention?**
- [x] 1 (normalised by softmax)
- [ ] 100
- [ ] It varies

> Explanation: The scores are turned into a probability distribution by softmax, so the weights sum to 1.

**3. Why does a model need to mask future words during training?**
- [x] Because the model has to predict the next word, so it must not see the answer
- [ ] Because future words are less important
- [ ] Because a mask can save computation

> Explanation: Causal attention only allows looking at the current and earlier tokens, to avoid peeking at the answer during training.

**4. Why does the same word get different vectors in different contexts?**
- [x] Its new vector is the weighted average of all the words' Value according to the attention weights
- [ ] Each word is randomly reassigned every time
- [ ] Each word has many meanings in the dictionary

> Explanation: The attention weights adjust to the context; the same word gets a different weighted average of Value, so its vector differs.
:::

## 3-3 Multi-head attention, positional information and stacking

### One "head" is not enough: multi-head attention

**Multi-head attention** lets the model run several attention computations at the same time. It is like several readers reading the same article at once, each paying attention to something different:

- Group 1 might focus on "who the pronoun refers to" (grammar).
- Group 2 might focus on "the earlier noun" (meaning).
- Group 3 might focus on "the most recently appearing verb".

The results of the groups are concatenated at the end, then mixed through a linear layer.

```text
輸入 → 切成 8 個（或更多）頭
        頭1：查語法關係
        頭2：查代詞指涉
        ...
       → 串接 → 線性轉換 → 輸出
```

### Positional information: letting the model know the order of words

Self-attention looks at all the words at once, so **it has no notion of "before and after" to begin with** — for it, the bags of words "dog bites man" and "man bites dog" are the same. So positional information has to be added in:

| Approach | Description |
| --- | --- |
| Absolute positional encoding | Add a set of vectors to each position (the 1st, 2nd, 3rd token) |
| Relative positional encoding | Encode "how far apart", e.g. how many positions separate the i-th word from the j-th word |
| RoPE (rotary positional encoding) | Common in modern models; makes the dot product in attention naturally carry positional relationships |

### Stacking many layers

A Transformer block contains:

1. Multi-head self-attention
2. A feed-forward network (Feed-Forward Network, two fully connected layers)
3. Residual connections and layer normalisation (which make deep networks easier to train)

The model stacks this block many times over (for example 32 layers, 80 layers). The more layers there are, the more complex abstractions the model can learn.

### Parameters and model size

Model size is usually described by looking at two numbers:

| Term | Meaning | Example |
| --- | --- | --- |
| Parameters (parameters) | The total number of values the model can adjust | "70B" = 70 billion parameters |
| Context window | How many tokens it can see at once | 8K, 32K, 128K |
| Layers and dimensions | How deep and how wide the network is | d_model = 4096 and so on |

:::tip[💡 Tip]
A label like "7B" or "70B" refers to the model's number of parameters (B = billion), not how many characters it can remember.
:::

:::warning[⚠️ Common mistakes]
"The more parameters, the better it suits me" — more parameters usually mean more capability, but they require more computation and memory; when actually choosing a model, consider latency, cost, context length and the needs of the task.
:::

:::example[📝 Example 1: What is the benefit of multi-head attention?]
**Task**: A model has 8 attention heads. Use the "several readers" metaphor to explain the advantage of multiple heads.

**Steps**:

1. Each head has its own set of Q/K/V projections and can learn different patterns of attention.
2. A sentence may need to attend to several aspects at once, such as grammar, pronouns and tone.
3. Multiple heads let the model learn several kinds of relationships in parallel in one computation.

**Answer**: Different heads can attend to the same sentence from different angles, and combining them gives richer information than a single head.
:::

:::example[📝 Example 2: Why do we need positional encoding?]
**Task**: If we add up the token vectors of "dog bites man" and "man bites dog" (a bag of words) and feed them into self-attention, can the model tell what either sentence means?

**Steps**:

1. A bag of words is only a set of words, with no order.
2. Self-attention itself has no notion of position.
3. Positional encoding must be added for the model to tell the order of the words.

**Answer**: A bag of words alone cannot distinguish the order; positional encoding is needed to provide order information.
:::

:::quiz[🧠 Quiz 3-3]
**1. What is the benefit of multi-head attention?**
- [x] Different heads can focus on different kinds of relationships, and then be combined
- [ ] It can reduce the model's parameters
- [ ] It lets the model search the web by itself

> Explanation: Each head has its own projection, so the heads can learn relationships of different kinds, such as grammatical and semantic ones.

**2. Why does the Transformer need positional encoding?**
- [x] Because self-attention itself contains no order information
- [ ] Because positional encoding can speed up training
- [ ] Because word vectors have no meaning

> Explanation: Self-attention computes over all words alike and has no sense of order; positional encoding is needed to provide before-and-after information.

**3. In a "70B model", what does 70B refer to?**
- [x] About 70 billion parameters
- [ ] 70 billion tokens
- [ ] A 70-bit key

> Explanation: B stands for billion; 70B is 70 billion parameters.

**4. What components does a Transformer block usually contain?**
- [x] Self-attention, a feed-forward network, residual connections and layer normalisation
- [ ] A database, a firewall and DNS
- [ ] Only softmax

> Explanation: A Transformer block consists of multi-head self-attention and a feed-forward network, with residual connections and layer normalisation to stabilise training.
:::

## 3-4 From scores to text: generation and decoding

After the model finishes the last layer, it gives a score (logits) for "the next token" to every token in the vocabulary. How does that become the characters that are actually output?

### The steps

1. **logits**: the model gives each candidate token a raw score.
2. **softmax**: turn the scores into probabilities (summing to 1).
3. **Sampling**: choose the next token according to the probabilities (or just take the highest score).
4. **Feed it back**: add the newly produced token to the end of the input and repeat the steps above.

### Common decoding strategies

| Strategy | Method | Character |
| --- | --- | --- |
| Greedy | Pick the token with the highest probability each time | Stable, but tends to repeat and lacks variety |
| Temperature | Use temperature to adjust how smooth the probability distribution is | Low temperature is conservative, high temperature is varied |
| Top-k | Sample only from the k candidates with the highest probabilities | Avoids drawing strange words |
| Top-p (nucleus) | Sample from the smallest set whose cumulative probability reaches p | Adjusts the candidate set dynamically |
| Beam search | Keep several candidate paths at the same time | Often used for tasks with a definite answer, such as translation |

### How does temperature work?

The temperature T changes how softmax is computed:

- **T very low (near 0)**: the high-probability token is almost always chosen → stable output, highly repetitive.
- **T = 1**: sample according to the probabilities the model computed.
- **T very high**: the distribution becomes flatter → more creative, but also more likely to go off topic or talk nonsense.

:::tip[💡 Tip]
When you need "correct, repeatable" output (for example converting data into JSON), turn the temperature down; when you need "brainstorming and creativity", turn it up. Many APIs let you set temperature and top_p.
:::

:::warning[⚠️ Common mistakes]
"The model gives a different answer each time, so it is unstable or broken" — generative models sample according to probabilities, so randomness in the output is normal. You can set a low temperature, or use an API that supports a fixed seed, to make the results more reproducible.
:::

:::example[📝 Example 1: Why does a high temperature make it easier to go off topic?]
**Task**: Use the idea of softmax to explain why raising the temperature makes the model's output more creative but also more likely to go off topic.

**Steps**:

1. At a high temperature, tokens that originally had low probability also get a better chance.
2. These tokens sometimes bring unexpected combinations (creativity).
3. But they may also be words that do not fit the context, making the sentence odd or off topic.

**Answer**: A high temperature flattens the probability distribution, so low-probability candidates also have a chance to be sampled; creativity and risk rise together.
:::

:::example[📝 Example 2: Which decoding strategy should you choose?]
**Task**: You want the model to classify a batch of user reviews as "positive / negative / neutral". Which decoding setting should you use?

**Steps**:

1. Classification needs stable, repeatable answers.
2. You can set the temperature low (near 0), or use greedy decoding.
3. Only one of three categories needs to be output, so you can restrict the output or use a structured format.

**Answer**: A low temperature (almost greedy), with the output restricted to the specified categories.
:::

:::quiz[🧠 Quiz 3-4]
**1. What are the logits that the model outputs at the end of each layer for?**
- [x] Giving a score to every token in the vocabulary
- [ ] Directly producing an image
- [ ] Computing the user's IP address

> Explanation: Logits are raw scores for each token in the vocabulary; they must be turned into probabilities by softmax before sampling.

**2. What happens to the output when the temperature is lowered?**
- [x] It becomes more stable and more repeatable
- [ ] It becomes more creative and more varied
- [ ] It does not change at all

> Explanation: A low temperature gives high-probability tokens an even bigger advantage, so the output is more stable.

**3. What is Top-p sampling?**
- [x] Sampling from the smallest set of tokens whose cumulative probability reaches p
- [ ] Picking only the single most probable token
- [ ] Sampling uniformly from the whole vocabulary each time

> Explanation: Top-p (nucleus sampling) takes the smallest subset whose cumulative probability reaches p, adjusting the number of candidates dynamically.

**4. After the model generates the next token, what does it do next?**
- [x] Add the new token to the end of the input and predict the next one
- [ ] End the generation immediately
- [ ] Delete the token it just produced

> Explanation: The model works autoregressively: it feeds its output back into the input and keeps predicting.
:::

:::try[🧪 Try it]
Open a chatbot you use often, ask it an open-ended question (for example "Give me three ideas for the weekend"), and send the same question three times, noting the differences between the three answers. Then think: how are these differences related to temperature and sampling? If you instead ask "What is 1+1?", is the difference still that big?
:::

:::challenge[🔥 Challenge]
In your own words, draw (or write out) how self-attention computes "it" in the sentence "I ate an apple, it is very sweet": what the Query, Key and Value are, which words it is compared with, and which word's meaning the final vector will be closer to. Then, in a sentence or two, say what you think this mechanism still does badly.
:::

:::key[🔑 Key terms]
**Transformer**: A neural network architecture built around self-attention. **self-attention**: A mechanism that compares Q with all the K and then takes V according to the weights. **Query/Key/Value**: The three representations in attention: "query", "index" and "content". **softmax**: A function that turns scores into probabilities that sum to 1. **mask**: A mechanism that stops the model from seeing future tokens. **multi-head attention**: A method that runs several attention computations at the same time. **positional encoding**: A method that provides information about token order (such as RoPE). **residual connection**: Adding the input to the output, which helps deep networks train. **logits**: The model's raw scores for each token. **temperature**: A parameter that controls how random the sampling is. **Top-k/Top-p**: Strategies that limit the set of candidates for sampling. **greedy decoding**: The method of choosing the highest-scoring token each time.
:::

:::exam[🏆 Chapter 3 exam]
**1. What is the core mechanism of the Transformer?**
- [x] Self-attention
- [ ] Data compression
- [ ] Random trees

> Explanation: Self-attention lets every position attend to all positions at the same time; it is the heart of the Transformer.

**2. What is the main drawback of an RNN compared with a Transformer?**
- [x] It has to process in order, and long-distance information fades easily
- [ ] It cannot use word vectors
- [ ] It can only handle numbers

> Explanation: The sequential nature of the RNN causes difficulty in parallelising and the problem of forgetting; the Transformer improves on this with attention.

**3. What does the Value in self-attention represent?**
- [x] The content each word actually carries
- [ ] The information the current word wants to look up
- [ ] How often the word appears

> Explanation: Query is the query, Key is the index and Value is the actual content; in the end Value is taken according to the weights.

**4. Why does self-attention need positional encoding?**
- [x] Because self-attention itself carries no order information
- [ ] Because positional encoding can be used as a password
- [ ] Because word vectors have no length

> Explanation: Without positional encoding the model sees only a set of words and cannot tell which came first.

**5. What does multi-head attention do?**
- [x] It lets different heads focus on different kinds of relationships
- [ ] It saves the model automatically
- [ ] It compresses text into an image

> Explanation: Each head has its own projection and the results are combined at the end, so several kinds of relationships can be captured.

**6. What does softmax do in attention?**
- [x] It turns similarity scores into weights that sum to 1
- [ ] It encrypts the vectors
- [ ] It summarises the whole passage

> Explanation: Softmax normalises the scores into a probability distribution, which is used as the basis for weighting Value.

**7. What effect does low-temperature (temperature near 0) decoding produce?**
- [x] More stable, more repeatable output
- [ ] More creative, more random output
- [ ] Longer output

> Explanation: A low temperature makes the highest-probability token more likely to be chosen, so the result is stable.

**8. What is the purpose of a mask?**
- [x] To stop the model from seeing future tokens
- [ ] To hide the system prompt
- [ ] To speed up training

> Explanation: Causal attention needs to mask future words so that it matches the task of predicting the next token.

**9. In a "70B model", 70B means?**
- [x] About 70 billion parameters
- [ ] 70 billion tokens
- [ ] 70 attention heads

> Explanation: B = billion, so 70B means 70 billion parameters.

**10. After the model produces the next token, what does it usually do?**
- [x] Feed the new token back into the input and keep predicting the next one
- [ ] Immediately download the model again
- [ ] Clear what it just generated

> Explanation: Autoregressive generation adds the output back to the input and produces the full content step by step.
:::
