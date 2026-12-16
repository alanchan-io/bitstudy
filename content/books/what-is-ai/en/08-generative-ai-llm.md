---
title: 'Generative AI and Large Language Models'
order: 8
level: 1
minutes: 18
summary: 'Generative AI can write articles, draw pictures and write code. This chapter uses the metaphor of "guessing the next word" to explain how large language models work, why they can hold a conversation, and how to state your instructions (prompts) clearly.'
---

:::note[📌 Chapter overview]
The previous chapters were about “judging” AI: recognising what is in a photo, predicting tomorrow's temperature. This chapter is about another kind: **AI that produces new content**. You will see that the core action of a large language model is actually very simple — guessing the next word — and why it can chat and write code, and why it can say something wrong with a completely straight face.
:::

## 8-1 Generative AI: AI that writes things

The AI in the earlier chapters was mostly making “judgements”:

- Is this photo a cat or a dog? (classification)
- How much rain will fall tomorrow? (prediction)

**Generative AI** is different: its output is **newly produced content**:

| Kind of generative AI | What you give it | What it gives you |
| --- | --- | --- |
| Language models (chat, writing) | A stretch of text or a question | A stretch of new text |
| Image generation | A description | A new image |
| Music generation | Style, description | A stretch of new music |
| Code generation | A description of what you need | A piece of written code |
| Video generation | A description | A clip of video |

The one with the biggest effect on ordinary people is the **large language model (LLM)**, that is, all the different chat AIs. It can write letters, organise information, translate, answer questions, write code, produce tables, and even discuss ideas with you.

To understand it, it is best to be clear about what it really is: **it is not “looking for an answer in a database”; it is “writing out the response one word at a time”.** What does that sentence mean? The next section will reveal it.

By the way, generative AI that draws pictures uses a different method (called a diffusion model), whose principle is different from language models. This book does not go deeper; just know that “generating images and generating text are different kinds of technology”.

:::tip[💡 Tip]
When using generative AI, first be clear whether you want “generation” or “lookup”. To find the exact wording of some regulation, a search or the official website is more reliable; to draft a letter or organise information, generative AI is very useful.
:::

:::warning[⚠️ Common mistakes]
Generative AI is not a search engine. It has no “query the database” step; its answer is “written” following the text patterns it has learned, so it may read as if it were true when in fact it is completely wrong.
:::

:::example[📝 Example 1: Is this generative AI?]
**Task**: Which of the following are applications of generative AI? ① Asking AI to write a leave request for you ② Asking AI to decide whether this photo contains a cat ③ Asking AI to draw a birthday card.

**Steps**:

1. Writing a leave request: producing a stretch of new text → generative AI.
2. Deciding whether a photo contains a cat: this is classification, not generation.
3. Drawing a birthday card: producing a new image → generative AI.

**Answer**: ① and ③ are generative AI; ② is classification.
:::

:::example[📝 Example 2: When should you not use generative AI?]
**Task**: Xiaoming wants to know “how much is the bus fare today”. Should he first ask a chat AI or check the bus operator's official website?

**Steps**:

1. The fare is a fact that changes, and needs the latest data.
2. A chat AI's answer is “written” from the data it learned, and may be out of date or wrong.
3. Checking the official website or searching gives the most accurate information.

**Answer**: Checking the official website first is more reliable; if you need AI's help, use a version that can search the web, and confirm the source.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the biggest characteristic of generative AI?**
- [x] It produces content that did not exist before (text, images, music and so on)
- [ ] It is always smarter than a person
- [ ] It can only do addition

> Explanation: The point of “generative” is “producing new content”; classification or prediction is judging or estimating a number.

**2. What does a large language model mainly produce?**
- [x] Text
- [ ] Video
- [ ] Audio files

> Explanation: A language model's input and output are both text (tokens), and it mainly handles language-related tasks.

**3. Why is “looking up the bus fare” not suited to relying on a chat AI alone?**
- [x] Its answer is written out and may be out of date or wrong; it needs to be checked
- [ ] Because it does not know about buses
- [ ] Because it cannot type Chinese

> Explanation: A chat AI is not a live lookup tool; it writes an answer from what it learned, which may be incorrect. For important facts, check an official source.
:::

## 8-2 What a language model does: guessing the next word

The core task of a large language model is really just one sentence:

**Give it the text so far, and have it guess “what is the most likely next character (word)”.**

Take an example. “The weather is really ____ today”: what do you think comes next? It could be “nice”, “hot”, or “not bad”. Inside a language model, it calculates a score for each “word that might come next”:

| Next word | Score calculated by the model |
| --- | --- |
| nice | 0.42 |
| hot | 0.20 |
| not bad | 0.13 |
| awful | 0.05 |
| the other tens of thousands of words | the remaining score |

It picks one (usually the highest-scoring one, or one chosen at random according to the scores), appends it to the sentence, **then feeds the new sentence back into itself to guess the next word**, and repeats until it is finished.

It is like a chain game: write down the previous word, then think of the next word — that's all. But because the model is very large and has read a huge amount of text, the sentences it “chains” together read like something a person wrote.

Three terms you will meet often:

| Term | In plain words |
| --- | --- |
| **Token** | “A little piece of text” as the model sees it — it may be a character, a word, or a few letters |
| **Parameter** | An adjustable number inside the model (the knob from Chapter 6) |
| **Probability** | The score for each candidate word being chosen |

You might ask: **how does it know what should come next?** Because during training it saw a huge amount of text from the internet (articles, books, web pages, code, conversations). In that text, “the weather is really nice today” appeared many times, so it learned that the probability of “nice” is high. What it learned is not the meaning of “weather”, but the statistics of “which characters often come after which characters”.

There is also a well-known setting called **temperature**: it controls how “adventurous” it is. At low temperature it always picks the safest words and writes in a more formulaic way; at high temperature it picks some rarer words and writes more creatively, but is also more likely to talk nonsense.

:::tip[💡 Tip]
When you feel an AI's answer is too ordinary, you can make your request more specific (for example “in three bullet points, two sentences each”) and it will “chain” in the direction you want.
:::

:::warning[⚠️ Common mistakes]
Don't think a language model has “memorised” what you said or “looked up” the data. It just keeps chaining on from the text in front of it; the clearer the description you give, the closer what it chains will be to what you want.
:::

:::example[📝 Example 1: What is most likely to come next?]
**Task**: “It is raining hard today — remember to take a(n) ____ when you go out.” Which word is the language model most likely to chain on? Why?

**Steps**:

1. The text before mentions “raining hard” and “going out”.
2. In a large amount of text, these two things are often followed by “umbrella”.
3. So the score for “umbrella” will be the highest.

**Answer**: “Umbrella” is the most likely, because it learned from a large amount of text that this situation is often followed by this word.
:::

:::example[📝 Example 2: Why does it get longer and longer?]
**Task**: How does a language model write a whole 500-word article?

**Steps**:

1. First guess the 1st word.
2. Add the 1st word to the front, then guess the 2nd word.
3. Repeat this action until 500 words are written.

**Answer**: It only guesses the next word each time, adds it back on once guessed, and builds up an article word by word.
:::

:::quiz[🧠 Quiz 8-2]
**1. What is the core task of a large language model?**
- [x] Guess the most likely next word, based on the text in front
- [ ] Look up the answer in a database
- [ ] Turn pictures into text

> Explanation: A language model is a “guess the next word” machine, chaining words into sentences one by one.

**2. What is a “token”?**
- [x] A small unit the model uses to process text
- [ ] A kind of computer password
- [ ] A kind of verification code

> Explanation: A token is a small unit of text as the model sees it; it may be a character, a word, or a few letters.

**3. What does a language model's “temperature” setting affect?**
- [x] How boldly it picks rare words, which affects creativity and the chance of errors
- [ ] The temperature of the computer
- [ ] The brightness of the screen

> Explanation: Temperature controls how adventurous the sampling is: low temperature is more conservative, high temperature is more creative but more likely to chain nonsense.
:::

## 8-3 From “chain-game champion” to a chat assistant

A model that only knows “guess the next word” does not chat well at first. You ask “How are you?”, and it may chain on something strange. Later models got some extra training, and only then became like an assistant:

| Stage | What it did | In plain words |
| --- | --- | --- |
| 1. Read a lot of text | Learned from web text “how words chain together” | Like reading a whole library |
| 2. Look at question-and-answer examples | Learned how to answer questions and follow instructions | Like doing many practice questions |
| 3. Human feedback | People rate “which answer is better”, and it adjusts according to the ratings | Like a teacher marking and giving comments |

Stage 3 has a technical name, **RLHF (reinforcement learning from human feedback)**. It sounds complicated, but in plain words it is: **many real people give the model's answers scores, and the model learns to write answers that are more pleasing and more helpful.**

These adjustments make the model better at “chatting”: more polite, more willing to follow instructions, more likely to say “I don't know” (though still fairly rare), and more likely to explain first and then answer.

But remember two things at the same time:

- **It still relies on guessing the next word.** The chatting ability was “tuned in”, not a sudden arrival of consciousness.
- **It can still get things wrong.** Because its job is “writing text that looks plausible”, not “stating correct facts”.

:::tip[💡 Tip]
Think of a chat AI as an “intern who has read a huge number of books and is very good at keeping a conversation going”: very able to write and organise, but it may also make something up about what it doesn't know. Check important content yourself.
:::

:::warning[⚠️ Common mistakes]
“AI sounds very confident” does not mean “what it says is right”. A smooth, confident tone is the result of training with human feedback and has no necessary connection with the content being correct.
:::

:::example[📝 Example 1: Why does the model say “I don't know”?]
**Task**: Why does the same model sometimes say “I'm not sure about that”, and other times confidently answer with something wrong?

**Steps**:

1. It just chains words according to the patterns it learned; it does not necessarily “know” whether it knows.
2. For some questions it saw similar examples in its training data, so it confidently chains on.
3. For some questions it never learned, but it can still write plausible text; that text is not necessarily correct.

**Answer**: It is not answering by “knowing the answer” but by chaining words; so sometimes it confidently states something wrong.
:::

:::example[📝 Example 2: What does human feedback adjust?]
**Task**: For the same question, the model produces two answers, A and B. A real person thinks A is more polite and more helpful. How will this affect the model?

**Steps**:

1. The person gives A a high score and B a low score.
2. The model learns to adjust in the direction of “more like A”.
3. Next time it meets a similar question, it is more likely to write an answer like A.

**Answer**: Human feedback makes the model adjust to answer in a way that better matches people's expectations, such as being more polite and more to the point.
:::

:::quiz[🧠 Quiz 8-3]
**1. Why can a language model become a chat assistant?**
- [x] Besides reading a lot of text, it also looked at question-and-answer examples and adjusted with human feedback
- [ ] It could chat from birth
- [ ] Someone wrote all the possible answers for it

> Explanation: It first learns language patterns, then is adjusted with question-and-answer examples and human feedback, and only then does it understand instructions and answer appropriately.

**2. In plain words, what does RLHF roughly do?**
- [x] Real people score the model's answers, and the model learns to write better
- [ ] Let the computer write programs by itself
- [ ] Save the model to the cloud

> Explanation: The point of RLHF is to use human ratings as feedback to guide the model toward more helpful answers.

**3. Why can AI still be wrong even when it answers very confidently?**
- [x] Its goal is to write plausible text, not to guarantee the facts are correct
- [ ] Because it does it on purpose
- [ ] Because its screen has a problem

> Explanation: The model's core is “chaining words”; a smooth tone and correct content are two different things, so check important information yourself.
:::

## 8-4 Prompts: saying it clearly

To use generative AI well, the most important skill is the **prompt** — the instruction you give it. With the same model, a clearly written prompt makes a big difference to the result.

A good prompt usually contains four elements:

| Element | The question it answers | Example |
| --- | --- | --- |
| **Role** | Who do you want it to answer as? | “You are a primary school teacher” |
| **Task** | What should it do? | “Rewrite this explanation for young children” |
| **Context** | What does it need to know? | “The audience is third-grade students; about 100 words” |
| **Format** | What should the result look like? | “Split into three points, one sentence each” |

Compare:

| A poor prompt | A better prompt |
| --- | --- |
| Write something for me | As a primary school teacher, rewrite “photosynthesis” as a paragraph third-grade children can understand, about 100 words |
| How do I write this | Write an apology letter to a customer explaining why a delivery is one day late; the tone should be professional but not evasive |
| Explain it | Explain “why the sky is blue” in three points, no more than two sentences each, without formulas |

Another very useful trick is **giving an example**: if you want the output in a certain format, just give it a sample, and it will usually follow.

Other good habits:

- **Say it all at once**: how long, for whom, in what format — say it all in one go.
- **Do it in stages**: for something too complicated, ask it to outline first, and write after you confirm.
- **Ask it to explain its reasoning**: have it give its thinking first, so you can see where it went wrong.
- **Ask it to mark uncertainty**: “Please mark the parts you are not sure about; don't fill them in yourself.”

:::tip[💡 Tip]
Think of a prompt as “a complete briefing for a new colleague”: they don't know what you are thinking, nor do they know your customers. The more specific you are, the closer their work will be to what you want.
:::

:::warning[⚠️ Common mistakes]
Don't say “AI is stupid” just because one result was bad. Change the prompt, add context or give an example, and it usually gets much better; but you also have to check its output yourself and not take it all on trust.
:::

:::example[📝 Example 1: Complete the prompt]
**Task**: Rewrite “write a notice for me” into a better prompt.

**Steps**:

1. Role: you are the school's administrative staff.
2. Task: write a notice about school closure on a typhoon day.
3. Context: the audience is parents and students; they need to know there is one day off and when school resumes.
4. Format: a title, body text and three points to note, in a formal, concise tone.

**Answer**: “You are school administrative staff. Please write a notice about school closure due to a typhoon. The audience is parents and students; the content should include the one day off and when school resumes, in a title plus body format with three points to note, in a formal, concise tone.”
:::

:::example[📝 Example 2: Why give an example?]
**Task**: You want AI to turn a pile of data into a table of “date | item | amount”. Why is giving it a sample row so effective?

**Steps**:

1. Describing a format in words easily introduces differences.
2. Give it a row in the correct format directly, and the model will “chain” on following it.
3. So the output will better match the format you want.

**Answer**: Because the model is good at imitating examples; given an example, it knows what format to output in.
:::

:::quiz[🧠 Quiz 8-4]
**1. A good prompt usually contains which four things?**
- [x] Role, task, context, format
- [ ] Date, time, place, weather
- [ ] Name, phone number, address, email

> Explanation: Role, task, context and format let the model know clearly who it is, what to do, what limits there are, and how to present the result.

**2. Why is “giving an example” a useful trick?**
- [x] The model is good at imitating and will output a similar format to the example
- [ ] The model likes reading trivia
- [ ] It makes the model run faster

> Explanation: Giving a sample lets the model know the format and style you want, reducing misunderstanding.

**3. What is wrong with a prompt like “write something for me”?**
- [x] There is too little information: the model doesn't know what to write, for whom, or how long
- [ ] It is too long
- [ ] It uses English

> Explanation: A prompt that is too vague leaves the model guessing, and the result is usually unusable; adding role, task, context and format makes it much better.
:::

:::try[🧪 Try it]
Ask AI the same question twice: the first time only ask “What is photosynthesis?”; the second time add “As a third-grade primary school teacher, explain in three simple sentences, no more than 100 words”. Compare the difference between the two answers.
:::

:::challenge[🔥 Challenge]
Write a prompt asking AI to plan “a three-day trip to Taipei” for you: include role, task, context (budget, number of people, the kind of places you want to go) and format (morning, afternoon and evening for each day). Write down your prompt together with the result you get.
:::

:::key[🔑 Key terms]
**Generative AI**: AI that produces new content (text, images, music and so on). **Large language model (LLM)**: a model trained on a large amount of text that can chain words together and write. **Token**: a small unit the model uses to process text. **Temperature**: a setting controlling how adventurous the model is when choosing words. **RLHF**: a training method that adjusts the model's answers using human feedback. **Prompt**: the instruction you give the model. **Context**: the range of text the model can currently see.
:::

:::exam[🏆 Chapter 8 exam]
**1. What is the biggest difference between generative AI and classification AI?**
- [x] Generative AI produces new content; classification AI decides which class something belongs to
- [ ] Generative AI does not use a computer
- [ ] Classification AI is more expensive

> Explanation: The biggest difference is the output: one is “producing new content”, the other is “giving a class”.

**2. What is the core task of a large language model?**
- [x] Guess the most likely next word, based on the text in front
- [ ] Find the answer in a database
- [ ] Turn sound into text

> Explanation: A language model guesses the next word one by one, chaining them into sentences and articles.

**3. What is a “token”?**
- [x] A small unit the model uses to process text
- [ ] A kind of password
- [ ] A kind of plug

> Explanation: A token is a unit of text as the model sees it; it may be a character, a word or a few letters.

**4. Why can a language model write fluent sentences?**
- [x] It learned from a large amount of text “which words often come after which words”
- [ ] Because it has read a dictionary
- [ ] Because it has human emotions

> Explanation: What the model learned is the statistical relationships between pieces of text, so it can chain fluent sentences.

**5. What does human feedback (RLHF) adjust?**
- [x] It makes the model produce answers that better match people's expectations
- [ ] It makes the model smaller
- [ ] It lets the model run without electricity

> Explanation: Human ratings can guide the model to adjust in a more useful and more polite direction.

**6. What are the four elements of a prompt?**
- [x] Role, task, context, format
- [ ] Sorry, thank you, excuse me, please
- [ ] Morning, noon, evening, midnight

> Explanation: Stating role, task, context and format clearly is the most practical prompting skill.

**7. Why is a chat AI's answer said to be “very confident but wrong”?**
- [x] It writes plausible text, which does not mean the facts are correct
- [ ] Because it deliberately deceives people
- [ ] Because it has run out of power

> Explanation: The model's core is chaining words; a smooth tone and correct content are two different things.

**8. Why is the prompt “write something for me” not good?**
- [x] There is too little information: the model doesn't know what to write, for whom, or how long
- [ ] It is too long
- [ ] It does not use English

> Explanation: Without role, task, context and format, the model can only guess; once these are filled in, the result is much better.

**9. Why does “giving an example” work for generative AI?**
- [x] The model is good at imitating and will output something in a similar form to the example
- [ ] Because it likes collecting examples
- [ ] Because examples make the model bigger

> Explanation: The model continues the style and format of the example given, so giving an example reduces error.

**10. When should you use a search or check official information rather than ask a chat AI?**
- [x] When you need the latest, correct facts or regulations
- [ ] When you want to write a draft
- [ ] When you want to organise your own notes

> Explanation: When accurate facts are needed, check official information or search; generative AI can help draft and organise, but its content needs to be checked.
:::
