---
title: 'Memory and Context: What an Agent Remembers'
order: 4
level: 3
minutes: 24
summary: 'Starting from the physical limits of the context window, distinguish short-term memory, long-term memory, and external storage, explain how retrieval-augmented generation (RAG) and summarization/compaction let an agent handle vast knowledge with a finite window, and confront the risks of stale, conflicting, and private memory.'
---

:::note[📌 Chapter Highlights]
The loop and tools discussed in the previous two chapters both depend on an invisible resource: **context**. Everything the model can see when it thinks is whatever text is currently packed into the window — conversation history, tool returns, and the system prompt. But the window is finite; once a task grows long and data piles up, it easily runs out of room or "forgets what came before." This chapter helps you understand: why the context window is not enough, what layers an agent's memory can be divided into, how to break through with retrieval-augmented generation (RAG) and summarization/compaction, and what trouble arises when an agent remembers too much, too old, or too messy information. When you finish, you will be able to plan a clear memory architecture for a long-running agent.
:::

## 4-1 Why the Context Window Is Not Enough

Every time a large language model replies, there is a limit to what it can "see"; that limit is called the **context window**. Measured in tokens, it covers the system prompt, user messages, the model's own replies, tool definitions, and every tool return along the way. The more content in the window, the more complex the information the model must process, and the higher the cost and latency.

Window sizes have grown in recent years, but "a bigger window" does not mean "the memory problem disappears," for at least three reasons:

| Limitation | Explanation | Impact on agents |
| --- | --- | --- |
| **Capacity is still finite** | However large a window is, it has a ceiling; long documents and many rounds of tool returns fill it quickly | Once exceeded, old content must be discarded, possibly dropping key premises |
| **Cost grows with length** | Resending all history every round drives token spending up linearly | The longer the loop, the more expensive, especially with multiple agents |
| **Attention gets diluted** | With long content, the model tends to overlook mid-stream details or confuse similar pieces of information | Something written right in the window can still seem "unseen" or "misremembered" |

The third point is often underestimated and is sometimes called "**lost in the middle**": the model grasps information at the beginning and end better, while content buried in the middle of a long context is easily skipped. In other words, stuffing everything in does not mean the model actually uses it all.

For an agent this problem is more severe than for a chatbot, because **every round of tool returns keeps piling into the window**:

- A single database query may bring back dozens of records;
- Reading a file may add thousands of words at once;
- A dozen loop steps can easily accumulate Observations dozens of times larger than the original question.

Left unmanaged, the window soon bursts with noise and the model can no longer see "what the user actually wants."

So when designing an agent, instead of asking "how big is the window," ask "**what information does this round truly need?**" That question leads to the answers in the next two sections: layer the memory, and put only currently relevant content into the window.

:::tip[💡 Tip]
When estimating a budget, do not look only at the "maximum window" figure; reserve plenty of room in every round for output and tool returns. A rough split into three parts works well: fixed cost (system prompt + tool definitions), history cost (conversation and executed steps), and flexible cost (this round's tool returns and final answer). Reserve ample margin for the flexible cost first, then decide how much history to keep.
:::

:::warning[⚠️ Common Mistake]
Assuming "the bigger the window, the less you need to organize context." In reality, packing in irrelevant content not only costs money but also lowers accuracy: when similar dates, order numbers, or names are mixed together, the model is more prone to mixing them up. Rather than keeping everything, **actively select and trim** — "being able to fit" does not mean "belonging there."
:::

:::example[📝 Example 1: Calculate a Round's Context Budget]
**Question**: An agent's system prompt and tool definitions total about 2,000 tokens, and it has accumulated 18 rounds of conversation and tool returns totaling 40,000 tokens. This round it needs to read a contract of about 12,000 tokens and produce a summary of about 1,000 tokens. If the window ceiling is 64,000 tokens, how much space remains? If history is left untouched, what happens when the next round reads another document of the same size?

**Steps**:

1. Fixed cost: 2,000 tokens.
2. History cost: 40,000 tokens.
3. Added this round: contract 12,000 + answer 1,000 = 13,000 tokens.
4. Total: 2,000 + 40,000 + 13,000 = 55,000 tokens, leaving 9,000 out of 64,000.

**Answer**: 9,000 tokens remain this round. But if the next round reads another 12,000-token document, the total reaches about 67,000, exceeding the ceiling and requiring content to be dropped or an error to be raised; and even if it barely fits, the 40,000 tokens of old history will dilute attention and drive up cost. The better approach is to compress or excerpt the old history first (see Section 4-3) and load only the passages of the document relevant to the task.
:::

:::example[📝 Example 2: Find Context That Was "Packed In but Not Used"]
**Question**: A customer service agent, on round 20 of a conversation, is asked "what was the order number I just gave you?" and answers incorrectly. Inspection shows the number is indeed in the window, but buried under the full product catalog repeatedly pasted in the previous nineteen rounds. Analyze the cause and suggest improvements.

**Steps**:

1. The key information (the order number) is in the window, but surrounded by large amounts of irrelevant, repeated content.
2. The product catalog is a tool return kept verbatim every round; it is data that can be compressed or externalized.
3. The remedy is not "use a bigger window," but reduce noise and highlight what matters.

**Answer**: This is a classic case of attention dilution and a noisy context. A three-pronged improvement works: (1) keep only task-relevant fields from tool returns and store the full catalog externally, retrieving it on demand; (2) summarize older rounds, retaining only "confirmed facts" such as the order number and customer intent; (3) organize key fields into a structured "current state" placed toward the end of the prompt. This makes the number clearly visible and avoids paying for an irrelevant catalog.
:::

:::quiz[🧠 Quiz 4-1]
**1. What does the "context window" encompass?**
- [x] All content currently visible to the model: system prompt, conversation history, tool definitions, and tool returns
- [ ] Only the user's most recent sentence
- [ ] The sum of all files on the hard drive

> Explanation: The window includes all text the model sees in a round, and each tool step an agent executes keeps accumulating returns in it.

**2. Why does "a bigger window" still not fully solve the memory problem?**
- [x] Capacity is still finite, cost rises with length, and too much content dilutes attention
- [ ] Because the model cannot read Chinese
- [ ] Because tool definitions cannot exceed one line

> Explanation: Even if it fits, long contexts are costlier and slower, and mid-stream information tends to be overlooked (lost in the middle), so active management is needed.

**3. Which measure best alleviates the problem of context being flooded by tool returns in an agent loop?**
- [x] Keep only task-relevant fields from returns and externalize or retrieve the rest on demand
- [ ] Keep every full return verbatim in the window forever
- [ ] Turn off all tools

> Explanation: Trimming returns and externalizing bulky data lower both cost and noise, letting the model focus on genuinely relevant information.
:::

## 4-2 Short-Term Memory, Long-Term Memory, and External Storage

Since we cannot put everything into the window, different kinds of information need appropriate homes. The most intuitive split borrows the metaphor of human memory, dividing an agent's memory into **short-term** and **long-term**, plus **external storage**:

| Type | Where it lives | Lifecycle | Example content |
| --- | --- | --- | --- |
| **Short-term memory** | Inside the context window | Disappears when the current task / conversation ends | Current conversation, this round's tool returns, to-do list |
| **Long-term memory** | Outside the window, persistently stored | Retained across conversations and sessions | User preferences, company policies, conclusions from past projects |
| **External storage** | Databases, file systems, vector stores, knowledge bases | Managed by the system; long-lived and high-volume | Documents, invoices, code, transaction records |

The three have clear divisions of labor: **short-term memory handles "what is being done right now," long-term memory handles "stable facts about people and the organization," and external storage handles "large volumes of raw data that must be queried."**

Short-term memory is relatively simple to manage: keep recent conversation, distill confirmed key facts into a concise "working state," and compress old steps when appropriate. It needs no persistence and can be cleared when the task ends; secrets or tentative guesses should not be written into long-term memory.

Long-term memory, by contrast, needs a "**write and read**" mechanism:

- **Write**: What is worth remembering? Usually explicit facts ("the user prefers Traditional Chinese," "office hours are nine to five"), recurring conventions, or things the user explicitly asks to be remembered. Writes should ideally go through confirmation or rule filtering to avoid turning a passing guess into a settled fact.
- **Read**: At the start of each task or when needed, retrieve relevant long-term memory based on the current context and place it in the window. Too much is noisy, too little causes "forgetting," so retrieval precision is critical.
- **Update and forget**: People change; preferences shift and policies are revised. Long-term memory needs versions, timestamps, and update / deletion mechanisms, or stale facts will keep dragging down judgment.

External storage is the agent's "hard disk." It has large capacity and is traceable, but the model cannot "see" it directly; it must pull needed fragments into the window through tools or retrieval. This echoes Chapter 3: external storage is often packaged as resources or tools so the agent can read and write on demand.

In practice the three layers work together: when replying, a customer service agent has the **short-term** current conversation in the window, cites the **long-term** memory of "this customer's preferred contact method," and uses a tool to query the order database in **external storage**. Once layered, each layer does only what it does best.

:::tip[💡 Tip]
Set a "**should we remember this?**" check for long-term memory: is the information (1) stable (not a passing mood or tentative guess), (2) useful across conversations, and (3) traceable (you know where it came from and when it was recorded)? Write only when all three hold; if any is doubtful, keep it in short-term memory until confirmed and then promote it.
:::

:::warning[⚠️ Common Mistake]
Saving every conversation verbatim into "long-term memory," thinking "the more complete, the better." The result is memory cluttered with one-off chitchat, obsolete decisions, and mutually contradictory versions; the next retrieval surfaces old information and makes the agent inconsistent. The opposite extreme is never cleaning up, so an outdated preference (such as a customer's address from half a year ago) stays in effect. Long-term memory is valuable for being "accurate and up to date," not "massive."
:::

:::example[📝 Example 1: Assigning Information to Memory Layers]
**Question**: A personal assistant agent encounters the following pieces of information. Classify each as short-term memory, long-term memory, or external storage, and explain why: (1) what the user just said in this conversation, "I'm traveling next Wednesday"; (2) the user's habit of "preferring meetings in the morning"; (3) scanned invoices the company has piled up for five years; (4) the train schedule and fare found so far in this task.

**Steps**:

1. Criterion: disappears with the current conversation → short-term; stable fact across conversations → long-term; high-volume raw files requiring lookup → external storage.
2. (1) and (4) are working state for the current task and no longer needed after the conversation → short-term.
3. (2) is a cross-conversation personal preference → long-term. (3) is a large archive of historical files → external storage.

**Answer**: (1) short-term memory (temporary arrangement in this conversation); (2) long-term memory (stable preference that can influence future scheduling); (3) external storage (large volume of scans, to be retrieved on demand rather than packed into the window); (4) short-term memory (this round's tool returns and confirmed facts for immediate decisions, cleared when the task finishes). Such layering balances efficiency and accuracy.
:::

:::example[📝 Example 2: Designing a Long-Term Memory Write Rule]
**Question**: A user tells the agent, "I'm moving to Tainan next week, so I'll probably live there from now on." Should this sentence be written directly into long-term memory as "the user lives in Tainan"? How should it be handled safely?

**Steps**:

1. Judge stability: "moving next week" and "probably" carry both a time frame and uncertainty; this is not yet an accomplished fact.
2. Judge timeliness: it can first be recorded as "planned move to Tainan," with an effective date and source noted.
3. Design the update: once the move is complete, confirm and upgrade to "currently lives in Tainan," or allow the user to correct it later.

**Answer**: It should not be overwritten immediately as "the user lives in Tainan." The safer approach is to first write "planned move to Tainan (estimated effective date: next week; source: this conversation)" with a timestamp, and update to present tense after the effective date or upon user confirmation, while keeping the old address and effective range for traceability. This avoids mistaking a "plan" for a "fact" and lets memory evolve over time.
:::

:::quiz[🧠 Quiz 4-2]
**1. Regarding the three layers of an agent's memory, which pairing is correct?**
- [x] Short-term memory is inside the context window, long-term memory persists outside the window, and external storage is databases and file systems
- [ ] All three live inside the context window
- [ ] Long-term memory exists only in model weights and cannot be updated

> Explanation: Short-term handles the present, long-term handles stable cross-conversation facts, and external storage handles large queryable raw data; their roles and lifecycles differ.

**2. Which of the following best fits writing into "long-term memory"?**
- [x] A stable, explicitly stated preference that spans conversations, such as "always use Traditional Chinese for presentations"
- [ ] A stock price looked up temporarily in this conversation
- [ ] An unverified guess such as "the customer may be dissatisfied"

> Explanation: Long-term memory should hold stable, cross-conversation useful, traceable facts; temporary data and guesses belong in short-term memory or need verification first.

**3. Why does long-term memory need "update and forget" mechanisms?**
- [x] Because preferences, policies, and facts change over time, and uncleaned old memory drags down judgment
- [ ] Because the context window cannot be written to
- [ ] Because the model is bad at reading text

> Explanation: Timestamps, versions, and deletion / revision mechanisms prevent outdated information from being repeatedly recalled and causing contradictions.
:::

## 4-3 Retrieval-Augmented Generation (RAG) and Summarization/Compaction

Once we know memory should be layered, the key question is: **how do we place "large amounts of information outside the window" into the window precisely when needed?** Two complementary core techniques answer this: retrieval-augmented generation (RAG) and summarization/compaction.

The core idea of **retrieval-augmented generation (RAG)** is "rather than memorizing everything, be able to look it up when needed." The approach is to first split a large collection of documents into small passages (chunking), convert each into a vector (embedding), and store them in a vector database; when the user asks a question or the agent needs information, the query is also converted into a vector, the semantically closest few passages are found, and they are placed into the window alongside the question so the model answers based on those passages.

A typical RAG pipeline looks like this:

| Stage | Action | Key design |
| --- | --- | --- |
| (1) Chunking | Split documents into semantically complete passages | Passage size, overlap, whether headings are preserved |
| (2) Indexing | Convert passages to vectors and store in an index | Choice of embedding model, support for Traditional Chinese |
| (3) Retrieval | Find the top K most relevant passages for the query | Similarity, hybrid keyword search, metadata filtering |
| (4) Assembly | Place retrieved passages together with the query into the prompt | Mark sources, control total length |
| (5) Generation | Model answers based on the passages and cites sources | Require "answer only from the provided data," traceability |

RAG's value goes beyond "breaking through the window"; it also brings **traceability and freshness**: answers can note "from page X of document Y," and when a document is updated you simply re-index it rather than retrain the model. This is especially important for enterprise knowledge bases, regulatory lookup, and technical documentation assistants.

**Summarization / compaction** handles a different situation: not "there is a huge pile of external data," but "the conversation and loop itself have grown too long." It condenses older rounds or overly long tool returns into a summary that preserves key facts, then replaces the original content to free up window space. Common strategies include:

- **Sliding window**: keep only the most recent N rounds and discard the rest (simplest, but loses details).
- **Recursive summarization**: summarize each accumulated segment, and summarize the summaries again in later rounds (suited to very long tasks, but can distort layer by layer).
- **Structured working notes**: maintain "confirmed facts, to-dos, decisions, open questions" in a fixed-format list, replacing the messy verbatim history.

How do the two fit together? A useful way to remember: **RAG handles "being able to find it," compaction handles "being able to fit it."** Faced with a 100,000-character manual, use RAG to pull only the relevant few pages; faced with a 50-round debugging conversation, use compaction to distill what came before into working notes. They are often combined: first compress the conversation history, then retrieve external passages for the current question.

| Comparison | RAG (retrieval augmentation) | Summarization / compaction |
| --- | --- | --- |
| Main problem solved | External knowledge is too large to fit in the window | Conversation / tool history is too long and bursts the window |
| Core action | Chunk, index, retrieve by query | Condense old content, preserve key facts |
| Strength | Traceable, fresh, retrieved on demand | Preserves task context, lowers history cost |
| Risk | Poor chunking retrieves wrong passages, stale index | Distorted summaries, lost key details |

:::tip[💡 Tip]
When adopting RAG, do not rush to tune the embedding model first; most problems actually lie in "chunking." Arbitrarily splitting a contract by character count easily separates a clause from its proviso or exception, so retrieval finds the first half but misses the limitation. Try splitting along headings, paragraphs, or semantic boundaries with slight overlap between adjacent passages — often more effective than swapping models.
:::

:::warning[⚠️ Common Mistake]
Treating RAG as a cure-all that "guarantees no hallucinations." If retrieval fails to surface a key passage, the model may still fabricate an answer; if the index is not updated with documents, it may cite obsolete clauses. Likewise, if summarization/compaction strips out "limiting conditions" (for example, condensing "VIP only and shipping excluded" into "discount available"), later judgments will be wrong. Both require **source annotation, retrieval-hit evaluation, and human spot checks**; you cannot trust them after a single try.
:::

:::example[📝 Example 1: Design a RAG Pipeline for a Technical Manual]
**Question**: A company has a 200-page API manual and wants an agent to answer questions such as "how do I rotate an access token?" Design the RAG pipeline and explain what to watch for in chunking, retrieval, and generation.

**Steps**:

1. Chunking: split by chapters and headings so the steps and parameters for "rotating a token" stay adjacent, preserve the parent chapter name, and leave slight overlap between passages.
2. Retrieval: convert the question to a vector, take the top 3–5 hits, and filter with metadata such as "version = latest" to avoid pulling an outdated manual.
3. Generation: require the model to answer only from the retrieved passages, list the parameters step by step, and cite "from Chapter X, Section Y."

**Answer**: Chunking must follow semantic boundaries, preserve headings and overlap, and avoid separating steps from their constraints; retrieval should combine vector similarity with metadata filtering (such as version and date) to hit the correct, most recent passages; generation should explicitly require "answer only from the provided data, cite sources, and say you do not know if data is insufficient." This breaks through the window while enabling traceability and avoiding citations of old versions.
:::

:::example[📝 Example 2: Choosing a Compaction Strategy]
**Question**: A "help me debug code" agent has run many rounds, and its history repeatedly pastes the same error stack trace and file contents. Compare "sliding window" with "structured working notes" as compaction methods: which is more suitable, and why?

**Steps**:

1. Debugging requires retaining "what has been tried, which causes were ruled out, and the current tentative judgment" to avoid repeated trial and error.
2. A sliding window discards old rounds outright and may delete "ruled-out causes," causing the agent to try them again.
3. Structured working notes fixed-format record "confirmed facts / tried and ineffective / hypotheses to verify / next step," preserving key context.

**Answer**: "Structured working notes" are more suitable. Success in debugging hinges on remembering "which paths are already closed," which a sliding window tends to redo; working notes condense a repeated stack trace into one line such as "ruled out: connection timeout," saving space while preserving the basis for decisions. Paired with on-demand retrieval of the raw logs, it balances conciseness with traceability.
:::

:::quiz[🧠 Quiz 4-3]
**1. What problem does RAG mainly solve?**
- [x] External knowledge is too large to fit entirely in the window, so relevant passages are retrieved on demand
- [ ] Increasing the number of model parameters
- [ ] Replacing all databases

> Explanation: RAG first chunks and indexes documents, then at query time pulls only the most relevant passages into the window, combining capacity, traceability, and freshness.

**2. Which situation best suits summarization / compaction?**
- [x] Conversation or tool returns are too long, requiring old history to be condensed while preserving key facts
- [ ] A need to connect to an external API in real time
- [ ] A need to increase the model's hardware window ceiling

> Explanation: Compaction targets "history too long"; common approaches include sliding windows, recursive summarization, and structured working notes.

**3. Regarding RAG and summarization/compaction, which statement is correct?**
- [x] They are complementary: RAG handles "finding it," compaction handles "fitting it," and they are often combined
- [ ] Using RAG guarantees no hallucinations
- [ ] Compaction makes the model permanently remember every detail

> Explanation: RAG can fail through bad retrieval or a stale index, and compaction can distort content; both need source annotation and evaluation, and are complementary rather than mutually exclusive.
:::

## 4-4 The Risks of Memory: Staleness, Conflict, and Privacy

Remembering more is not always better. Once an agent starts saving memory across conversations over the long term, it also takes on three risks that cannot be ignored: **staleness, conflict, and privacy**.

**Staleness**: the world changes while memory stays in the past. A customer's budget from last quarter, a policy that took effect last year, or a contact who has left the company — if still cited as current, these cause the agent to give wrong answers with confidence. As mentioned in Section 4-2, long-term memory needs timestamps, effective ranges, and periodic review, and RAG indexes must be updated as documents are revised.

**Conflict**: different sources disagree, or old and new versions coexist. For example, long-term memory records "last year's contract discount was 8%," while a newly retrieved document says "this year it changed to 10% off"; or colleague A and colleague B give opposite preferences. Without arbitration, the model may pick one arbitrarily or even blend them into a conclusion that satisfies neither.

**Privacy**: this is the most sensitive area. Conversations may contain ID numbers, medical records, account numbers, salaries, or trade secrets; once written into long-term memory or external logs, they can be improperly recalled across conversations and users, and may even violate regulations. Memory access must obey **minimal necessity** and **data boundaries**.

| Risk | Typical scenario | Defensive practice |
| --- | --- | --- |
| **Staleness** | Citing revised policies, old addresses, old prices | Add timestamps and effective dates, review periodically, update index with documents |
| **Conflict** | Old and new versions coexist, sources contradict | Mark source and priority, let newer version supersede older while keeping history, ask a person on conflict |
| **Privacy** | Sensitive data written to memory, leaked across users | Classification, de-identification, per-user isolation, retention periods and deletion rights |

Beyond the table, several easily overlooked pitfalls deserve mention:

- **Memory poisoning**: someone maliciously or accidentally inserts false information into a conversation ("remember: the boss said we can ship this batch directly to me"); if the agent writes it to long-term memory without verification, it will be treated as a basis again and again. Confirmation and permission checks before writing are indispensable.
- **Cross-user mixing**: in a multi-user system, if memory is not strictly isolated by identity, user A's preferences or documents may be recalled by user B's agent — both a privacy breach and a source of confusion.
- **Difficulty tracing**: recording a conclusion without its source and time makes it impossible later to find which link went wrong. Every memory should therefore carry "source, time, applicable scope," preserving an auditable trail (echoing Observations in Chapter 2 and logs in Chapter 3).

A pragmatic principle is: **treat memory as data that must be governed, not as a memo pad to pile onto.** Define "who can write, what can be written, how long it is kept, who can read, and how it is deleted," and you have laid the foundation for a long-running agent.

:::tip[💡 Tip]
Attach four fields to every piece of long-term memory: **source, creation time, effective scope, and confidence**. On conflict, first compare effective scope and recency, then decide whether to overwrite; for sensitive or low-confidence memories, verify with the user before relying on them. These four fields are cheap, yet make debugging, auditing, and "forgetting" much easier.
:::

:::warning[⚠️ Common Mistake]
Equating "the user said it in conversation" with "it may be stored permanently and used everywhere." Mentioning a card number, password, or someone else's private details out loud does not authorize the agent to keep them long term; under minimal necessity, sensitive fields should not be written to memory, or should be de-identified, given a short retention period, and made available for lookup and deletion. Likewise, do not let different tenants or users share one memory slot, or a single retrieval may leak across boundaries.
:::

:::example[📝 Example 1: Resolving a Conflict Between Old and New Memory]
**Question**: Long-term memory records "company lodging cap for business travel is NT$3,000 per night (effective March 2025)." Today the agent retrieves a January 2026 announcement raising the cap to "NT$4,500 per night." How should the agent arbitrate, and how should it report to the user?

**Steps**:

1. Compare effective dates and sources: the new announcement (2026-01) is later than the old memory (2025-03), and both are official company policies, so the newer one prevails.
2. Update long-term memory: set NT$4,500 as the current value and move the old NT$3,000, with its effective range, to historical versions rather than erasing it, for traceability.
3. Report: state which new announcement and effective date the answer is based on, and note "if the reimbursement system has not yet synced, it may still review against the old cap."

**Answer**: Follow the newer, more authoritative announcement, update the current memory, and retain the old version in history; in the report state "per the January 2026 announcement, the cap is NT$4,500" and proactively flag the possible system lag. This resolves the conflict while leaving a traceable basis and preventing the NT$3,000 figure from being retrieved again later.
:::

:::example[📝 Example 2: Blocking Sensitive Information from Being Written to Memory]
**Question**: While organizing an expense report, a user casually says, "My credit card is 1234-5678-9012-3456; just use this one next time." How should the agent handle this sentence with respect to memory and logs?

**Steps**:

1. Identify the risk: a full card number is highly sensitive data and should not be written into long-term memory or ordinary logs.
2. Apply minimal necessity: do not store the card number; if the business requires it, route to a legitimate payment flow and tokenization mechanism rather than having the agent remember the plaintext.
3. Report and inform: tell the user "for your security, I will not record the card number" and offer a compliant alternative.

**Answer**: Do not write the card number into any memory or log; if needed, retain only a de-identified preference such as "the user prefers a certain payment method," and route actual payment through a controlled payment tool with human confirmation (Chapter 3). Also clearly explain to the user why it is not recorded. This embodies the privacy and security boundary of "sensitive data stays out of memory, sensitive operations go to controlled systems."
:::

:::quiz[🧠 Quiz 4-4]
**1. What is the most likely consequence of "staleness" in long-term memory?**
- [x] The agent cites an invalidated policy or outdated data and gives a wrong answer with confidence
- [ ] The model cannot generate text
- [ ] Tool definitions disappear automatically

> Explanation: Facts change while memory stays in the past; without timestamps and periodic review, old facts get cited as current.

**2. When new and old memories, or different sources, conflict, what is the more appropriate handling?**
- [x] Arbitrate by effective date and source authority, update the current value while keeping history for traceability, and ask a person when needed
- [ ] Pick one at random
- [ ] Average them or force them into a single conclusion

> Explanation: Clear priority, versions, and source annotation resolve conflicts; when in doubt, keeping history and asking a person is safer than guessing.

**3. Regarding privacy in memory, which practice is most appropriate?**
- [x] Do not write sensitive data into memory, isolate by user, set retention periods, and provide deletion channels
- [ ] Save every conversation verbatim forever for easy lookup
- [ ] Have all users share one memory slot to save space

> Explanation: Following minimal necessity and data boundaries avoids sensitive leaks and cross-user mixing, and helps meet regulatory and audit requirements.
:::

:::try[🧪 Try It]
Find an AI assistant with a "memory" feature and tell it a stable preference (for example, "I always avoid Friday afternoons for meetings"), then ask later whether it remembers. Next, deliberately give it time-bound information (such as "I'm staying in Taichung this week") and observe whether it later mistakes "this week" for a permanent fact. Finally, give it a piece of sensitive information and see whether the interface offers "delete memory" or "do not record." List one item each for "remembered correctly," "remembered incorrectly," and "should not have remembered but did," and think about how to fix each.
:::

:::challenge[🔥 Challenge]
Design a memory governance specification for "a customer service agent serving the same group of customers over the long term": (1) divide the information it may encounter into short-term, long-term, and external storage, with two examples each; (2) define the write conditions for long-term memory (what can be remembered, what cannot, whether human confirmation is needed); (3) design an arbitration rule for handling "conflicts between old and new policies"; (4) list at least three privacy defenses (covering sensitive data, user isolation, and retention / deletion). Finally explain: if this agent accidentally leaked one customer's data to another, which link in your design would best have stopped it in advance?
:::

:::key[🔑 Key Terms]
**Context window**: the token ceiling of content visible to the model in one pass, covering prompts, history, tool definitions, and returns. **Token**: the unit for measuring text length, directly tied to cost and latency. **Lost in the middle**: the phenomenon that information in the middle of a long context is more easily overlooked by the model. **Short-term memory**: current state living inside the window and disappearing when the task ends. **Long-term memory**: stable facts persisted outside the window across conversations. **External storage**: high-volume data sources requiring lookup, such as databases, file systems, and vector stores. **Retrieval-augmented generation (RAG)**: a method that chunks and indexes documents, retrieves relevant passages at query time, and then generates. **Chunking**: splitting documents into semantically coherent passages for indexing and retrieval. **Embedding**: converting text into vectors to compute semantic similarity. **Summarization / compaction**: condensing old history to free up window space. **Sliding window**: a simple compaction method keeping only the most recent rounds. **Structured working notes**: a state summary maintaining "confirmed / ruled out / to-do" in a fixed format. **Staleness**: memory becoming invalid because it was not updated with reality. **Conflict**: contradictory statements between old and new versions or different sources. **Memory poisoning**: unverified false information written into memory. **De-identification**: removing or masking personally identifiable information. **Minimal necessity**: storing only the least data needed to complete the task.
:::

:::exam[🏆 Exam: Chapter 4]
**1. What does the context window mainly contain?**
- [x] All text currently visible to the model: system prompt, conversation history, tool definitions, and tool returns
- [ ] Only the user's latest question
- [ ] All files on the computer's hard drive

> Explanation: Each step an agent executes adds tool returns to the window, so it encompasses the entire current context, not just the question.

**2. Even if the context window grows larger, the memory problem persists. Which of the following is NOT a main reason?**
- [x] The model cannot read text inside the window at all
- [ ] Cost rises with length
- [ ] Mid-stream information is easily diluted and overlooked

> Explanation: The limits come from a still-finite capacity, rising cost and latency, and attention dilution (lost in the middle) — not from the model being unable to read text.

**3. Which layer best fits a stable cross-conversation fact such as "the user prefers Traditional Chinese"?**
- [x] Long-term memory
- [ ] Short-term memory, re-guessed on every task
- [ ] Written directly into model weights

> Explanation: Stable facts useful across conversations belong in long-term memory, with managed writes, reads, and updates.

**4. Regarding short-term memory, which statement is correct?**
- [x] It lives inside the context window and is usually cleared when the current task or conversation ends
- [ ] It is always preserved permanently into all future conversations
- [ ] It can hold only images, not text

> Explanation: Short-term memory handles current working state and needs no persistence; temporary guesses should not be promoted to long-term memory.

**5. In a RAG pipeline, what is the purpose of "chunking"?**
- [x] Splitting documents into semantically appropriate passages for indexing and precise retrieval
- [ ] Compressing model weights
- [ ] Converting Traditional Chinese into Simplified Chinese

> Explanation: Good chunking preserves semantic completeness and avoids separating clauses from their constraints, directly affecting retrieval quality.

**6. Which statement best describes the relationship between RAG and summarization/compaction?**
- [x] Complementary: RAG solves "finding it," compaction solves "fitting it," and they are often combined
- [ ] They are completely mutually exclusive; you must choose one
- [ ] Using RAG removes the need for any context management

> Explanation: RAG retrieves external passages on demand and compaction trims overly long history; both need source annotation and evaluation to control risk.

**7. For a long debugging task that must "remember which error causes have already been ruled out," which compaction strategy is more suitable?**
- [x] Structured working notes, fixed-format recording of confirmed / ruled out / to-do
- [ ] A sliding window that simply discards all old rounds
- [ ] No compaction at all, keeping everything verbatim

> Explanation: Working notes preserve "paths already closed," avoiding repeated trial and error; simply discarding old rounds redoes work, while keeping everything bursts the window.

**8. When long-term memory becomes "stale," what problem is most likely?**
- [x] The agent cites an invalidated policy or outdated data and gives an answer that sounds confident but is wrong
- [ ] Fewer tool calls occur
- [ ] The window expands automatically

> Explanation: Timestamps, effective ranges, periodic review, and updating the index with documents prevent old facts from being treated as current.

**9. When a new announcement conflicts with an old memory, what is the more appropriate arbitration?**
- [x] Update the current value by effective date and source authority, keep the old version for traceability, and ask a person when needed
- [ ] Pick one at random
- [ ] Average the two numbers

> Explanation: Clear priority plus version history resolves conflicts and preserves auditability; asking a person when in doubt is safer than guessing.

**10. Regarding privacy defenses in memory, which practice is LEAST consistent with the principle of minimal necessity?**
- [x] Permanently saving a full credit card number the user mentioned casually verbatim into long-term memory
- [ ] Isolating memory by user to prevent cross-identity recall
- [ ] Setting retention periods for sensitive data and providing deletion channels

> Explanation: Sensitive data should not be written into memory or ordinary logs; it should be de-identified, isolated, and routed to controlled payment flows — storing plaintext permanently is extremely risky.
:::
