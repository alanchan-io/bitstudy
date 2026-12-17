---
title: 'What Is a Large Language Model? Starting from Next-Word Prediction'
order: 1
level: 2
minutes: 20
summary: 'Recognise large language models in the phone keyboards and chatbots you use every day, understand generative AI, next-word prediction and model size, and set the right expectations for why it seems so smart — and where it goes wrong.'
---

:::note[📌 Chapter overview]
This chapter uses as little jargon as possible to put the “large language model” (Large Language Model, or LLM) back in the chatbot you use every day, and to show what it is actually doing: it is a program that has read a huge amount of text and keeps “guessing the next word”. By the end of this chapter you will be able to tell generative AI, large language models and chatbots apart, and you will also know why it can write, translate and write code, and why it can state something wrong with a perfectly straight face.
:::

## 1-1 Where large language models are

You have probably used chatbots such as ChatGPT, Gemini, Claude or Copilot, and you may have seen similar abilities in your phone keyboard, your email and translation software. Behind these tools there is often a large language model.

First, a few examples you meet every day:

| Service you see | What it does for you | What may be behind it |
| --- | --- | --- |
| Chatbots (ChatGPT, Gemini, Claude and so on) | Answer questions, write, translate, write code | A large language model (LLM) |
| Next-word suggestions on a phone keyboard | Guess which word you are about to type | A smaller language model or a statistical model |
| Email autocomplete | Finish the sentence you are halfway through | A language model |
| Translation software | Turn one language into another | A neural translation model (the same family of technology as an LLM) |
| Meeting speech-to-text | Turn what is said into a written transcript | A speech recognition model (often used together with an LLM) |

These services have two things in common: first, what they work with is **language**; second, they do not look up the whole sentence in a database — they **produce it one word after another**.

First we need to sort out three terms that are often confused:

- **Generative AI**: AI that produces new content, which may be text, images, music, speech or video.
- **Large language model (LLM)**: generative AI that works with text (nowadays often also with images and sound), trained on a large amount of text and with a very large number of parameters.
- **Chatbot**: the application you actually talk to. It wraps the model, adding a system prompt, safety filters, conversation history and a user interface.

An analogy: **a large language model is the engine, and a chatbot is the car.** The same engine can be fitted to different car models, and each car has its own interior, seat belts and speed-limit settings. That is why the same model can give answers in a different style, and with a different level of permissiveness, in different products.

:::tip[💡 Tip]
If you want to make sense of an AI news story, first ask: “Is it about the model itself, or about a product that wraps the model?” For example, “such-and-such a chatbot can now accept file uploads” is usually a product feature; it does not mean the underlying model has become smarter.
:::

:::warning[⚠️ Common mistakes]
Do not treat “what the chatbot says” as the whole of the model. A product may add a system prompt (asking it to use a certain tone), safety rules (refusing to answer certain things) and tools (web search, calendar lookup), and any of these will change the answer you see.
:::

:::example[📝 Example 1: Which of these uses a language model?]
**Question**: ① A weather app shows today's temperature ② A chatbot writes a leave-of-absence request for you ③ A calculator works out 12 × 8 = 96 ④ A phone keyboard, after you type “The weather today is really”, suggests “nice”. Which of these most likely use a language model?

**Steps**:

1. The weather app takes numbers from a weather database and displays them → no language is generated, so this does not count.
2. The chatbot has to write a letter that did not exist before → generating text is the typical job of a language model.
3. A calculator uses a fixed formula → not a language model.
4. The keyboard has to guess the next character from the preceding text → this is the most original task of a language model: predicting the next word.

**Answer**: ② and ④ most likely use a language model.
:::

:::example[📝 Example 2: Model or product?]
**Question**: Xiaohua says, “The chatbot I use gave short answers yesterday, but today it suddenly writes bullet points. They must have switched to a smarter model!” Is that inference necessarily right?

**Steps**:

1. What the user sees is the product's output, not the model itself.
2. The product may have changed the system prompt (for example, asking it to “answer in bullet points”), updated the default tone, or changed its safety settings.
3. It is also possible that the model version really was upgraded. Just from the style of the answers, you cannot tell which one it was.

**Answer**: Not necessarily. To know the reason, you need to check the officially announced model version and the product's release notes.
:::

:::quiz[🧠 Quiz 1-1]
**1. What is a large language model?**
- [x] A model that learns from a large amount of text to predict the next word and can generate text
- [ ] A database that stores a large number of articles and web pages
- [ ] A program made specifically for working out mathematical formulas

> Explanation: The core task of a large language model is to predict and generate sequences of text; it does not store web pages, and it is not a calculator.

**2. Which of the following best describes the relationship between a chatbot and a large language model?**
- [x] A chatbot is an application that uses a large language model, and adds a system prompt and safety rules
- [ ] A chatbot is a large language model; the two are exactly the same thing
- [ ] A large language model is the hardware chip inside a chatbot

> Explanation: The model is the engine and the chatbot is the whole car: the product wraps the model and adds an interface, prompts and safety mechanisms.

**3. Which of the following is least like the work of generative AI?**
- [x] A calculator works out 123 + 456
- [ ] Drawing a poster from a description
- [ ] Translating a passage of Chinese into English

> Explanation: Addition is a fixed formula, and the answer is the same every time; drawing a poster and translating both have to produce new content.
:::

## 1-2 Generative AI, large language models and traditional AI

In the book *What Is AI?*, we divide the work of AI into three kinds: recognising (classification), prediction and generation. From this chapter on we focus on the third kind: **generation**.

Traditional AI is mostly doing “judging”: is this email spam? Is there a face in this photo? How many minutes until the bus arrives? Its output is usually a fixed category or a number.

Generative AI, by contrast, is doing “making”: at your request it produces a passage of text, an image, a stretch of speech or a piece of code. What it outputs did not exist before, and it may be different each time.

| Item compared | Traditional (discriminative) AI | Generative AI |
| --- | --- | --- |
| Typical tasks | Classification, recognition, predicting a score | Writing, drawing, composing, generating code |
| Input | A piece of data (an image, text, a number) | An instruction or prompt, plus optional reference material |
| Output | One choice from a fixed set, or a number | Freshly generated content |
| Examples | Spam filtering, face unlock, house-price estimates | Chatbots, text-to-image, speech synthesis |

Large language models are the most representative branch of generative AI. They first dealt only with text; nowadays many models can also look at images and listen to sound, and models like these are called **multimodal models**.

Looking back at the timeline makes it easier to understand why they suddenly became so useful:

| Year | Milestone | Why it matters |
| --- | --- | --- |
| 2017 | The Transformer architecture is proposed | It lets a model process long text in parallel and capture relationships between words that are far apart |
| 2018–2019 | The first large pre-trained language models | Read a large amount of text first, then fine-tune for a task |
| 2020 | Model parameters reach hundreds of billions | With greater scale, many abilities “emerge” by themselves |
| Late 2022 | Conversational chatbots become a hit | Ordinary people can use an LLM just by chatting |
| After 2023 | Open-source models, multimodality and tool calling | Lower cost; can look at images, go online and write code |
| The second half of the 2020s | Models emphasising reasoning and agents | They think through the steps first, then use tools to finish the task |

:::tip[💡 Tip]
The quickest way to tell “discriminative” from “generative” is to ask: **does its output pick from existing options, or is it written out of nothing?** Spam filtering picks “yes / no”; a chatbot writing a letter generates it from scratch.
:::

:::warning[⚠️ Common mistakes]
“Generative AI” is not the same as “large language model”. A text-to-image model produces images and is not necessarily a language model; and a multimodal model can both read images and write text, so it spans both categories. When you meet a term, first check which layer it refers to.
:::

:::example[📝 Example 1: Discriminative or generative?]
**Question**: Which of the following four services belong to generative AI? ① An inbox automatically sorts advertising emails ② You type a description and it produces an illustration ③ Face unlock on a phone ④ A chatbot rewrites your meeting notes into a three-point summary.

**Steps**:

1. Spam filtering: the output is one of two choices, “spam / not spam” → discriminative.
2. Text-to-image: the output is a picture that did not exist before → generative.
3. Face unlock: the output is “match / no match” → discriminative.
4. Rewriting into a summary: the output is a new passage of text → generative.

**Answer**: ② and ④ belong to generative AI.
:::

:::example[📝 Example 2: What is a multimodal model doing?]
**Question**: Xiaomei takes a photo of the inside of her fridge, uploads it to a chatbot and asks, “What could I make for dinner with these ingredients?” What ability does this application show?

**Steps**:

1. The input includes an image, not just text → the model has to be able to “see”.
2. It has to recognise the ingredients in the photo (recognition) and then produce a recipe in words (generation).
3. Being able to handle an image input and answer in text at the same time is an ability of a multimodal model.

**Answer**: This shows the ability of a multimodal model to work across images and text: first it gets clues from visual recognition, then it uses a language model to generate the answer.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which of the following is the work of generative AI?**
- [x] Producing an event poster from a text description
- [ ] Deciding whether an email is spam
- [ ] Deciding from a photo whether it is the owner of the phone

> Explanation: The output of generative AI is new content that did not exist before; spam filtering and face matching both make a judgement from given options.

**2. What is the biggest difference between a large language model and a traditional classification model?**
- [x] An LLM generates a new sequence of text token by token, while a classification model picks an answer from fixed categories
- [ ] An LLM does not need training data
- [ ] A classification model always generates images

> Explanation: The biggest difference is the form of the output: one generates new content, the other chooses an answer from a predefined set of categories.

**3. What does “multimodal model” mean?**
- [x] A model that can handle different forms of input or output, such as text, images and sound, at the same time
- [ ] A model that can run on many computers at the same time
- [ ] A model that can only answer multiple-choice questions

> Explanation: A “modality” is a form of data (text, images, speech and so on); multimodal means the model can understand and produce content across several forms.
:::

## 1-3 The core idea: always predicting the next word

Now we come to the most important sentence in the whole book:

**What a large language model does is look at the text it has seen so far and predict what the next word (more precisely, the next token) is.**

Its operation can be broken down into a few steps that repeat:

```text
輸入文字 → 切成 token → 模型算出每個候選 token 的機率
        → 依機率選出一個 → 接到文字後面 → 重複，直到講完
```

Take an example. You type “The weather today is really”, and the model might work out a probability distribution like the one below (the numbers are only illustrative):

| Candidate for the next word | Probability estimated by the model |
| --- | --- |
| good | 42% |
| nice | 21% |
| cold | 12% |
| hot | 9% |
| other words | 16% |

The model does not always pick “good”; it can draw one at random according to the probabilities. After “good” is chosen, the sentence becomes “The weather today is really good”, and the model feeds that whole sentence back to itself and goes on guessing the next word — perhaps “,”, “for” or “we”… until it produces a special symbol that means “I've finished”.

This way of “taking what was just generated, putting it back in, and predicting the next step” is called **autoregressive generation**. It explains why the model seems to be “writing an article” when in fact it moves forward only one small step at a time.

The parameter that controls how random the sampling is called **temperature**:

- **Low temperature**: the model tends to pick the most probable word; answers are steady and conservative, good for factual queries and code.
- **High temperature**: it is more willing to pick low-probability words; answers are varied and creative, but it more easily drifts off topic.
- When temperature is set close to 0, it picks the most probable word almost every time, so asking the same question twice usually gives the same answer.

One more important idea: there is a limit on how much text the model can take in at once, called the **context window**. It cannot see anything outside the window, and later chapters explain this in detail.

:::tip[💡 Tip]
If you ask the same question twice and get different answers, there is no need to be surprised — that comes from sampling. When you need a reproducible answer, turn the temperature down, or ask it to “give just one answer and do not elaborate”.
:::

:::warning[⚠️ Common mistakes]
“It is predicting the next word” does not mean it is only reciting the textbook. What the model learns from a large amount of text is the patterns of grammar, tone, common knowledge and reasoning steps; it combines these into new sentences it has never seen. But for the same reason, it **does not automatically check whether something is true or false** — if a wrong claim “flows nicely”, it may well say it.
:::

:::example[📝 Example 1: Watching the model finish a sentence step by step]
**Question**: Using the sentence “I want to drink a cup of”, explain how the model generates “I want to drink a cup of hot tea.”

**Steps**:

1. First the model turns “I want to drink a cup of” into tokens and puts them in the context.
2. It calculates the probabilities of candidate words from the preceding text; words like “hot” or “iced” have a fairly high probability, and the model picks “hot”.
3. It appends “hot” to the original text and predicts the next word again, picking “tea”.
4. Next it picks the full stop “.”, and finally the end symbol, and stops generating.

**Answer**: The model does not write the whole sentence at once. Each time it picks a token it puts it back, repeating the cycle of “predict → sample → append”.
:::

:::example[📝 Example 2: Why does it state a falsehood with confidence?]
**Question**: Xiaoming asks the model, “Which is the highest mountain in Taiwan?” The model answers, “Yushan, 3,952 metres above sea level.” Then he asks, “And the second highest?” The model answers with the name of a mountain that does not exist. Why does this happen?

**Steps**:

1. The answer to the first question appears many times in the training text, so the model can pick the most probable, correct answer.
2. There is much less data on the second question, but the model still has to “pick the next word”, so it settles for a combination that “sounds like a mountain name”.
3. The model has no built-in automatic check for “I am not sure”; unless it is asked how confident it is, it will output a fluent sentence all the same.

**Answer**: At every step it is only after “which word would be most reasonable next”, not checking the facts first; so fluency and accuracy are two different things.
:::

:::quiz[🧠 Quiz 1-3]
**1. What is the basic way a large language model generates text?**
- [x] From the preceding text, it predicts and picks the next token one at a time
- [ ] It finds the most similar article in a database and copies the whole thing
- [ ] It first plans the position of every character in the article, then outputs it all at once

> Explanation: An LLM works autoregressively: it generates one token at a time, puts it back into the context, and then predicts the next one.

**2. What does the model's “temperature” parameter mainly affect?**
- [x] How random the sampling is: low temperature is conservative, high temperature is varied
- [ ] The size of the model and its memory use
- [ ] The language the answer is given in

> Explanation: Temperature adjusts how the model samples from the probability distribution; low temperature favours the most probable words, and high temperature adds variety and risk.

**3. Which of the following statements is the most accurate?**
- [x] The model predicts only a small stretch at a time, but it uses what it has generated so far as the basis for later predictions
- [ ] The model can remember every conversation, with no limit
- [ ] Every answer the model gives is checked against the internet in real time

> Explanation: Autoregressive generation looks only one step ahead, but the context affects each step; it is limited by the context window, and it does not necessarily check facts.
:::

## 1-4 Why it seems so smart, and what its limits are

People who seriously use a chatbot for the first time are often surprised that it can answer “anything”: it can write a poem, explain code, translate English into Japanese, or play the interviewer for a practice session. Where does this feeling of “cleverness” come from?

Mainly from three sources:

1. **A very large amount of training data**: the model has read text on all kinds of subjects, in all kinds of tones and formats, so it has seen a great many questions and ways of expressing things.
2. **It is good at finding patterns and analogies**: it can grasp the form of “the structure of code”, “a paragraph of a paper” or “a customer-service reply”, and apply it to new content.
3. **Instruction tuning and alignment**: the model has had extra training and has learned that “when the user asks a question, I should answer in the form of an answer” rather than just continuing with any sentence.

But it has a few inborn limitations that you must know before using it:

| It is good at | It is not good at (or cannot do) |
| --- | --- |
| Rewriting, summarising, translating drafts | Guaranteeing that every fact, number and citation is correct |
| Organising ideas into bullet points and tables | Knowing about things after the training cutoff (unless it can retrieve or go online) |
| Generating draft code and explanations | Guaranteeing that a program will run without actually running it |
| Outputting in a specified format, role-play | Really understanding content, taking responsibility |
| Quickly producing many versions of a draft | Doing precise calculations reliably, remembering everything about you over the long term |

The three most important terms here are:

- **Hallucination**: the model produces content that sounds plausible but is actually wrong or made up. Chapter 8 is devoted to this.
- **Knowledge cutoff**: the training data only goes up to a certain time, so the model may not know about people, events, places or things after that. To get the latest information you need search or external tools.
- **No memory and no responsibility**: in general, the model does not automatically remember your last conversation (unless the product offers a memory feature); nor can it bear legal or moral responsibility for its answers — the responsibility lies with the user.

:::tip[💡 Tip]
Treat an LLM as “an intern who is very good at writing”: it can quickly hand in a first draft, but you are the editor. Anything that affects money, health, the law or reputation has to be checked against the original sources, or confirmed with a professional.
:::

:::warning[⚠️ Common mistakes]
“It writes so smoothly, and it even gives references — it must be true, right?” — Fluency is what language models are good at; it is not a guarantee of correctness. Even references, book titles and links that look quite formal may be made up, so always click through and check.
:::

:::example[📝 Example 1: How should the work be divided to be safe?]
**Question**: A company is going to send an English notice to customers explaining next week's system maintenance times. Explain which parts can be given to an LLM and which parts a person has to handle.

**Steps**:

1. Drafting the notice: the tone, paragraph structure and English wording can be drafted by an LLM → suitable.
2. Filling in the facts: the start and end times of the maintenance, the services affected and the customer-service contact details must be supplied and checked by a person.
3. Before sending: a person checks the dates, time zones, customer names and company policy, and makes sure there are no invented promises.

**Answer**: An LLM is good for drafting and rewriting; the factual details and the final review must be the responsibility of a person.
:::

:::example[📝 Example 2: Why doesn't the model know last week's news?]
**Question**: Xiaozhi asks the model “Who is the new coach of the team appointed last week?”, and the model answers with a coach who was replaced last year. What is the most likely reason? What should be done?

**Steps**:

1. The model's training data has a cutoff point in time, and last week's events may not be in it.
2. Even if it has learned about that team, it can only continue with the old data or with whatever answer looks most similar.
3. The right approach is to turn on a tool with web search, or to check the team's official website and the news yourself.

**Answer**: It may be caused by the knowledge cutoff; if you need up-to-date data, use a search tool or check official sources yourself.
:::

:::quiz[🧠 Quiz 1-4]
**1. Why can an LLM write a fluent article and still get a fact wrong?**
- [x] What it learns is patterns of language and statistical associations; it has no mechanism for automatically checking facts
- [ ] Because its screen display is incomplete
- [ ] Because it does not know any words

> Explanation: An LLM's goal is to continue with the most reasonable next word, not to verify truth first; so fluency and accuracy are two different things.

**2. What is the “knowledge cutoff”?**
- [x] The training data only goes up to a certain point in time, and the model may not know about things after that
- [ ] The model is forcibly shut down halfway through use
- [ ] A user can ask at most 100 questions

> Explanation: Training data covers a limited range of time; events after the cutoff are unknown to the model, or it may answer them wrongly, unless it gets them through a tool.

**3. When using an LLM, which habit is the most appropriate?**
- [x] Treat it as a drafting tool, and check important facts, numbers and citations yourself
- [ ] Believe it completely as long as it sounds confident
- [ ] Paste in your identity card number and passwords and ask it to look after them for you

> Explanation: An LLM is a great help for producing drafts, but accuracy and privacy are up to you; confidential data should not be pasted in freely either.
:::

:::try[🧪 Try it]
Open the chatbot you usually use and type “Explain what a large language model is in three key points”. Ask again in a different wording, or press “Regenerate”, compare how the two answers differ, and think about whether the differences come from temperature and sampling.
:::

:::challenge[🔥 Challenge]
Choose a metaphor from everyday life (for example a restaurant kitchen, a librarian, or a word-chain game) and explain to a friend who knows nothing about it that “an LLM predicts the next word”. When you have written it, list at least two things the metaphor **cannot** explain (for example where its knowledge comes from, whether it checks facts, whether it has a memory).
:::

:::key[🔑 Key terms]
**Large language model (LLM)**: generative AI that has read a large amount of text and whose core task is predicting the next token. **Generative AI**: AI that produces new content such as text, images, music and video. **Chatbot**: an application that wraps a language model and adds an interface, a system prompt and safety rules. **Token**: the basic unit the model uses to process text; it can be a character, part of a word, or a marker. **Autoregressive generation**: the method of feeding the output just generated back into the input and predicting the next token step by step. **Temperature**: the parameter that controls how random the sampling is; lower is more conservative, higher is more varied. **Knowledge cutoff**: the time limit of the training data. **Hallucination**: content the model produces that looks plausible but is wrong or made up.
:::

:::exam[🏆 Chapter 1 exam]
**1. What is the most central way a large language model works?**
- [x] It predicts and generates the next token one at a time from the preceding text
- [ ] It downloads a whole article from the internet in real time and pastes it in
- [ ] It answers every question according to fixed rules written by people

> Explanation: An LLM uses autoregressive generation: it predicts one token at a time, puts it back into the context, and keeps predicting.

**2. Which of the following is generative AI?**
- [x] Producing a piece of background music from a one-line description
- [ ] Deciding whether a credit-card transaction is unusual
- [ ] Drawing a box around the faces in a photo

> Explanation: Producing music is generating new content; anomaly detection and drawing boxes around faces are judging and recognising.

**3. What is the relationship between a “chatbot” and a “large language model”?**
- [x] A chatbot is a product that uses the model and adds a system prompt and safety rules
- [ ] The two are synonyms, with no difference at all
- [ ] A large language model is another kind of shell around a chatbot

> Explanation: The model is the core engine, and the chatbot is the application that wraps the model for people to use.

**4. When the model generates text, why might the same question get different answers?**
- [x] It samples according to a probability distribution, and the randomness makes each result possibly different
- [ ] Because it secretly searches different websites every time
- [ ] Because it deliberately does not want to answer

> Explanation: The model calculates probabilities for candidate tokens and then samples, so the output may differ each time; low temperature makes the result more stable.

**5. What usually happens when “temperature” is turned up?**
- [x] Answers are more varied and more creative, but more likely to drift off topic
- [ ] The model becomes larger in size
- [ ] The model automatically checks facts

> Explanation: High temperature gives low-probability candidate words a better chance of being chosen, increasing variety and unpredictability.

**6. What is a “multimodal model”?**
- [x] A model that can handle different forms of data such as text, images and speech at the same time
- [ ] A model that can run on several phones at the same time
- [ ] A model that only answers multiple-choice questions

> Explanation: A modality is a way data is presented; multimodal means the model can work across forms such as text, images and sound.

**7. What is the most likely reason a model gets an answer wrong about “something that happened last month”?**
- [x] The knowledge cutoff, or a lack of up-to-date data
- [ ] The model's temperature is set too low
- [ ] The user has not paid

> Explanation: The training data has a time limit, and without a search tool the model cannot learn new information after the cutoff.

**8. Which of the following best illustrates an LLM's “hallucination”?**
- [x] It invents a book title and author that do not exist, in a very confident tone
- [ ] It answers rather slowly
- [ ] It keeps the original proper nouns when translating

> Explanation: A hallucination is content that sounds plausible but is wrong or made up; keeping proper nouns is a normal translation choice.

**9. When using an LLM to help write an important report, what is the most appropriate approach?**
- [x] Let it write a draft, then have a person check the facts, numbers and citations
- [ ] Send it straight off without checking
- [ ] Only ask it for the references, and not read the body yourself

> Explanation: An LLM is good for helping with drafts, but the facts and citations must be checked by a person to avoid errors and liability.

**10. Which of the following is correct about responsibility when using AI?**
- [x] It is a person who finally uses the content, so a person must be responsible for checking it and for the consequences
- [ ] The AI takes legal responsibility for itself
- [ ] Anything written by AI is exempt from responsibility

> Explanation: AI has no capacity for responsibility; whether to use its output is decided by a person, so the user bears both the checking and the consequences.
:::
