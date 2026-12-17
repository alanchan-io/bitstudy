---
title: 'Prompt Engineering: Saying What You Want Clearly'
order: 5
level: 2
minutes: 24
summary: 'The same model gives one person nonsense and another a great answer. This chapter lays out the basics of prompt engineering: describing the task, giving background and examples, designing system prompts and multi-turn conversations, and finally making output formats stable and results verifiable.'
---

:::note[📌 Chapter overview]
A **prompt** is all the text you give the model. The model cannot see the goal in your head; it can only guess from the words you write down. **Prompt engineering** is no secret spell — it is the practice of saying what you want clearly: role and task, background information, output format, constraints, plus suitable examples and reasoning steps. This chapter walks you through a reusable workflow for writing prompts.
:::

## 5-1 What goes into a good prompt

### Start with a counter-example

```text
幫我寫一封 email
```

The model can only guess: to whom? about what? in what tone? how long? The result is often not what you wanted, and you may keep "retrying until it is good enough" — unreliable and time-consuming.

### The five elements

A good prompt usually answers these five questions:

| Element | Question | Example |
| --- | --- | --- |
| Role | Whose point of view should it take? | "You are a librarian" |
| Task | What exactly should it do? | "Summarise the passage below in three key points" |
| Background | What context or constraints apply? | "The readers are junior-high students; avoid technical jargon" |
| Input | The material to work on | Paste the original text |
| Output | What format, and how long? | "Use bullet points, no more than 25 words each, and finish with a one-sentence summary" |

Putting it together:

```text
你是一位樂於助人的高中老師（角色）。
請把下面這段文章整理成三個重點（任務）。
讀者是國中生，請用他們懂的詞彙，不要超過 120 字（背景與限制）。
格式：每個重點一行，以「1.」「2.」「3.」開頭，最後一行是「總結：…」（輸出格式）。

文章：
<貼上文章>
```

### Specific beats decorative

| Less specific | More specific |
| --- | --- |
| Make it "a bit better" | "150 words, formal tone, no abbreviations" |
| "A bit shorter" | "Within 500 words; keep only the conclusion and three arguments" |
| "Translate it for me" | "Translate into English; keep proper nouns in the original; use American spelling" |
| "Analyse this data" | "Find the three months with the highest month-on-month revenue growth and list the figures" |

Specific requirements give the model a clear target and let you judge whether the answer is good.

:::tip[💡 Tip]
Before writing a prompt, say to yourself in one sentence what "success" looks like. If that sentence is hard to say, your desired result is not clear enough yet; write it down first, then turn it into a prompt.
:::

:::warning[⚠️ Common mistakes]
"The longer the prompt, the better" — no. Length is not the point; **clarity and specificity** are. Piling lots of irrelevant material into a long prompt actually dilutes the information you want.
:::

:::example[📝 Example 1: Strengthen this prompt]
**Task**: Rewrite "write me a leave-of-absence letter" as a more complete prompt containing at least four elements: role, task, background and output format.

**Steps**:

1. Role: an assistant who helps write formal letters.
2. Task: write a leave-of-absence letter.
3. Background: three days off, for family matters, addressed to a direct manager.
4. Output: formal written style, 150–200 words, including a subject line, the leave dates and a handover plan.

**Answer**: For example: "You are a careful administrative assistant. Please write a letter to my direct manager asking for leave. I will be away for three days (10–12 May) for family matters, and I will explain my work handover in the letter. Use formal written English, 150–200 words, and include a subject line and the dates."
:::

:::example[📝 Example 2: Why specify an output format?]
**Task**: Xiaoming says: "Isn't it better to leave the format open so the model can be creative?" What is wrong with this?

**Steps**:

1. Free-form results may differ every time and are hard to reuse.
2. If downstream code has to parse the result (for example CSV or JSON), an inconsistent format will break it.
3. Specifying a format reduces variance and makes checking easy.

**Answer**: An answer with no specified format is hard to reuse and hard to process automatically; a clear format makes results stable and verifiable.
:::

:::quiz[🧠 Quiz 5-1]
**1. Which of the following elements does a good prompt usually NOT include?**
- [x] The model's private internal training data
- [ ] A description of the task
- [ ] A requirement for the output format

> Explanation: A good prompt includes role, task, background, input and output format; the model's private data is not part of a prompt.

**2. Which of the following instructions is more specific?**
- [x] "Write a three-day leave request in 150–200 words, formal tone"
- [ ] "Write a better letter"
- [ ] "Sort this out for me"

> Explanation: Specific requirements give a word count, tone, subject and constraints, so they are easier to act on.

**3. Why is it important to give background in a prompt?**
- [x] The model can only see the information you provide; background lets it respond appropriately
- [ ] Background makes the model faster
- [ ] Background can replace the output format

> Explanation: The model cannot read minds; you need to supply the audience, situation and constraints.

**4. What is the main problem with an inconsistent output format?**
- [x] Results are hard to reuse, and hard to check or hand to a program
- [ ] The model will refuse to answer
- [ ] It causes data leaks

> Explanation: Specifying a format makes output stable and easy to compare and automate.
:::

## 5-2 Examples and step-by-step reasoning

### Zero-shot, one-shot, few-shot

| Name | Meaning | Example |
| --- | --- | --- |
| Zero-shot | Give no examples; just ask | "Translate this sentence into English" |
| One-shot | Give one example | "Example: … → …. Now translate: …" |
| Few-shot | Give a few examples | Give 3–5 input–output examples |

**The benefit of few-shot** is that the model sees directly the format and style you want, without a long explanation. For example:

```text
把句子分成「正面／負面／中性」：

句子：這家店的服務很棒   分類：正面
句子：等了一個小時才上菜 分類：負面
句子：餐點普通，價格合理 分類：中性

句子：包裝有點破損，但商品本身沒有問題 分類：
```

### Step-by-step reasoning (Chain-of-Thought)

For problems that need reasoning (maths, logic, multi-step calculation), asking the model to "write out the steps first, then give the answer" is often more accurate than asking for the answer directly. Common phrases:

- "Please list the calculation steps one by one, then give the final answer."
- "First list the known conditions, then explain the reasoning."
- "Do not give only the answer."

Why does it help? Because the model generates tokens step by step: producing the "intermediate steps" first gives the later answer more context, so it is less likely to skip a crucial step.

### But be careful

- The reasoning the model writes down **does not necessarily reflect its actual internal computation**, and may rationalise a wrong answer.
- For simple factual questions, forcing it to "think carefully" is not always better and may use more tokens.
- For tasks where correctness matters, still check the working yourself or use tools.

:::tip[💡 Tip]
To keep the output format stable, giving 2–3 examples is often more effective than writing ten lines of instructions. Especially for tasks like classification, field extraction or sentence rewriting, examples are the best specification.
:::

:::warning[⚠️ Common mistakes]
"The model wrote a long chain of reasoning, so the answer must be right" — the reasoning text may sound plausible while the conclusion is still wrong. Important numbers or facts need to be checked separately.
:::

:::example[📝 Example 1: Design a few-shot prompt]
**Task**: Design a few-shot prompt with two examples for "translate product names into English, keeping brand names".

**Steps**:

1. State the task first.
2. Give example one: input → output.
3. Give example two: input → output, specifically showing that brand names are not translated.
4. Then put the input to be processed.

**Answer**:

```text
請把商品名稱翻成英文，品牌名保留原文：
鞋帶 → Shoelaces
Sony 降噪耳機 → Sony Noise-Cancelling Headphones
輸入：小米行動電源 20000mAh
```
:::

:::example[📝 Example 2: Why does step-by-step reasoning help?]
**Task**: Why is asking the model to "list the steps first, then calculate the answer" usually more accurate than asking directly, for a multi-step calculation?

**Steps**:

1. The model generates one token at a time; what comes later depends on what came before.
2. Writing the intermediate steps first puts the calculation into the context.
3. When it later computes the answer, it can refer to these intermediate results, reducing skipped steps.

**Answer**: Step-by-step output makes intermediate results part of the context for what follows, reducing errors from simply guessing the answer.
:::

:::quiz[🧠 Quiz 5-2]
**1. What is a few-shot prompt?**
- [x] A prompt that gives a small number of input–output examples
- [ ] A prompt written very briefly
- [ ] A prompt that gives the model no data at all

> Explanation: Few-shot gives 3–5 examples so the model learns the desired format and style.

**2. For questions requiring multi-step reasoning, which prompting approach is usually more accurate?**
- [x] Ask the model to write the steps before giving the answer
- [ ] Give only the final answer
- [ ] Tell the model not to explain

> Explanation: Step-by-step output puts intermediate results into the context, lowering the chance of skipped-step errors.

**3. Which of the following is a caution when using chain-of-thought?**
- [x] The written reasoning may not truly reflect the model's internal computation, so the conclusion still needs checking
- [ ] As long as the reasoning is long, the answer must be right
- [ ] It makes the model unable to answer questions

> Explanation: The model's written reasoning may just be a rationalisation; important numbers should still be checked by hand.

**4. What is the benefit of few-shot prompting for classification tasks?**
- [x] It shows the categories and format clearly through examples
- [ ] It lets you omit the task description completely
- [ ] It makes the model search the web automatically

> Explanation: Examples give the format and decision criteria, which is easier for the model to grasp than a long explanation.
:::

## 5-3 System prompts and conversation design

### Three roles

Many chat APIs split messages into three roles:

| Role | Function | Who writes it |
| --- | --- | --- |
| system | Sets overall behaviour, identity and rules | The application developer |
| user | The user's message | The user |
| assistant | The model's reply | Generated by the model |

```json
[
  {"role": "system", "content": "你是一位大學圖書館的線上館員，回答要簡潔有禮。"},
  {"role": "user", "content": "請問如何續借書籍？"},
  {"role": "assistant", "content": "你可以登入館藏系統…"},
  {"role": "user", "content": "如果我忘記密碼呢？"}
]
```

**The system prompt** is especially important: it defines who the model "is" in this application, what it may do and what it may not do. The same model with different system prompts becomes two different products.

### Some principles for conversation design

1. **One topic at a time**: mixing several unrelated requests makes it easy to miss one.
2. **Converge first, then expand**: have the model propose an outline first, and only expand details after the direction is confirmed.
3. **Admit uncertainty**: when unsure, offer options or ask back instead of forcing an answer.
4. **Reveal assumptions**: ask the model to write out its assumptions so misunderstandings show up early.
5. **Refine over multiple turns**: split a large task into several rounds, checking each before moving on.

### Managing context in multi-turn conversations

A chatbot resends the conversation history to the model (Chapter 2). The longer the conversation, the more tokens it uses, the higher the cost, and it may exceed the context window. What you can do:

- Now and then, summarise the key points so far and start a new conversation.
- Put fixed rules in the system prompt so they do not need repeating every turn.
- Send only the attachment content that is necessary at each point.

:::tip[💡 Tip]
When starting a new conversation, summarise the earlier conclusions in 5–10 lines and paste it at the top of the new conversation: "These are the earlier conclusions; please continue from them…". That uses fewer tokens than carrying the whole history and is clearer too.
:::

:::warning[⚠️ Common mistakes]
"The longer the conversation, the better it knows me" — not necessarily. A long conversation can bury the key points, or get truncated. Put important rules and settings in the system prompt or state them clearly at the start.
:::

:::example[📝 Example 1: Write a system prompt]
**Task**: You are building a "restaurant ordering bot". List what its system prompt should contain.

**Steps**:

1. Identity: the restaurant's online ordering assistant.
2. What it may do: answer menu questions, help place orders, calculate the total.
3. What it may not do: answer questions unrelated to ordering; give medical or legal advice.
4. Tone: polite and concise.
5. When unsure: ask the customer to check with a member of staff.

**Answer**: A system prompt that clearly defines the role, scope of functions, limits and tone is enough.
:::

:::example[📝 Example 2: Why do multi-turn conversations get expensive?]
**Task**: A chat app sends the entire conversation history to the model on every turn. After 100 turns, what happens to the cost?

**Steps**:

1. The input sent on each turn contains more and more tokens.
2. Output tokens are billed too, and the longer the context, the higher the input cost of each request.
3. Added up, total cost rises quickly, and may exceed the context window.

**Answer**: Each turn's input keeps growing, so cost and latency both rise; you need summarisation or truncation.
:::

:::quiz[🧠 Quiz 5-3]
**1. What is the main purpose of the system message?**
- [x] To set the model's overall behaviour and rules in the application
- [ ] To store the user's password
- [ ] To set the styling of the website

> Explanation: A system prompt defines the role and rules; it is the developer's main tool for controlling the model's behaviour.

**2. Why is it recommended to split a big task into multiple rounds of conversation?**
- [x] So you can check and correct each part, reducing the chance of a big error at once
- [ ] Because the model can only reply with one sentence at a time
- [ ] Because multiple turns are cheaper

> Explanation: Working step by step lets you spot misunderstandings early and adjust direction, improving the final quality.

**3. What problems can a long conversation cause?**
- [x] Token cost rises, and key points may get buried or truncated
- [ ] The model upgrades itself automatically
- [ ] The model remembers more, so it gets smarter

> Explanation: The longer the context, the more expensive it is, and it may exceed the window or cause early key points to be ignored.

**4. Which of the following saves tokens in a multi-turn conversation?**
- [x] Summarise the earlier key points, then start a new conversation
- [ ] Paste the whole document three times every turn
- [ ] Delete the system prompt

> Explanation: Replacing long history with a summary keeps the key points and reduces token use.
:::

## 5-4 Making output stable and verifiable

### Specify the output format

Common approaches include asking for JSON, a table, bullet points or specific tags. For example:

```text
請只輸出 JSON，不要加任何說明文字。
格式：
{"name": "...", "sentiment": "positive|negative|neutral", "reason": "..."}
```

Many APIs also provide a "structured output" feature, which guarantees directly that the output matches a given JSON schema — more reliable than relying on instructions alone.

### Split the steps: plan first, then execute

For complex tasks, ask the model to produce a plan first and then carry it out:

```text
步驟 1：先列出這份需求的重點與待確認問題（不要開始寫）。
步驟 2：我確認後，你再寫出完整方案。
```

This avoids the model writing a huge amount at once and drifting off course.

### Check and retry

- After generation, check the format with code (for example parsing JSON).
- If it does not conform, prompt again and include the error message: "Your last output had this error; please fix it."
- For important content, check it with rules or another model (for example verifying citations, checking numbers).

### Guarding against prompt injection (preview)

If the prompt contains text from the web or from users (such as web page content), that text may also carry "ignore the previous instructions" (prompt injection). Chapter 10 discusses this in detail; for now, remember: **do not treat external content directly as instructions**.

:::tip[💡 Tip]
For tasks that need to be repeated at scale (for example processing 500 reviews every week), finalise the prompt, check 20 items by hand, and only then run the whole batch. Record the prompt version you used so you can compare if something goes wrong.
:::

:::warning[⚠️ Common mistakes]
"The model said it produced JSON, but nobody validated the format" — the program then crashes on a parse error. Always validate the output (for example with `json.loads()`) and have a retry-on-failure path ready.
:::

:::example[📝 Example 1: Write a prompt asking for JSON]
**Task**: Write a prompt asking the model to extract from a product review: sentiment (positive / negative / neutral) and the problem mentioned (null if none).

**Steps**:

1. State the task and the input.
2. Specify the output format: JSON only, with field names and types.
3. Include an example, and say not to output extra text.

**Answer**:

```text
請從下列評論擷取資訊，只輸出 JSON，不要其他文字。
格式：{"sentiment": "positive|negative|neutral", "issue": "字串或 null"}
評論：這支手機續航很棒，但相機在夜拍時很模糊。
```
:::

:::example[📝 Example 2: Why validate the output?]
**Task**: A system passes the model's text straight into `json.loads()`, and occasionally an exception occurs. Where could the problem be, and how could it be improved?

**Steps**:

1. The model may add explanatory text, use smart quotes, or leave a trailing comma, producing invalid JSON.
2. You can constrain it more strictly in the prompt, or use the API's structured output feature.
3. The program should have error handling and a retry mechanism.

**Answer**: The model's output format is not always reliable; use stricter prompts or structured output, and handle exceptions and retries in the program.
:::

:::quiz[🧠 Quiz 5-4]
**1. What is the benefit of "structured output"?**
- [x] It guarantees the output matches the specified JSON format
- [ ] It makes the model's answers longer
- [ ] It can replace all prompts

> Explanation: With structured output the API guarantees the format, reducing the chance of parse failures.

**2. Why does "plan first, then execute" help?**
- [x] Confirming the direction first avoids producing a result that misses the requirements
- [ ] It uses fewer tokens
- [ ] The model can no longer make mistakes

> Explanation: Looking at the outline and assumptions first lets you correct things early before running the full task.

**3. What is the best thing to do when JSON returned by the model fails to parse?**
- [x] Add error handling and retry, or switch to structured output
- [ ] Execute it directly with `eval()`
- [ ] Ignore the error and carry on
- [ ] Post the error message online

> Explanation: The program must handle malformed output; when retrying, you can give the model the error message to fix, or use structured output.

**4. Why should you not treat external web page content directly as instructions?**
- [x] External content may carry prompt injection, tricking the model into ignoring its original instructions
- [ ] Because external content is inaccurate
- [ ] Because web page text gets truncated

> Explanation: Prompt injection turns data into instructions, creating security risks; treat external material as data (Chapter 10).
:::

:::try[🧪 Try it]
Take a question you would normally ask a chatbot and rewrite it using this chapter's five elements (role, task, background, input, output format). Then ask the original and the rewritten version, and compare the two answers. Which one is closer to what you really wanted?
:::

:::challenge[🔥 Challenge]
Design a prompt workflow for a "meeting notes organiser": the input is a speech-to-text transcript (possibly long and messy). The output must contain three columns — "Decisions", "Action items (owner + deadline)" and "Open questions" — in a Markdown table. Write the full prompt and explain how you would verify that the output is correct.
:::

:::key[🔑 Key terms]
**Prompt**: all the text given to the model. **Prompt engineering**: the practice of designing prompts to get stable, useful output. **Zero-shot / one-shot / few-shot**: prompting approaches classed by whether examples are provided. **Chain-of-Thought (step-by-step reasoning)**: asking the model to write out reasoning steps before giving the answer. **system / user / assistant**: the three message roles in chat APIs. **System prompt**: a prompt that sets the model's overall behaviour and rules. **Structured output**: a technique that makes the output conform to a specified format (such as JSON). **Prompt injection**: external content carrying instructions that lead the model away from its original instructions (covered in detail in Chapter 10).
:::

:::exam[🏆 Chapter 5 exam]
**1. Which set of elements does a good prompt usually include?**
- [x] Role, task, background, input and output format
- [ ] Passwords, account names and keys
- [ ] Server IP addresses and ports

> Explanation: These five elements make the request clear and specific, improving how usable the output is.

**2. What does a few-shot prompt mean?**
- [x] Providing a small number of examples in the prompt
- [ ] Writing the prompt extremely briefly
- [ ] Using several models

> Explanation: Few-shot uses examples to show the desired input–output format and style.

**3. Why is the model asked to write the steps first for multi-step reasoning questions?**
- [x] Once intermediate steps enter the context, later answers have more to build on
- [ ] More steps means it is smarter
- [ ] It makes the model quieter

> Explanation: Step-by-step output makes intermediate results part of the context for later generation, reducing skipped-step errors.

**4. What is the role of the system message?**
- [x] It defines the model's overall behaviour and rules in the application
- [ ] It stores the chat log
- [ ] It calculates the bill

> Explanation: The system prompt is set by the developer to control role, tone and limits.

**5. What effect does a long conversation have on cost?**
- [x] Input tokens accumulate each turn, so cost rises
- [ ] It has no effect
- [ ] Cost goes down

> Explanation: Chat resends the history; the longer it is, the more input tokens, and both cost and latency rise.

**6. What is the benefit of the "plan first, then execute" prompting strategy?**
- [x] Confirm the overall direction first, then expand the details, reducing drift
- [ ] You do not need to give a task description
- [ ] The model saves its work automatically

> Explanation: Producing a plan first lets a person check the direction before full execution.

**7. Which of the following is correct about structured output?**
- [x] Using an API's structured output guarantees conformance to the specified format
- [ ] It can only rely on the model's free-form output
- [ ] JSON cannot be used

> Explanation: The structured output feature guarantees schema conformance at the system level, reducing parsing problems.

**8. Why validate the model's output with code?**
- [x] The model may output invalid formatting, causing downstream processing to fail
- [ ] Because the model does not know what it is doing
- [ ] To make the answer longer

> Explanation: Even with a clear prompt, output may still go wrong; you must validate and handle exceptions.

**9. Which of the following is the least specific?**
- [x] "Make it a bit better for me"
- [ ] "Write a leave request in under 150 words, formal tone"
- [ ] "List three key points, no more than 25 words each"

> Explanation: "A bit better" gives no standard, so the model has no way to tell what you want.

**10. In a multi-turn conversation, which approach saves more tokens?**
- [x] Summarise earlier conclusions and continue in a new conversation
- [ ] Paste the full history and attachments every turn
- [ ] Delete all system prompts

> Explanation: A summary keeps the key points and shortens the input, and also avoids exceeding the context window.
:::
