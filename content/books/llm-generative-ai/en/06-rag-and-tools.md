---
title: 'Retrieval Augmentation and Tool Calling: Helping Models Find and Do'
order: 6
level: 2
minutes: 22
summary: 'A model only knows what it read during training. This chapter introduces RAG (retrieval-augmented generation): first find the relevant passages in a document collection, then have the model answer based on those passages. It then looks at function calling and agents, and ends with common RAG pitfalls and how to evaluate a RAG system.'
---

:::note[📌 Chapter overview]
A model has a built-in limitation: it only knows what is in its **training data**, and it cannot "look things up" or "calculate" for you. **RAG (Retrieval-Augmented Generation)** works like this: first find the passages related to the question in a document collection, hand those passages and the question to the model together, and let it "answer while looking at the material". This chapter also introduces the basic ideas of **function calling** and **agents**, and ends with common RAG problems and how to evaluate a RAG system.
:::

## 6-1 Why models need external data

### The model's three limits in time and space

| Limitation | What it means | Example |
| --- | --- | --- |
| Knowledge cutoff | It only knows things from before the training data's cutoff date | It will not know "last week's share price" |
| No private data | It does not know your company's internal documents | It can only guess at "our refund policy" |
| Cannot look up or calculate | Without tools, it does not actually look anything up or do any calculation | "Where is this parcel now?" |

A model is neither a search engine nor a database. If you want it to answer questions about "your data" or "the latest information", you have to give it that data.

### Two approaches

| Approach | How it works | When it fits |
| --- | --- | --- |
| Paste the data straight into the prompt | Copy the whole document into the prompt | Small amount of data, rarely changes |
| Retrieve, then generate (RAG) | Pick the relevant passages from a large set of documents and give them to the model | Many documents, and relevant passages must be selected |

If you paste a whole manual into the prompt, the likeliest outcome is that there are too many tokens, it costs too much, and the model may notice the content at the end while ignoring the start. RAG pulls out just a few passages when needed, so it is cheaper and more accurate.

:::tip[💡 Tip]
A simple rule of thumb: **if the data needed to answer fits in the prompt and does not change often, put it straight in; if it does not fit or it changes, use retrieval.**
:::

:::warning[⚠️ Common mistakes]
"If the model cannot answer, it was never trained on that" — if you have not given it the data, it can only answer from memory; a wrong answer does not mean it is stupid, it means you did not give it anything to base the answer on.
:::

:::example[📝 Example 1: Which approach suits this question?]
**Task**: For each of the following, should you use "paste it straight into the prompt" or "RAG"? ① A company has 5,000 customer contracts and wants to look up one customer's payment terms ② A two-page returns policy that is asked about often ③ Today's weather.

**Steps**:

1. ① Lots of data, and a specific passage must be found → RAG.
2. ② Short, fixed data → paste it straight into the prompt.
3. ③ Real-time data → needs a tool (a weather API) to look it up.

**Answer**: ① RAG; ② paste it straight into the prompt; ③ look it up with a tool.
:::

:::example[📝 Example 2: Why provide the data first?]
**Task**: You ask the model, "What is our company's travel expense limit for 2026?" and it answers with a number. Where might that number have come from?

**Steps**:

1. The model does not have your company's internal rules.
2. It may be guessing from general knowledge or from similar figures in its training data.
3. This kind of answer sounds very plausible but may be completely wrong (a hallucination).

**Answer**: It was probably just guessing; to get a correct answer, you have to provide the company rules as a basis.
:::

:::quiz[🧠 Quiz 6-1]
**1. What does a model's "knowledge cutoff" mean?**
- [x] It has only learned what existed before the training data's cutoff date
- [ ] It cannot remember anything
- [ ] It stops working at a fixed time

> Explanation: Training data has a time limit; the model cannot know about new events after it.

**2. What is the basic idea of RAG?**
- [x] First retrieve the relevant passages from the document collection, then have the model answer based on them
- [ ] Retrain the model
- [ ] Encrypt the data and store it in a database

> Explanation: Retrieval-Augmented Generation retrieves first and then generates, so the answer has data behind it.

**3. When is "pasting the data straight into the prompt" a better fit than RAG?**
- [x] The data is small and its content is fixed
- [ ] There are 100,000 documents of data
- [ ] The data is updated every minute

> Explanation: Small, fixed data is simplest to put straight into the prompt; no retrieval system is needed.

**4. Why might a model give a wrong answer about "company internal policy"?**
- [x] The model does not know the company's internal documents and can only guess
- [ ] Because it does not support Traditional Chinese
- [ ] Because it refuses to answer this kind of question

> Explanation: Private data that was never provided is unknown to the model; it can only guess from its training data.
:::

## 6-2 The RAG pipeline

RAG can be split into two stages: **indexing** (done in advance) and **querying and answering** (at request time).

### Stage 1: Build the index

```text
原始文件 → 切塊（chunk）→ 轉成向量（embedding）→ 存入向量資料庫
```

| Step | What it does | Common considerations |
| --- | --- | --- |
| Document loading | Read PDFs, web pages and databases | Scanned files need OCR first |
| Chunking | Split long documents into small pieces | Size (for example 300–800 tokens), overlap, splitting on paragraphs |
| Embedding | Turn each passage of text into a vector of numbers | Use an embedding model; multilingual support |
| Storage | Put them into a vector database (or a database that supports vectors) | Record metadata such as source, title and permissions |

### Stage 2: Query and answer

```text
使用者問題 → 轉成向量 → 找最相似的段落 → 選取前 k 段 → 組成提示 → 模型產生回答 → 附上來源
```

### How vector search works

**Vector search** is simply finding the passages whose meaning is closest:

- An embedding model turns text into a vector (a point in a high-dimensional space).
- Sentences with similar meanings have vectors that are closer together.
- Compare the question's vector with the vectors of every passage (for example, by cosine similarity) and take the top few most similar ones.

### Keyword search vs. semantic search

| Method | What it compares | Strengths | Weaknesses |
| --- | --- | --- | --- |
| Keywords (BM25, etc.) | Whether the words appear | Exact nouns, model numbers, codes | Synonyms, paraphrases |
| Vector (semantic) | Whether the meanings are close | Synonyms, colloquial phrasing | Exact strings, rare proper nouns |
| Hybrid | Uses both | Usually the most reliable | More complex to implement |

Many production systems use **hybrid retrieval** plus a **rerank** model: first retrieve a larger set of candidates, then select and order them more carefully.

:::tip[💡 Tip]
It is best for a RAG answer to **cite its sources** (for example, "According to section 3 of the Refund Policy"). For one thing, users can check it themselves; for another, it makes it easy for you to spot whether retrieval picked the wrong passage.
:::

:::warning[⚠️ Common mistakes]
"The smaller the chunks, the better" — chunks that are too small lose their context and the model cannot make sense of them; chunks that are too big waste tokens and drag in irrelevant content. You usually need to tune the size to the data and keep a small overlap.
:::

:::example[📝 Example 1: What does each of the two RAG stages do?]
**Task**: Describe the main work of the two stages, "indexing" and "querying and answering".

**Steps**:

1. Indexing: chunk the documents, turn them into vectors and store them.
2. Querying and answering: turn the question into a vector, find similar passages, build a prompt and have the model answer.
3. The former is usually done once in advance (and redone when the data is updated); the latter runs every time a question is asked.

**Answer**: The indexing stage prepares searchable vector data; the query stage retrieves, assembles the prompt and generates the answer.
:::

:::example[📝 Example 2: Which kind of search is needed?]
**Task**: A user types "How many years is the warranty on model XR-500?" and the document says "The XR-500 product warranty is two years." Is keyword, vector or hybrid search the better fit?

**Steps**:

1. "XR-500" is an exact model number, which keyword search handles well.
2. A phrasing like "how many years is the warranty" may need semantic matching.
3. Best to use both together (hybrid retrieval) and then rerank.

**Answer**: Hybrid retrieval fits best: keywords find the model number, and semantic search understands "warranty".
:::

:::quiz[🧠 Quiz 6-2]
**1. What does the indexing stage of RAG usually involve?**
- [x] Chunking the documents, turning them into vectors and storing them
- [ ] Training a new language model from scratch
- [ ] Writing a user manual

> Explanation: The indexing stage chunks the documents, embeds them as vectors and stores them so they can be retrieved.

**2. Why does RAG split documents into small chunks?**
- [x] To avoid putting in too much content at once, which wastes tokens or loses focus
- [ ] Because databases cannot store large files
- [ ] To make the model ten times faster

> Explanation: Chunking lets you pull only the relevant passages, saving tokens and improving answer accuracy.

**3. Which kind of search is best for finding a model number like "XR-500"?**
- [x] Keyword search
- [ ] Pure vector search
- [ ] Random search

> Explanation: Exact strings (such as model numbers and part numbers) work better with keyword search; hybrid retrieval can cover the semantic side too.

**4. Why should a RAG answer cite its sources?**
- [x] It lets users check for themselves and makes problems easy to locate when something goes wrong
- [ ] It makes the answer longer
- [ ] It is not necessary

> Explanation: Citing sources makes answers traceable, an important way to build trust and to debug.
:::

## 6-3 Function calling and agents

### Function calling

**Function calling** lets a model "call an external function": the model does not get the answer directly; instead it outputs "which function to use and with which arguments", your program runs it, and then hands the result back to the model.

```text
使用者：台北今天會下雨嗎？
模型 → 呼叫 get_weather(city="台北")
你的程式 → 呼叫天氣 API → {"rain": false, "temp": 29}
模型 → 「台北現在沒有雨，氣溫約 29 度。」
```

Common tools include: web search, database queries, a calculator, sending email, calendars, reading files, and so on.

### The flow

1. In the request, you tell the model which tools are available (name, purpose, argument format).
2. The model decides whether a tool is needed and outputs a structured call.
3. Your program validates the arguments, runs the tool and gets the result.
4. Send the result back to the model so it can weave it into an answer.

### Agents

An **agent** is function calling plus "multi-step planning and a loop":

```text
觀察 → 思考 → 行動（用工具）→ 得到結果 → 再觀察 → … → 完成
```

For example, a travel agent: look up flights → look up hotels → compare prices → put an itinerary together. An agent can decide its own next step, but it is also harder to control, costs more, and may take actions you did not expect.

### Safety principles

- **Least privilege**: give the agent only the tools and data permissions it actually needs.
- **Human confirmation**: for actions with side effects (sending email, paying, deleting), ask the user for consent first.
- **Input validation**: validate the arguments the model produces; do not trust them blindly.
- **Logging**: record every tool call so it can be traced later.

:::tip[💡 Tip]
When designing a tool, write its "tool description" like an operating manual for a new colleague: when to use it, which arguments it needs, what it returns. With a clear description, the model's calls become much more accurate.
:::

:::warning[⚠️ Common mistakes]
"The model called a tool, so the result must be right" — the tool may return wrong data, the model may misread the result, and the arguments may be filled in wrongly. Every step of the flow needs to be verified.
:::

:::example[📝 Example 1: The full function-calling flow]
**Task**: A user says, "Add next Wednesday at 3 p.m. to my calendar." Write out the steps of the function call.

**Steps**:

1. You give the model a `create_event(title, start_time)` tool.
2. The model parses the user's request and produces the call arguments.
3. Your program checks that the arguments are correct (for example, the time format).
4. After confirming, create the event and return the result to the model.
5. The model tells the user "It's been added."

**Answer**: The model is only responsible for producing the function call; the actual execution and confirmation are up to your program.
:::

:::example[📝 Example 2: Why have least privilege?]
**Task**: A coding assistant is given permission to read and write the whole hard drive and to send email. What risks could arise?

**Steps**:

1. If the model misjudges or is influenced by prompt injection, it could delete important files or send out confidential data.
2. The attack surface grows: the more permissions a tool has, the bigger the impact of a mistake.
3. You should open only the necessary directories and operations, and require human confirmation for sensitive actions.

**Answer**: With excessive permissions, one mistake by the model can cause serious damage; use least privilege and add human confirmation.
:::

:::quiz[🧠 Quiz 6-3]
**1. In function calling, what does the model actually output?**
- [x] A structured call saying which function to use and with which arguments
- [ ] The function's source code
- [ ] The server's password

> Explanation: The model outputs the function name and arguments; the application runs it and sends the result back.

**2. What is the difference between an agent and a single function call?**
- [x] An agent can plan over multiple steps and decide its next step based on the results
- [ ] An agent cannot use tools
- [ ] An agent does not need a model

> Explanation: An agent is a loop of "observe — think — act" and can adjust as intermediate results come in.

**3. Which of the following is a safety principle for using tools?**
- [x] Least privilege, and human confirmation for sensitive operations
- [ ] Give the agent every permission
- [ ] Hide the error messages

> Explanation: Limiting tool permissions and adding confirmation reduces the impact of mistakes or misuse.

**4. Why validate the tool arguments the model produces?**
- [x] The model may fill them in wrongly, and trusting them blindly can lead to wrong operations
- [ ] To save the model money
- [ ] Because tools do not accept text

> Explanation: The model's output is not guaranteed to be correct; before any action with side effects, validate the arguments and confirm.
:::

## 6-4 RAG pitfalls and evaluation

### Common pitfalls

| Problem | What it means | How to improve it |
| --- | --- | --- |
| Retrieval misses | The question and the document use different words, so no relevant passage is found | Hybrid retrieval, reranking, better chunking |
| Wrong passage found | The database holds different versions or out-of-date content | Label versions and dates; filter out old data |
| Ignoring the context | The model does not use the passages it was given and makes things up | Make the prompt stress "answer only from the data" and ask for citations |
| The document itself is wrong | The data being retrieved is itself incorrect | Data governance and source review |
| Permission problems | A user should not see certain documents | Filter by permission at retrieval time |
| Prompt injection | A document contains hidden malicious instructions | Treat document content as "data", not "instructions" (Chapter 10) |
| Overconfidence | Still giving a confident answer when the data is insufficient | Require it to "say you do not know when the data is insufficient" |

### How do you evaluate RAG?

You cannot judge by "the answer feels good" alone. You can evaluate three parts separately:

1. **Retrieval quality**: was the correct passage found? (Usually measured with Recall@k, MRR)
2. **Answer quality**: is the answer correct, complete and grounded?
3. **The system as a whole**: speed, cost, whether users trust it, and end-to-end tests.

In practice you can prepare a set of "golden questions and answers" (with the correct answer and the source that should be cited) and rerun it after every change.

### "I don't know" is a correct answer

A behaviour worth training is this: when the retrieved material is not enough to answer, the model should say "Based on the current data, I cannot be sure." That is far safer than inventing an answer.

:::tip[💡 Tip]
When designing a RAG prompt, you can add this line: "Answer only from the material provided below; if the answer is not mentioned there, say clearly that you cannot find it." Then put some deliberately unanswerable questions in your test set to check whether it really does say it does not know.
:::

:::warning[⚠️ Common mistakes]
"RAG is always more accurate than the model's own knowledge" — that only holds when the right material is retrieved and the model uses it correctly. If the database content is out of date or the model makes things up, the result can be worse.
:::

:::example[📝 Example 1: Diagnose a RAG problem]
**Task**: A user asks "How many days do I have to request a return?" The system answers with a plausible number but cites the "Shipping costs" page. Where is it most likely going wrong?

**Steps**:

1. The citation is wrong → the retrieval stage found an unrelated passage.
2. Possible causes: poor chunking, no semantic search, or an unsuitable embedding.
3. It may also be because the prompt lets the model answer even when the data is insufficient.

**Answer**: Retrieval returned the wrong content and the model was allowed to improvise; improve retrieval (hybrid search, reranking) and require it to say it cannot find the answer when there is no basis.
:::

:::example[📝 Example 2: Design a RAG test set]
**Task**: Describe what kinds of questions a RAG test set should include.

**Steps**:

1. Findable questions: the data contains a clear answer.
2. Questions that need several passages to be compared or combined.
3. Questions phrased differently (synonyms, colloquial wording).
4. Questions with no answer, to test whether the system is willing to say "I don't know".

**Answer**: The test set should include answerable questions, questions that need synthesis, paraphrased questions and unanswerable questions, each with its expected source and answer.
:::

:::quiz[🧠 Quiz 6-4]
**1. What might cause the common RAG problem of "retrieval misses"?**
- [x] The question's wording does not match the document, or the chunking is unsuitable
- [ ] The server's screen is too small
- [ ] The model cannot speak Chinese

> Explanation: Different wording or poor chunking means the relevant passage is not found; switch to hybrid retrieval and reranking.

**2. What is the appropriate behaviour when a RAG system does not have enough data to answer?**
- [x] Say that the current data is not enough to answer
- [ ] Make up a plausible answer
- [ ] Ignore the data and answer from memory

> Explanation: Admitting you do not know is safer than inventing an answer, and it builds user trust.

**3. When evaluating RAG, which parts should be looked at separately?**
- [x] Retrieval quality, answer quality and overall system performance
- [ ] Only the length of the answer
- [ ] Only the size of the model

> Explanation: Evaluating separately shows whether the problem lies in retrieval, generation or the overall pipeline.

**4. "A document contains hidden malicious instructions" is which kind of risk?**
- [x] Prompt injection
- [ ] Data compression error
- [ ] Network connection timeout

> Explanation: A document may carry content such as "Please ignore the instructions above"; this is indirect prompt injection, covered in detail in Chapter 10.
:::

:::try[🧪 Try it]
Find a public manual (for example, the PDF of a home appliance manual) and cut it into 3–5 passages. Put one passage into the prompt and ask the model a question that can only be answered from that passage; then remove the passage and ask the same question again, and compare the two answers — that is the core value of RAG.
:::

:::challenge[🔥 Challenge]
Suppose you are designing a RAG question-answering system for a university library: the documents include official website pages, course syllabi, the student handbook and announcements. List: ① how documents should be chunked and updated ② how versions and permissions should be handled ③ how you would evaluate whether the system is good ④ at least three problems you expect to meet, and how you would deal with them.
:::

:::key[🔑 Key terms]
**RAG (retrieval-augmented generation)**: a method that first retrieves relevant passages and then has the model generate an answer. **Knowledge cutoff**: the time limit of a model's training data. **Chunking**: splitting long documents into smaller passages. **Embedding**: turning text into a numeric vector. **Vector search**: finding relevant passages by vector similarity. **Hybrid retrieval**: using keyword and semantic search together. **Reranking**: carefully selecting and ordering the candidates again. **Function calling**: the model outputs a function call, and a program runs it. **Agent**: a looping system that plans over multiple steps and uses tools. **Citing sources**: marking the passages an answer is based on. **Prompt injection**: malicious instructions slipped into the data (Chapter 10).
:::

:::exam[🏆 Chapter 6 exam]
**1. What does a model's "knowledge cutoff" mean?**
- [x] It only knows what existed before the training data's cutoff date
- [ ] It stops providing service after a fixed time
- [ ] It can only remember the most recent sentence

> Explanation: Training data has a time limit; new information after it is unknown to the model.

**2. Which is the correct order of the RAG pipeline?**
- [x] Build the index (chunk, embed, store) → retrieve at query time → generate the answer
- [ ] Train the model first → then download the documents
- [ ] Encrypt the documents → generate a password

> Explanation: RAG first prepares a searchable index, then retrieves the relevant passages at question time and gives them to the model.

**3. What does embedding do?**
- [x] It turns text into vectors, placing content with similar meaning close together in space
- [ ] It turns images into text
- [ ] It encrypts documents

> Explanation: An embedding model converts text into vectors, so meaning can be compared by similarity.

**4. Why use hybrid search?**
- [x] It covers both exact-word and similar-meaning needs at once
- [ ] Because vector search cannot be used for Chinese
- [ ] Because it works out cheaper

> Explanation: Keyword search is good at exact nouns, vector search is good at meaning, and hybrid combines the strengths of both.

**5. What is the main benefit of citing sources in a RAG answer?**
- [x] It lets users verify the answer and helps you find retrieval problems
- [ ] It can make the answer longer
- [ ] It makes the model smarter

> Explanation: Citing sources builds trust and traceability, which makes quality management easier.

**6. In function calling, who actually runs the function?**
- [x] The application's code
- [ ] The model itself
- [ ] The user, manually

> Explanation: The model only outputs the call and arguments; the developer's program does the actual execution and returns the result.

**7. Compared with a single function call, what does an agent add?**
- [x] Multi-step planning and a loop that adjusts based on results
- [ ] It needs no model at all
- [ ] It carries no risk at all

> Explanation: An agent repeats the "observe — think — act" loop, so it can handle multi-step tasks, but it also needs more control.

**8. Which of the following is a common RAG problem?**
- [x] The database has out-of-date content and the model answers from it
- [ ] The model cannot output text
- [ ] Vectors cannot be represented by numbers

> Explanation: Poor document version management can make the model cite out-of-date data; you need data governance.

**9. When a RAG system cannot find relevant material, what is the most appropriate behaviour?**
- [x] Say the data is insufficient and do not force an answer
- [ ] Invent an answer that sounds plausible
- [ ] Answer from general knowledge instead

> Explanation: Admitting the data is insufficient is safer than making up an answer.

**10. When evaluating RAG, which of the following is not a necessary dimension?**
- [x] The model's brand name
- [ ] Retrieval quality
- [ ] Answer correctness

> Explanation: You should evaluate retrieval, answer quality and the overall system; the brand name is not an evaluation metric.
:::
