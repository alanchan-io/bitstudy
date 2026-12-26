---
title: 'Collaborating II: Managing Context and Memory'
order: 8
level: 2
minutes: 20
summary: 'Learn to manage the context and memory of your conversations: recognise when a thread loses focus, write a condensed handoff before starting a new chat, supply only necessary material with clear boundaries, and chain tools and modules into a reliable workflow.'
---

:::note[📌 Chapter Overview]
AI remembers what was said in the current conversation, but remembering is not the same as holding on to what matters. As a thread grows, early constraints get diluted and the topic drifts. This chapter teaches you when to start a new conversation, what to carry across, how to provide material while drawing clear boundaries, and how to preserve context and consistency when moving between tools.
:::

## 8-1 Conversations accumulate—and lose focus

Most conversational tools "remember" what came earlier in the same thread, which makes follow-ups convenient: you don't have to restate the background every time, you can just say "make the second point shorter." But this memory has an easily overlooked property — **it is the text of this particular conversation, not a lasting understanding of your task**. The longer the thread, the smaller a share early instructions occupy of the whole context, and their influence fades with it.

Imagine you began with: "This note is for customers, so don't mention price." Twenty turns later, tables, drafts, several rewrites, and a few impromptu headlines have piled up in between. The sentence "don't mention price" is still in the record, yet it is easily buried. The AI isn't deliberately disobeying; its attention is drawn to the more recent, far larger body of text. On top of that, conversations tend to drift: you start by writing an announcement, tweak a slide deck along the way, then ask about a headline, until even "which thing are we actually working on?" becomes unclear.

| Signal in the conversation | What it means | Recommended action |
| --- | --- | --- |
| It keeps bringing back a draft you already revised | Too many early drafts; old and new are mixed | Start a new chat carrying only the agreed final points |
| You have to repeat the same constraint again and again | The key constraint has been diluted | Condense the constraint first, or start a new chat |
| The topic moves from A to B, and the audience or deliverable changes too | The context no longer applies | Start a new chat with a handoff summary |
| Replies grow longer, wander off-topic, or contradict themselves | The thread is too long and has lost focus | Pause to regroup, then begin from a clean slate |
| You are only adjusting tone or length within one draft | The goal and audience are unchanged | Stay in the same conversation and follow up |

So the point is neither "longer is better" nor "start fresh at every change of subject." **When you are making chained follow-ups or fine-tuning a single deliverable, staying in the same thread is easiest; once the topic, audience, or deliverable changes—or you find yourself constantly rescuing a drifting thread—start a new conversation decisively.** Starting fresh isn't discarding the earlier work; it is clearing a clean desk for what comes next.

:::tip[💡 Tip]
Use "stage completed" as your boundary rather than waiting until the thread collapses. A confirmed outline, an approved budget, or a draft that passes review are all natural handoff moments: note the agreed points there, and begin the next stage in a clean conversation.
:::

:::warning[⚠️ Common mistakes]
Avoid both extremes: assuming "the AI remembers" means you never need to restate a constraint, only to see a banned phrase return at turn twenty; or refusing to start a new thread and dragging one hundred-turn conversation forever, so discarded drafts keep interfering with every new reply.
:::

:::example[📝 Example 1: Deciding whether to start a new conversation]
**Question**：Alex used one conversation for eighteen turns: the first twelve were spent drafting a customer note for a new product, revising the tone three times and finalising the copy; in turn thirteen he also edited a customer-service script; now he wants to write a financial summary of the product for investors, and the thread still carries the old constraint "don't mention price." Should he continue or start a new conversation, and why?

**Steps**：

1. Compare the tasks: a customer note, a service script, and an investor financial summary are three different deliverables with different goals.
2. Compare the audiences: from everyday customers to investors, whose concerns and vocabulary are entirely different.
3. Check the old constraint: "don't mention price" was for the customer note and may not apply to an investor summary; leaving it in place can cause errors.
4. Check the length: eighteen turns mixed with multiple rewrites and discarded drafts have made the context crowded.

**Answer**：He should **start a new conversation**. The topic, audience, and deliverable have all changed, and the old constraint would mislead the new task. The right move is to condense the finalised customer-note conclusions, product name, and key decisions into a handoff summary, carry that into the new chat, and explicitly state "this is a financial summary for investors"—rather than pasting all eighteen turns verbatim.
:::

:::example[📝 Example 2: When staying in the same thread is better]
**Question**：Mei just had the AI finish a first draft of an event proposal, and now wants to make the tone more formal and trim it to under 300 words. Should she start a new conversation?

**Steps**：

1. Compare the tasks: it is still revising the same event proposal, not a new deliverable.
2. Compare the audiences: still the same review managers, no change of audience.
3. Check the context needed: the revision must refer to the draft and to the event date and budget already agreed, so staying in the same thread is most direct.
4. Check for drift: the thread is still short and no unrelated topics have crept in.

**Answer**：**Stay in the same conversation** and follow up: "Please rewrite the proposal I just gave you in a formal written tone and condense it to under 300 words, keeping the event date and budget unchanged." Starting fresh would force you to re-explain the draft and background, costing time and risking dropped details. The deciding factor is "whether the goal and audience are the same," not "whether I have one more request."
:::

:::quiz[🧠 Quiz 8-1]
**1. Why is an AI more likely to ignore an early constraint once a conversation gets long?**
- [x] Early instructions take up a smaller share of the whole context and are diluted by the newer text
- [ ] The AI automatically clears its memory every ten turns
- [ ] A higher word count switches the AI to a different model

> Analysis:The tool reads all the text in the current thread. The early constraint is still there, but its share shrinks and it becomes surrounded by new drafts and topics, so it loses influence.

**2. Which situation is the best reason to start a new conversation?**
- [x] Switching from "a product note for customers" to "a financial summary for investors"
- [ ] Wanting the same note to be a little shorter
- [ ] Trying a different tone for the same paragraph

> Analysis:The topic, audience, and deliverable have all changed, and old constraints may no longer apply, so a new chat with a handoff summary is cleanest; fine-tuning one deliverable belongs in the same thread.

**3. Alex notices the AI keeps citing an old draft he scrapped ages ago. What is the most likely cause?**
- [x] The thread is too long and old and new versions are mixed together, so the context has lost focus
- [ ] The AI is deliberately ignoring him
- [ ] He did not use polite language

> Analysis:The scrapped version is still in the thread, and the longer the thread, the more easily it is treated as a valid basis. Stop to regroup and start a new chat carrying only the agreed final points.
:::

## 8-2 What to carry into a new conversation

The most common mistake when starting a new conversation is to copy the entire old thread and think, "now it will remember everything." That simply moves the dilution problem from the last section into the new thread: dozens of trial-and-error turns, discarded drafts, and side conversations all go in, and the AI has to fish for the key points amid the noise from the very first message. **A handoff should carry condensed agreement, not the complete process.**

A useful handoff summary contains at least three things:

1. **The current conclusion**: what has been settled and needs no further debate (for example, a finalised outline or confirmed figures).
2. **Key decisions and their reasons**: why A was chosen over B. Carrying the conclusion without the reason makes it easy for the next stage to overturn the decision without realising it.
3. **A glossary**: product names, internal codenames, abbreviations, preferred translations, and words explicitly banned. This is the detail most often lost across conversations and tools.

Depending on the case, add three more items: "audience and format," "unresolved items to confirm," and "scrapped—do not reuse." The six-line template below can be used directly, as plain paragraphs or block quotes:

> Goal: … (what this stage must deliver)
> Settled: … (conclusions that no longer need changing)
> Key decisions: … (what was chosen and why)
> Terms and wording: … (proper nouns, banned words)
> Please do next: … (the specific work for this stage)
> Do not do: … (scrapped or out-of-scope items)

| Carry across | Leave behind | Why |
| --- | --- | --- |
| Condensed final conclusions | A verbatim transcript of a dozen turns | A summary keeps key points from being diluted |
| Key decisions and their reasons | Every trial and overturned version | Reasons prevent decisions from being reversed |
| Glossary and banned words | Every raw attachment and chat log | Only reusable shared agreement is needed |
| To-confirm list and audience settings | Scrapped old drafts | Prevents old drafts from being treated as valid |

Remember that the handoff summary is itself a prompt, so the four-part check from Chapter 2 still applies: is the goal clear? Who is it for? What format is wanted? Writing summaries in a fixed format means you just fill in the blanks each time you start a new chat—saving time and making it much harder to drop a key decision.

:::tip[💡 Tip]
Save your handoff summary as a fixed six-line template in your notes and reuse it. Spending two minutes filling it in before each new conversation is far cheaper than repairing "why did it forget again?" afterwards.
:::

:::warning[⚠️ Common mistakes]
Pasting the whole old thread into a new chat "to continue" looks convenient but drags noise, old errors, and discarded versions along with it. The opposite extreme is carrying nothing at all and typing "continue from last time"—the AI has no "last time," so it can only guess.
:::

:::example[📝 Example 1: Writing a handoff summary]
**Question**：Alex has settled an outline and a budget ceiling (NT$800,000) for a company anniversary event with the AI. He decided to hold it near the office, skip the dinner banquet, and shorten the event name to "Spark Day." Now he wants to open a new conversation to have the AI write the host's script. Write a handoff summary for him.

**Steps**：

1. Fill in "Goal": this stage is to write the host's script, not rewrite the plan.
2. Fill in "Settled": the outline, the NT$800,000 ceiling, the nearby venue, no banquet.
3. Fill in "Key decisions and reasons": skipping the banquet keeps costs in check and makes it easy for colleagues to attend.
4. Fill in "Terms and wording": shorten to "Spark Day," but use the full official name externally.
5. Fill in "Please do next" and "Do not do": a 10-minute script in a warm tone; do not change the agreed flow or add a banquet segment.

**Answer**：

> Goal: Write a 10-minute host's script for the "Spark Day" anniversary event.
> Settled: Outline finalised, budget ceiling NT$800,000, venue near the office, no dinner banquet.
> Key decisions: No banquet, to stay within budget and make attendance easy for colleagues; do not mention a banquet again.
> Terms and wording: Short name "Spark Day"; use the full official name externally; audience is all staff.
> Please do next: Write the script in a warm, well-structured tone following the agreed flow, with opening, transitions, and closing.
> Do not do: Do not change the agreed flow, budget, or venue, and do not add any unsettled segments.

:::

:::example[📝 Example 2: Trimming a handoff summary down]
**Question**：Mei pasted a roughly 2,000-word old conversation into a new chat and asked the AI to "carry on." What is wrong with this, and if it were rewritten as a 150-word handoff summary, what should be kept and what cut?

**Steps**：

1. Identify the noise: back-and-forth drafts, rejected headlines, and small talk are irrelevant to the next step.
2. Keep the agreement: only the final confirmed conclusions, key decisions with reasons, and the glossary.
3. Add direction: state clearly what this stage should do and what must not be touched.

**Answer**：Pasting the whole thread drags dilution and old errors into the new chat, and the AI has to guess from 2,000 words which version counts. When rewriting, cut all trials and scrapped content, keeping only "settled conclusions + key decisions and reasons + glossary + next step + do not do," in about 150 words. That way the new conversation starts from a clean, explicit baseline.
:::

:::quiz[🧠 Quiz 8-2]
**1. Which three items should a handoff summary prioritise when starting a new conversation?**
- [x] Current conclusions, key decisions with reasons, and a glossary
- [ ] A verbatim transcript of the entire old thread, every draft, and all attachments
- [ ] Only the single line "continue from last time"

> Analysis:A handoff carries condensed agreement so key points are not diluted. Conclusions, reasons, and a glossary let the new chat continue seamlessly without interference from old noise.

**2. Why include the reasons behind key decisions?**
- [x] Without the reasons, the next stage may overturn the decision without realising it
- [ ] To pad the summary to a required word count
- [ ] To make the AI switch to a cheaper model

> Analysis:When the reasoning behind a trade-off is missing, whoever picks up the work can easily repeat the debate or make the opposite choice.

**3. Which of the following least belongs in a handoff summary?**
- [x] The full text of an overturned, explicitly scrapped old draft
- [ ] The event short name and banned words
- [ ] Items still awaiting confirmation

> Analysis:A scrapped draft can be mistaken for a valid basis; simply name it under "Do not do" rather than pasting the full text. Terms and open items are what the next stage needs.
:::

## 8-3 Providing material and setting boundaries

Many people assume "the more context, the better," so they paste a whole document or several full pages into the chat at once—and get worse results. With more material, the truly relevant passage can be buried in the middle, and the chance that the AI picks up outdated figures, unrelated footnotes, or contradictory sentences rises with it. **The rule for supplying material is "only what is necessary, labelled with sources, with clear boundaries," not "dump everything in."**

In practice there are three tasks:

1. **Provide only necessary material**: extract the passages relevant to this task and label them with dates and sources. Leave out unrelated sections so they don't add noise.
2. **Mark confidentiality and scope of use**: state clearly which content is internal or sensitive and which must not appear in outward-facing output. Where needed, mask names, account numbers, prices, and other sensitive fields first (see Chapter 9 for the full treatment of personal information and de-identification).
3. **Set boundaries on the answer**: use explicit wording such as "answer only from the material below," and specify that anything not covered should be marked "not stated in the material" and anything uncertain flagged "to verify." This sharply reduces the room for the AI to supplement or invent details (see Chapter 5 for fact-checking methods).

| Type of material | How to provide it | Boundary instruction to pair with it |
| --- | --- | --- |
| Internal company rules | Paste an excerpt of the relevant clause with its effective date and document name | "Answer only from this clause; do not cite other versions" |
| Customer data containing PII | Mask names, phone numbers, and accounts before pasting | "No real names or contact details in the output" |
| Recent statistics or market figures | Include the source, date, and units | "Do not estimate figures not in the material; mark them 'to verify'" |
| Multiple potentially conflicting sources | Label each with its date and source, and set a priority order | "If they conflict, list the conflicts; do not pick a side on your own" |

Boundaries must be written as **visible conditions**; you cannot expect the AI to guess which sentence is off-limits. The material itself may be outdated or contradictory, so labelling dates and sources is not mere courtesy—it lets both you and the AI know which version to trust. A useful closing line is: "Answer only from the material I provided; write 'not stated in the material' for anything missing, mark uncertainty as 'to verify,' and list at the end what I should check myself."

:::tip[💡 Tip]
Put a clear separator between the material and the question—for example, "Below is the material; the question follows"—and add "do not supplement with general knowledge outside the material." The clearer the line, the less likely the AI is to mix outside claims into the answer.
:::

:::warning[⚠️ Common mistakes]
Pasting an entire unmasked confidential file or customer list without saying what must stay out of the output; or supplying material without an "answer only from this material" rule, then scrambling after the AI adds figures from nowhere. Once material enters a conversation it is hard to pull back, so screen it before you paste.
:::

:::example[📝 Example 1: Designing a prompt with material and limits]
**Question**：A company's 2026 travel policy states: "Domestic flights must be booked at least 7 days before departure, in economy class as a rule; last-minute bookings within 7 days require manager approval." Alex wants the AI to judge whether a "economy-class ticket booked 3 days before departure" is reimbursable, but the policy is an internal document. Design a prompt that both provides the material and sets boundaries.

**Steps**：

1. Extract the necessary clause rather than the whole travel policy.
2. Label the source and effective year (2026 internal travel policy).
3. Mark the confidentiality scope: for internal judgement only, not for outward communication.
4. Set the answer boundary: answer only from this clause, write "not stated in the material" for what's missing, and mark uncertainty "to verify."
5. Ask the specific question.

**Answer**："The following is an excerpt from our company's 2026 travel policy (internal document, for internal judgement only; do not write into any outward-facing text): 'Domestic flights must be booked at least 7 days before departure, in economy class as a rule; last-minute bookings within 7 days require manager approval.' Answer only from the material above and do not add rules outside it; write 'not stated in the material' for anything missing and mark 'to verify' if uncertain. Question: under this clause, is an economy-class ticket booked 3 days before departure reimbursable, and what steps are required?"

:::

:::example[📝 Example 2: Finding and strengthening a missing boundary]
**Question**：Mei wrote this prompt: "Based on this product manual, write a reply to a customer." The manual also contains cost prices, internal codenames, and unreleased features. Identify the risk and rewrite it into a version with material and limits.

**Steps**：

1. Identify the risks: cost prices and internal codenames are sensitive; unreleased features should not be disclosed externally.
2. Decide what to give: extract only the public specifications relevant to the customer's question, masking or removing cost prices and codenames.
3. Set the answer boundary: answer only from the excerpt, no costs or codenames, no unreleased features, and a tone suited to a customer.

**Answer**：The original sets no boundary, so the AI could easily write cost prices or internal codenames into the customer letter. Rewrite it as: "Below are excerpts from the product manual cleared for external use (costs and internal codenames removed): … Please write a polite reply of about 150 words for a customer based only on this material; do not mention costs, internal codenames, or unreleased features; write 'not stated in the material' for anything missing, and do not supplement on your own." Screening the material first and then drawing the line with explicit sentences is how the risk stays controlled.
:::

:::quiz[🧠 Quiz 8-3]
**1. Why is "pasting the whole document into the AI" usually a bad idea?**
- [x] Irrelevant content dilutes the key points and can lead the AI to pick up outdated figures or contradictory sentences
- [ ] The AI can only read 50 characters at a time
- [ ] The more you paste, the more accurate the reply is guaranteed to be

> Analysis:More material is not automatically better. Giving only relevant passages with dates and sources lowers the risk of grabbing the wrong point or citing outdated information.

**2. What is the most effective way to stop the AI from supplementing with outside material?**
- [x] Explicitly require "answer only from the material below, and write 'not stated in the material' for anything missing"
- [ ] Add "please be more careful" after the question
- [ ] Say nothing and hope it judges for itself

> Analysis:Boundaries must be visible conditions. Specifying "only from the material" and how to mark missing information curbs supplementation and fabrication.

**3. What should you do before pasting internal material containing PII or cost prices?**
- [x] Mask or remove sensitive fields first, and state clearly what must not appear in outward-facing output
- [ ] Paste it directly; the AI will keep it confidential automatically
- [ ] Just rename the fields; there is no need to explain their use

> Analysis:Once material enters a conversation it is hard to retract. Screen and de-identify it beforehand, and set its scope of use with explicit sentences.
:::

## 8-4 Chaining tools and modules

Real work rarely happens inside a single tool. You might search the web or a database for the latest information, use one tool to organise it into a structured outline, switch to another to polish or translate the wording, and finally turn it into slides or a table. Rather than forcing one tool to do everything, **let each stage do what it does best** and hand the output steadily to the next.

Three things make a toolchain work:

1. **Division of labour**: assign work by each tool's strengths—which is best at finding current information, which at organising long text, which at rewriting tone or producing tables.
2. **Transfer**: reshape the previous stage's output into the next stage's input, bringing along the necessary context (goal, settled points, glossary, constraints). Typing only "carry on" is like opening another conversation with no handoff.
3. **Consistency checks**: every tool boundary is where things are most easily lost. Numbers, dates, proper nouns, conclusions, tone, and format should all be checked at each handoff.

| Stage in the chain | Responsibility | Output handed to the next stage | Must-check at transfer |
| --- | --- | --- | --- |
| Research | Search and verify primary sources | Key notes with sources and dates | Are the sources real? Are dates and units right? |
| Organise | Distil into structure and an outline | Layered outline plus a to-verify list | Was anything omitted? Did any number shift? |
| Polish / translate | Adjust tone, length, language | Delivery-ready final text | Do tone and terms match the earlier stages? |
| Table / slides | Convert into a table or deck | Finished deliverable | Do the conclusions and figures match the final text? |

A consistency check should cover at least five points: **are proper nouns spelled consistently, have numbers or dates been altered, do the conclusions still match the original material, have the audience and format stayed the same throughout, and has any "to verify" item quietly turned into a definite claim?** Pay special attention to the third: after several rounds of rewriting, text can drift away from the source material almost unnoticed, which is exactly the risk flagged in Chapter 5.

Don't forget that crossing into another tool is equivalent to starting a new conversation, so the handoff summary from 8-2 applies here too; and because tools differ in how they retain data, think carefully before putting confidential content into any particular stage (see 8-3 and Chapter 9).

:::tip[💡 Tip]
Make a "transfer card" for your toolchain: each stage carries a fixed set of five fields—goal, settled points, glossary, to-verify, and do-not-do. Bring this card along at every tool boundary and you won't lose context each time you switch.
:::

:::warning[⚠️ Common mistakes]
Handing figures found by tool A straight to tool B with no sources or constraints, then polishing in tool C; all three stages rewrite independently, so the numbers in the final deck no longer match what was originally found, and nobody knows where the drift began.
:::

:::example[📝 Example 1: Planning a "research → organise → polish" toolchain]
**Question**：Alex needs a brief on industry trends for his manager and wants to chain three stages: research, organise, and polish. Help him plan the tool assignment, what to transfer, and the consistency checks for each stage.

**Steps**：

1. Assign roles: a tool with search for research, one strong at summarising long text for organising, and one strong at written style and length for polishing.
2. Design the transfers: besides the output itself, each stage attaches a transfer card (goal, settled points, glossary, to-verify).
3. List the checks: verify numbers, dates, sources, proper nouns, audience, and format one by one.

**Answer**：Stage 1 "Research": search and cross-check at least two sources, output key notes with sources and dates, and verify the sources are genuine and the units consistent. Stage 2 "Organise": distil the notes into a three-section outline and list items to verify, handing over both the outline and the original notes, and check that no key point was dropped or number altered. Stage 3 "Polish": write concise text for the manager from the outline, carrying the outline, glossary, and the "only from the material, no supplementation" constraint, and check that tone, proper nouns, and conclusions match the first two stages. Using the same transfer card at all three stages keeps the deliverable from drifting as it moves along.
:::

:::example[📝 Example 2: Spotting a consistency break in a toolchain]
**Question**：Mei chained three stages to write a market report: stage 1 found "market size NT$12 billion (with source, 2025)," stage 2 wrote "about NT$10 billion" while organising, and stage 3 polished it into "exceeding NT$15 billion." Find where the problem arose and suggest a fix and a prevention.

**Steps**：

1. Compare numbers and sources stage by stage: 12 billion (sourced) → 10 billion (unsourced, rounded down) → 15 billion (unsourced, inflated).
2. Locate the distortion: neither transfer carried the original figures or source, and no consistency check was done.
3. Fix: return to stage 1's original notes and correct stages 2 and 3 to NT$12 billion (with source, 2025).
4. Prevent: attach the original figures and source at every transfer, and state "do not alter numbers; preserve exact values when rewriting tone."

**Answer**：The distortion happened during the stage 2 and 3 transfers, because each stage kept editing only the previous stage's text while the original basis was never carried across, so the figures drifted layer by layer. The fix is to go back to the original source and correct it to NT$12 billion; prevention means attaching "original figures + source" at every transfer, writing "numbers and dates must not be altered" into the transfer card, and checking item by item after each handoff.
:::

:::quiz[🧠 Quiz 8-4]
**1. What most needs to travel with the output when transferring between tools?**
- [x] Necessary context such as the goal, settled points, glossary, and constraints
- [ ] Only the last sentence of the previous stage
- [ ] Nothing at all, so the new tool can freely improvise

> Analysis:Crossing into another tool is like starting a new conversation. Without the handoff context, constraints and sources leak away along the way and quality suffers.

**2. What is most prone to error and needs special checking in a toolchain?**
- [x] Numbers, dates, proper nouns, and conclusions drifting through repeated transfers
- [ ] The tool running too slowly
- [ ] The prompt not being written in English

> Analysis:With each rewrite, precise information can be rounded or exaggerated, so each transfer requires checking against the original material item by item.

**3. Which of the following is NOT a consistency check?**
- [x] Replacing words with shorter synonyms to make the prose flow better
- [ ] Whether proper nouns are spelled consistently
- [ ] Whether a "to verify" item was quietly turned into a definite claim

> Analysis:Consistency checks guard facts and format (terms, numbers, conclusions, uncertainty labels). Rewriting sentences for flow is polishing, not a consistency check.
:::

:::try[🧪 Try it]
Take a conversation you have already run for more than ten turns and write a handoff summary using the six-line template from 8-2. Then open a completely new conversation, paste only that summary, and ask it to finish the same task. Compare the two: is the new conversation cleaner and less burdened by old drafts?
:::

:::challenge[🔥 Challenge]
Design a three-stage toolchain for a real task (for example, "research → organise → polish") and actually run it. Make a consistency checklist for every transfer, recording whether proper nouns, numbers, dates, and conclusions drifted; if they did, note which stage the drift began at and what instruction you used to fix it.
:::

:::key[🔑 Key terms]
**Context dilution**: the fading influence of early instructions as a conversation grows and their share of the context shrinks. **Handoff summary**: a short summary of conclusions, key decisions with reasons, and a glossary written before starting a new conversation. **Glossary**: a list of product names, codenames, abbreviations, and banned words used to keep consistency across conversations and tools. **Answer boundary**: an instruction requiring "answer only from the material" and labelling "not stated in the material" or "to verify." **Consistency check**: the act of verifying at each handoff that numbers, dates, proper nouns, and conclusions still agree. **Toolchain**: a workflow that links different tools by their strengths and passes outputs from stage to stage.
:::

:::exam[🏆 Chapter 8 exam]
**1. Which description best captures what a conversational tool "remembers"?**
- [x] The text that appeared in the current conversation, not a lasting understanding of the task
- [ ] A permanent personal profile built from every conversation
- [ ] Retraining the model after every turn

> Analysis:It looks at the content of the current thread, so as the thread grows, early information is still present but easily diluted, and it does not carry over automatically into a new conversation.

**2. Which signal best indicates it is time to start a new conversation?**
- [x] The topic and audience changed, and you are repeatedly rescuing old constraints
- [ ] You have just asked your first question
- [ ] You only want to shorten the same paragraph a little

> Analysis:When the topic, audience, or deliverable changes, or you keep having to rescue a drifting thread, clear a fresh desk; simple fine-tuning belongs in the same conversation.

**3. Alex revised the same thread ten times and the AI again wrote a word he had banned. What is the most likely reason?**
- [x] The early constraint was diluted by the large volume of newer text and lost influence
- [ ] The AI does not support Traditional Chinese
- [ ] The conversation resets automatically after five turns

> Analysis:The constraint is still in the thread, but its share has shrunk and it is surrounded by old and new drafts. Condense the agreement or start a new chat, putting the constraint up front again.

**4. What should a good handoff summary NOT include?**
- [x] A verbatim transcript of a dozen turns
- [ ] Settled conclusions
- [ ] Key decisions and their reasons
- [ ] A glossary and banned words

> Analysis:A handoff carries condensed agreement; a verbatim transcript only drags dilution and old errors into the new conversation.

**5. Why include the reasons behind decisions in a handoff summary?**
- [x] To stop the next stage from overturning the decision without realising it
- [ ] To pad the summary to 200 words
- [ ] To make it easier for the AI to switch output languages

> Analysis:Knowing why a trade-off was made keeps whoever picks up the work from unknowingly making the opposite choice or repeating the debate.

**6. What is the best principle when providing material to the AI?**
- [x] Give only necessary passages, labelled with dates and sources, with clear usage boundaries
- [ ] Paste the entire file; the more complete the better
- [ ] Just say "look it up yourself"

> Analysis:Relevant material with dates, sources, and boundaries lowers the risk of grabbing the wrong point, citing outdated information, or misusing sensitive content.

**7. Which line best reduces the risk of the AI supplementing with outside material?**
- [x] Answer only from the material below; write "not stated in the material" for anything missing and mark "to verify" if uncertain
- [ ] Please be as creative as possible and fill in the details
- [ ] Please answer in the most confident tone possible

> Analysis:Writing "only from the material" and uncertainty labels as explicit conditions curbs supplementation and fabrication; the other two raise the risk of hallucination.

**8. What is the right thing to do before pasting internal material containing PII or cost prices?**
- [x] Mask or remove sensitive fields first and state clearly what must not appear in outward-facing output
- [ ] Paste it directly; the AI will keep it confidential
- [ ] It is safe as long as you don't mention the company name

> Analysis:Once material enters a conversation it is hard to retract. Screen and de-identify it beforehand and set its scope of use with explicit sentences.

**9. In a toolchain, what most needs guarding against at each handoff?**
- [x] Numbers, dates, proper nouns, and conclusions drifting through repeated rewrites
- [ ] The tool icons not looking polished enough
- [ ] The prompt being too short

> Analysis:Every stage can round or rewrite precise information, so each handoff needs necessary context and an item-by-item consistency check.

**10. Which statement about toolchains is correct?**
- [x] Crossing into another tool is like starting a new conversation, so bring a handoff summary and unchanged constraints
- [ ] The more tools you use, the less need there is to check consistency
- [ ] It is enough to pass only the previous stage's last sentence to the next

> Analysis:Switching tools is like handing off to someone with no memory of the work. You must carry the necessary context and check consistency so the deliverable does not drift as it travels.
:::
