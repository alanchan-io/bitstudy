---
title: 'From Text to Numbers: Tokenisation, Embeddings and Context'
order: 2
level: 2
minutes: 22
summary: 'See how text is split into tokens, why each token is a string of numbers (an embedding), and how the context window decides how much the model can “remember” this time.'
---

:::note[📌 Chapter overview]
The last chapter said a model “predicts the next word”, but a computer really only understands numbers. This chapter unlocks the two conversions in between: **how text is split into tokens**, and **how tokens become meaningful vectors**. At the end we introduce the context window — it decides how much the model can see at one time, and it is also why a long chat makes the model “forget” what was said earlier.
:::

## 2-1 Tokenisation: the text a model sees

A computer cannot work with the characters “你好” directly; it first needs them turned into number IDs. The process of cutting text into small units and numbering them is called **tokenisation**, and each unit that comes out is a **token**.

A token is not necessarily “one character”, nor “one word”; its size is decided by the tokenizer the model uses:

- **English**: a common approach is to split into “subwords”. For example, `unhappiness` might become `un`, `happi`, `ness`; common words like `the` and `and` might each be one token.
- **Chinese**: one character may be one token, or common words (such as “语言” and “模型”) may be merged into one token; the actual split varies by model.
- **Numbers and symbols**: `2026` may be split into one or several pieces; emoji, spaces and punctuation each take up tokens too.

Take an illustrative example (the actual split and IDs vary by model):

```text
文字：大型語言模型很有趣
切分：["大型", "語言", "模型", "很", "有趣"]     ← 示意切法
編號：[1023, 4821, 3910, 88, 6543]            ← 每個 token 對應一個整數 ID
向量："模型" → [0.12, -0.48, 0.73, …, 0.09]    ← 後面的步驟會變成數百維的向量
```

Why not simply make one character one token? Because a vocabulary that is too large makes the model slow and memory-hungry, and one that is too small makes the meaning of each unit too vague. Subword tokenisation is a compromise: common words are kept whole, rare words are assembled from smaller pieces, and even characters the model has never seen can still be represented.

This has a few practical effects:

| Phenomenon | Cause |
| --- | --- |
| The same sentence has different token counts in Chinese and English | Different languages are split in different ways in the vocabulary |
| A run of digits or a few emoji can be “expensive” | They are often broken into many small tokens |
| Different models give different token counts for the same sentence | Each model has its own tokenizer and vocabulary |
| A model occasionally misspells a word or gets a digit wrong | It sees fragments, not an exact character-by-character, place-by-place structure |

:::tip[💡 Tip]
Billing, rate limits and context length for model services are usually counted in **tokens**, not characters. A rough estimate for Chinese: one character falls somewhere between 0.6 and 1.5 tokens; for the real number, rely on that model’s counting tool.
:::

:::warning[⚠️ Common mistakes]
Do not assume that “a token is a character” or “a token is a word”. The same Chinese character may become a different number of tokens in different contexts; numbers and rare characters are especially easy to break apart, which is one reason models stumble on digit-by-digit arithmetic and spelling games.
:::

:::example[📝 Example 1: Why do models miscount characters?]
**Question**: Xiaomei asks the model how many characters are in “我真的很喜欢吃草莓蛋糕”. The model answers 8. The correct answer is 12 characters. Why do models easily make mistakes on this kind of question?

**Steps**:

1. What the model sees is not 12 independent Chinese characters, but however many tokens the tokenizer cut them into.
2. Some tokens contain two or more characters (for example “草莓” and “蛋糕” may each be one token).
3. The model predicts along a token sequence; it does not count character by character, so directly “counting” is error-prone.

**Answer**: The model processes text in units of tokens rather than counting character by character; when an exact character count is needed, use a string-length tool or have a program count it.
:::

:::example[📝 Example 2: Token counts and cost]
**Question**: A model charges 2 dollars per 1 million input tokens. Xiaohua wants to send a report of about 150,000 Chinese characters. Roughly how many input tokens will that take, and about how much will it cost?

**Steps**:

1. Estimate roughly one token per Chinese character (in practice about 0.6–1.5).
2. 150,000 characters ≈ 150,000 tokens.
3. Cost ≈ 150,000 ÷ 1,000,000 × 2 dollars = 0.3 dollars.

**Answer**: About 150,000 tokens, costing roughly 0.3 dollars; for the real figure, count with that model’s tokenizer and then multiply by the unit price.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is tokenisation?**
- [x] The process of cutting text into small units a model can process and turning them into IDs
- [ ] Translating an article into another language
- [ ] Splitting a long article into several paragraphs

> Explanation: Tokenisation is the preprocessing step that turns text into a token sequence; each token in the output has a corresponding integer ID.

**2. Which of the following about a token is correct?**
- [x] A token is not necessarily a whole character or a whole word; the actual split varies by model
- [ ] One token always equals one Chinese character
- [ ] All models split tokens in exactly the same way

> Explanation: A token can be a character, a word, or part of a word; different models use different tokenizers and vocabularies.

**3. Why do models easily make mistakes on questions like “count exactly how many characters”?**
- [x] They work on a token sequence, not on exact character-by-character counting
- [ ] They cannot see Chinese
- [ ] They do not like answering maths questions

> Explanation: The model predicts in tokens and does not automatically get a character-level length; exact counting is more reliable when handed to a program.
:::

## 2-2 Vocabulary, special symbols and token counting

Every language model has a fixed **vocabulary**, which lists all the tokens it knows. Typical model vocabularies range from tens of thousands to a little over two hundred thousand entries. Besides ordinary text, the vocabulary contains two special kinds of token:

**1. Special tokens**

They do not stand for real words; they are markers that tell the model “what stage we are at”, for example:

- Markers for “start of sequence” or “end of sequence” (often written `<bos>`, `<eos>` or similar).
- Markers that separate conversational roles: the system, the user and the assistant are each wrapped in a different format.
- Padding markers that even out length: making sentences in a batch the same length.

**2. Text outside the vocabulary**

When the tokenizer meets a character or symbol the model never learned, it breaks it into smaller byte fragments (a byte-level fallback), so almost any text can be represented — it may just take more tokens. Garbled text, rare variant characters and unusual emoji usually cost the most tokens.

Understanding token counting helps in everyday use:

| Situation | Roughly what happens |
| --- | --- |
| Writing English | On average one English word is about 1–1.5 tokens, which is fairly efficient |
| Writing Chinese | Common words may merge, but overall each token carries less information, so token counts are often higher than in English |
| Pasting a long run of digits | The digits may be cut into many small fragments, taking a lot of tokens |
| Typing emoji or special symbols | They are often split into several tokens |
| Comparing prices across models | Check whether it is “per token” or “per million tokens”, and whether input and output cost different rates |

:::tip[💡 Tip]
Before sending something very long, first ask: “Does all of this really need to go in?” Deleting irrelevant paragraphs, or replacing the original with a summary, saves both tokens and money and keeps noise from distracting the model.
:::

:::warning[⚠️ Common mistakes]
Do not simply take “character count × factor” as an exact token count when budgeting. Different languages and different models vary a lot; for a formal calculation, use the official tokenizer or the usage numbers returned by the API.
:::

:::example[📝 Example 1: Which input costs the most tokens?]
**Question**: The three passages below are similar in length. Which is most likely to take the most tokens? ① Ordinary Chinese prose ② English prose ③ A long string of random numbers mixed with emoji.

**Steps**:

1. Ordinary Chinese and English prose can mostly be split using common vocabulary, so efficiency is fairly stable.
2. Random numbers and emoji are often not in the common vocabulary and get broken into several byte fragments.
3. So at the same character count, passage ③ usually has the most tokens.

**Answer**: ③ costs the most tokens. Rare characters, random numbers and emoji are easily split into many small fragments.
:::

:::example[📝 Example 2: Why does a model often get arithmetic wrong?]
**Question**: Xiaozhi asks the model “What is 48726 × 9138?” and the model gives a wrong answer. From the point of view of tokenisation, explain the likely reasons.

**Steps**:

1. Numbers are often split into several fragments during tokenisation (for example `487` and `26`), so the model does not compute with “one whole number”.
2. A model’s strength is predicting text sequences, not performing exact multiplication.
3. Multiplying long numbers has no dependable calculation steps to lean on, so it is easy to slip up midway.

**Answer**: Once the digits are cut into fragments, the model has no reliable digit-by-digit calculation mechanism; for exact arithmetic, use a calculator tool or ask the model to write a program to compute it.
:::

:::quiz[🧠 Quiz 2-2]
**1. Which of the following is most likely to take many tokens?**
- [x] A long string of rare characters and emoji
- [ ] A sentence made of common English words
- [ ] A Chinese sentence made of common words

> Explanation: Rare characters and emoji are often split into several byte fragments, so they take more tokens.

**2. What is the role of special tokens (such as end-of-sequence or role separators)?**
- [x] They mark format and stage, so the model knows who is speaking and whether the sequence has ended
- [ ] They store the user’s account name and password
- [ ] They make the model smarter

> Explanation: Special tokens are part of the model’s input format, marking structural information such as boundaries, roles and the end of a sequence.

**3. Which practice saves the most tokens?**
- [x] Include only the paragraphs relevant to the question, summarising first when necessary
- [ ] Paste in everything you found
- [ ] Paste the same document three times

> Explanation: Token usage is proportional to the length of the content sent; trimming the context both saves money and improves answer quality.
:::

## 2-3 Embeddings: turning meaning into coordinates

A token’s ID is just an identity number — like labelling “apple” as 4821 — but the number 4821 means nothing in itself, and the model cannot tell from it that “apple” is more like “banana”. So the model turns each token into a **vector** made of many decimal numbers, for example:

**“苹果” → [0.12, -0.48, 0.73, 0.05, …]**

This kind of vector is called an **embedding** (word embedding). Dimensions typically run from several hundred to several thousand. The remarkable thing is this: **words with similar meanings point in similar directions in the vector space**.

How can we understand that? Imagine placing each word on a huge map with several hundred directions (dimensions):

- “cat” and “dog” are close together; “cat” and “fridge” are far apart.
- “Taipei” and “Tokyo” are both cities, so their directions are close; “run” and “walk” are both actions, so their directions are close.
- More famously, there are analogies: the vector for king − man + woman comes very close to “queen”.

An illustration can only draw two or three dimensions, but the idea is the same: **each dimension may stand for some abstract feature that is hard to name** (for example a blend of “is it an animal?”, “is it formal language?”, “does it lean positive or negative?”), and the model learns these coordinates by itself from huge amounts of text.

Embeddings can be used to compare similarity. The most common method is **cosine similarity**: how small is the angle between two vectors. The smaller the angle (the closer the similarity is to 1), the more alike the contexts in which the two words appeared in the training corpus.

| Word pair | Semantic relation | Expected similarity |
| --- | --- | --- |
| doctor／physician | Synonyms | Very high |
| cat／dog | Animals of the same kind | High |
| cat／motorbike | Almost unrelated | Low |
| tasty／delicious | Synonyms | Very high |

There is one more important idea: **the same word can mean different things in different sentences.** For example, “苹果” in “苹果很甜” and in “苹果发表新手机” refers to different things. After reading the context, the model produces a vector that belongs specifically to “this apple in this sentence”. This process is called a **contextual embedding**, and it rests on the attention mechanism introduced in the next chapter.

:::tip[💡 Tip]
Embeddings work not only for single words: you can turn a whole sentence or a whole document into one vector. When you want to “find the most relevant material”, you compare the similarity of these vectors — this is exactly the basis of retrieval-augmented generation (RAG) in Chapter 6.
:::

:::warning[⚠️ Common mistakes]
Embeddings capture “contexts that often appear together in text”, not dictionary definitions. So they can pick up bias (for example, stereotyped links between certain occupations and genders), and they can also place antonyms close together (because “hot” and “cold” often appear in similar sentence patterns). Vector similarity is not the same as a semantically correct synonym relation.
:::

:::example[📝 Example 1: Finding similar sentences with vectors]
**Question**: A customer service system wants to sort customer questions automatically into three categories: “returns”, “payment” and “account”. Each category already has a few sample sentences. How can embeddings be used to classify a new question?

**Steps**:

1. Turn each sample question into a vector (a combined representation of all the token vectors in the sentence).
2. Turn the new question into a vector too.
3. Compute the similarity between the new question vector and the sample vectors of each category (for example cosine similarity).
4. The category with the highest similarity is the prediction; if all of them are very low, mark it “needs a human decision”.

**Answer**: Turn the sentences into vectors and find the category of the most similar sample; when similarity is too low, keep a human in the loop.
:::

:::example[📝 Example 2: Why can the same word have two vectors?]
**Question**: Xiaoming says: “Since ‘苹果’ already has a fixed embedding, why does the model still need to look at the context?” Answer using the two sentences “苹果很甜” and “苹果出新手机”.

**Steps**:

1. The initial vector for “苹果” in the vocabulary is the same, but its meaning changes with the context.
2. In “苹果很甜”, the surrounding words are “甜” and “吃”, so the model adjusts this “苹果” into the vector for a fruit.
3. In “苹果出新手机”, the surrounding words are “手机” and “发表”, so the model adjusts it into the vector for a company.

**Answer**: A static embedding is only a starting point; through attention the model adjusts it to the context, giving a vector that belongs specifically to “this word at this moment”.
:::

:::quiz[🧠 Quiz 2-3]
**1. What is an embedding?**
- [x] A vector made of many numbers that represents a word and can express semantic relations
- [ ] A compressed image format for turning words into pictures
- [ ] A kind of cipher used to encrypt text

> Explanation: Embeddings map vocabulary into a high-dimensional space, where words with similar meanings also point in similar directions.

**2. If the vectors of two words are very close, what does that most likely mean?**
- [x] They were used in very similar contexts in the training corpus
- [ ] They must have the same number of strokes
- [ ] They must be antonyms

> Explanation: Vector similarity reflects similarity of context distribution; synonyms and words of the same kind are usually close, but there can also be bias, or antonyms ending up near each other.

**3. Why is it said that embeddings carry a risk of bias?**
- [x] Vectors learn the associations that often appear together in the data, so they may reproduce social stereotypes
- [ ] Because vectors can only be used for drawing pictures
- [ ] Because vectors are too short

> Explanation: Embeddings learn statistical associations from the corpus; if the corpus itself carries bias, the vectors will reflect it too.
:::

## 2-4 The context window and conversational memory

A model does not have “memory that keeps running” the way a person does. Every call to the model is a separate calculation: the text you send in is called the **prompt**, and the model generates a reply based on that whole stretch of text.

There is an upper limit on how many tokens the model can handle at once, and this limit is called the **context window**. It usually covers both input and output; for example, “a 128K context window” means the input content can add up to roughly 128,000 tokens at most (the actual limit depends on the model and the plan).

When the content goes over the limit, these things happen:

- The product may **truncate** or **summarise** the earliest part of the conversation, so it feels as if the model “forgot what was said earlier”.
- An input that is too long may simply be refused, or cost a great deal.
- Even when the limit is not exceeded, if the content is very long the model’s attention to the middle passages may weaken (often called “lost in the middle”).

Then why does a chatbot remember a name you said thirty minutes ago? Because the product resends the **whole conversation history** (or a summary of it) to the model with every request. In other words, **“memory” is context maintained by the product together with the user; the model itself has not permanently remembered you**.

| Concept | Plain-language explanation |
| --- | --- |
| Prompt | All the text sent to the model this time: system instructions, conversation history and your question |
| Context window | The token limit for one pass (input + output) |
| Conversation history | The product sends your earlier messages and replies again, so the model “seems” to remember |
| Memory feature | The product stores key points separately and inserts them into the prompt later (whether this exists depends on the product) |
| Truncation | When content exceeds the limit, older or less important parts are removed |

:::tip[💡 Tip]
When you want to ask about a very long document, rather than pasting the whole thing in, ask in sections first, or have a tool do retrieval (Chapter 6). Stuffing in too much at once is not only expensive; it may also make the model overlook the passage you wanted it to notice.
:::

:::warning[⚠️ Common mistakes]
“It remembered my name in the last message, so it must have permanent memory, right?” — Not necessarily. It is the conversation history being resent that gives the sense of continuity; switch to a new conversation, go past the context, or use a product without a memory feature, and it will not know. Important settings and premises are best restated briefly at the start of every conversation.
:::

:::example[📝 Example 1: Why does it forget after a long chat?]
**Question**: Xiaomei chats with a chatbot for two hours; early on she said she is allergic to peanuts. Later she asks “Recommend a dinner recipe for me”, and the model suggests a dish containing peanuts. What is the most likely reason?

**Steps**:

1. The longer the conversation, the more tokens the history accumulates.
2. When the total approaches or exceeds the context window, the product truncates or summarises the early part of the conversation.
3. The early information “allergic to peanuts” may thus be removed or watered down, and the model no longer knows about this restriction.

**Answer**: The early conversation may have been truncated or summarised; important restrictions should be restated with each request, or use the memory feature the product provides.
:::

:::example[📝 Example 2: Checking whether the context is big enough]
**Question**: A model’s context window is 32,000 tokens. You want it to read a contract of about 40,000 tokens and answer questions, and you need to leave 2,000 tokens for the answer. Can you send it directly like this? How should you change it?

**Steps**:

1. 40,000 (contract) + 2,000 (answer) = 42,000 tokens, over the 32,000 limit.
2. Sending it directly will be refused, or content will be cut off and key clauses missed.
3. You can split the contract into sections and send only the relevant clauses, or switch to a model that supports a longer context, or use retrieval.

**Answer**: No — it exceeds the limit. Use retrieval, split it into sections, or switch to a model with a longer context.
:::

:::quiz[🧠 Quiz 2-4]
**1. What is the context window?**
- [x] The token limit a model can handle at one time, usually including input and output
- [ ] The size of the chat window on the screen
- [ ] The number of users a model can remember permanently

> Explanation: The context window is the upper limit on the total tokens one request can hold; go over it and content is truncated or cannot be processed.

**2. What is the main reason a chatbot seems to remember earlier conversation?**
- [x] The product sends the earlier conversation content to the model again
- [ ] The model has long-term memory like a person
- [ ] The model has read every file on your phone

> Explanation: The model itself is stateless; the sense of continuity comes from attaching the earlier conversation history or a summary to each request.

**3. When the input is too long, which practice is least advisable?**
- [x] Pasting in a whole document of several hundred pages at once
- [ ] Summarising it in sections first, then asking
- [ ] Using retrieval to find the relevant paragraphs

> Explanation: Stuffing in too much at once may exceed the limit, costs a lot and easily buries the key points; splitting and retrieval are usually more reliable.
:::

:::try[🧪 Try it]
Find a Chinese passage of about 200 characters, copy it into a free online tokenizer or the usage display on a model’s website, and see how many tokens it is split into; then translate the same content into English and try again, comparing the token counts.
:::

:::challenge[🔥 Challenge]
Design a small workflow for “question answering over a long document”: suppose you have a 300-page manual, the context window is only 16,000 tokens, and your question concerns only two of those pages. Write at least four steps explaining how you would send the question and the necessary content into the model, so that you get a reliable answer without blowing the window.
:::

:::key[🔑 Key terms]
**Tokenisation**: the process of cutting text into tokens and turning them into IDs. **Token**: the basic unit in which a model processes text; it may be a character, a word, or part of a word. **Vocabulary**: the set of all tokens a model knows. **Embedding**: a way of representing a word or sentence as a high-dimensional vector. **Cosine similarity**: a method of judging similarity by the angle between two vectors. **Contextual embedding**: the same word gets a different vector depending on the sentence it is in. **Context window**: the token limit for a single request. **Prompt**: all the text sent to the model in one go.
:::

:::exam[🏆 Exam: Chapter 2]
**1. Why does a model need a tokenizer?**
- [x] Because the model works with numbers, so text must be cut into tokens and turned into IDs
- [ ] Because the model only understands English
- [ ] Because a tokenizer lets the model search the web for information

> Explanation: A model’s input must be a sequence of numbers; the tokenizer turns text into tokens and their corresponding integer IDs.

**2. Which of the following descriptions of tokens is correct?**
- [x] The same Chinese character may take a different number of tokens in different models or contexts
- [ ] One token always equals one Chinese character
- [ ] In every language the token count is exactly the same as the character count

> Explanation: How a token is split is decided by the tokenizer and vocabulary, and varies with the model and context; it is not the same as the character count.

**3. Why do rare characters and emoji usually take more tokens?**
- [x] They are often broken into several smaller byte fragments
- [ ] Because their font is bigger
- [ ] Because models dislike emoji

> Explanation: Characters that are not in the vocabulary are represented as smaller fragments, so they take more tokens.

**4. What is the main use of embeddings?**
- [x] Representing the meaning of words numerically so that words of similar meaning sit close together in vector space
- [ ] Encrypting users’ chat content
- [ ] Storing the pixels of an image

> Explanation: Embeddings map words into a vector space, making similarity calculation, retrieval and clustering possible.

**5. How does the model tell apart the meanings of “苹果” in “苹果很甜” and “苹果出新手机”?**
- [x] Through contextual embedding, adjusting the vector representation of “苹果” according to the surrounding words
- [ ] It looks both meanings up in a dictionary and lists both
- [ ] It cannot tell them apart and only answers with the fruit meaning

> Explanation: The model reads the context through attention, so the same word gets different vectors in different sentences.

**6. What does the context window mean?**
- [x] The upper limit on the total input and output tokens a model can handle in one request
- [ ] The number of characters in the model’s answer must exactly equal the number of characters in the question
- [ ] The capacity for storing chat logs permanently

> Explanation: The context window limits the total tokens one request can hold, including the input and the generated output.

**7. What is the most reasonable reason a chatbot “remembers” a name you mentioned earlier?**
- [x] The product puts the earlier conversation history into the prompt again
- [ ] The model wrote the name into its permanent weights
- [ ] The model secretly saved a file on your computer

> Explanation: Each model request is independent; the sense of continuity comes from the product resending the conversation history or a summary.

**8. When a document exceeds the context window, which of the following is least suitable?**
- [x] Pasting all the content in and hoping the model remembers every detail by itself
- [ ] Summarising it in sections first, then asking
- [ ] Using vector retrieval to pick out the relevant paragraphs

> Explanation: Going over the limit causes truncation or rejection, and even if it is squeezed in the key points are easily overlooked; splitting and retrieval are more reliable.

**9. Which input is most likely to waste a lot of tokens?**
- [x] Pasting the same long document several times
- [ ] Listing key points as bullet points
- [ ] Pasting only the two paragraphs relevant to the question

> Explanation: Token usage grows with content length; repeated content costs money and also dilutes the important information.

**10. To save on API costs, which strategy is most effective?**
- [x] Trimming the prompt, removing irrelevant paragraphs and controlling the output length
- [ ] Setting the temperature to the maximum
- [ ] Making the model name longer

> Explanation: Cost is mainly calculated from the number of input and output tokens; trimming content and limiting length are the most direct ways to save.
:::
