---
title: 'Asking I: Making Your Request Clear'
order: 2
level: 2
minutes: 20
summary: 'Start from why vagueness costs you time, uncover hidden assumptions and the curse of knowledge, build a minimum sufficient specification from the four parts — role, task, context and format — then turn subjective hopes into verifiable instructions with context, examples and one task at a time.'
---

:::note[📌 Chapter Overview]
Asking is not about writing more words; it is about making explicit the assumptions you never said out loud. Many people think the AI "doesn't understand", when in fact it understands all too well: whatever you leave out, it fills in with the most likely default. This chapter gives you a method — first understand why vagueness is expensive, then build a minimum sufficient specification from the four parts (role, task, context, format), use context and examples as alignment anchors, and finally hand over one task at a time so every step can be verified. All of this lays the groundwork for verification and collaboration later: if the request is unclear, fact-checking and dividing the work have no solid starting point.
:::

## 2-1 Vagueness is an expensive way to begin

Start by correcting a common misconception: the AI is not "failing to understand" — it is **following instructions too literally**. The language model behind a conversational tool is essentially predicting the most likely next word. When you leave a gap, it does not stop to ask; it fills the gap with the highest-probability default from its training. Whatever it quietly fills in is a **hidden assumption**. Do not say who the result is for, and it assumes a general audience; do not say how long it should be, and it assumes it can expand freely. The result is not that it disobeyed you, but that it faithfully carried out a specification you never wrote down.

What makes this harder is the **curse of knowledge**: the more familiar you are with something, the less able you are to notice what you left out. You know your company's briefing style, you know the client flinches at the word "price", you know "that report" means last week's version — so you assume it goes without saying. Yet to the AI, all of that unspoken familiarity is a complete vacuum. Interestingly, if you handed the same one-line request to a new colleague, you would automatically add several sentences of background; with an AI, you often fire off "tidy this up" and stop. The difference is not the capability of the recipient but how tolerant we are of "it will just guess".

Vagueness deserves to be the first method in this book because its **costs are sharply asymmetric**. Ten seconds saved by not being clear can buy three rounds of revision, a draft built on the wrong premise, or even an error carried into fact-checking and delivery. Saved at the start, paid for downstream. That is also why asking comes first among the three pillars of asking, verifying and collaborating: asking sets the quality of the starting point for everything that follows, and the later you try to correct a bad start, the more expensive it becomes.

Vagueness is not simply "writing too little". It has at least five forms, each corresponding to a different kind of hidden assumption:

| Form of vagueness | Assumption the AI fills in | Resulting waste | The sentence that fixes it |
| --- | --- | --- | --- |
| Too short ("write something for me") | The most generic, safest version | Output is bland; you rewrite the whole thing | Add purpose, audience and output form |
| Too much at once (letter + table + schedule) | Only a superficial pass at each task | Several items need rework; hard to locate the fault | Split into one task at a time, each accepted in turn |
| No audience stated | Assumes a generally educated reader | Wrong tone and depth; unusable for the reader | Name the reader's role and level |
| No format stated | Picks whatever layout and length is convenient | Clashes with your deck or document, needs redoing | Specify length, columns and order |
| Unclear "this" / "that" | Guesses the nearest paragraph or file | Edits the wrong object, even corrupts earlier context | Paste the source text and mark the exact scope |

Read that table backwards and you get a vital principle: **vagueness is quietly handing the model your right to make judgements**. Do not name the reader, and you have handed it the decision of who the reader is; do not set a length, and you have handed it the decision of how long is appropriate. To take back control, you need no special syntax — just write down, in plain words, the judgements you assumed were "obvious".

:::tip[💡 Tip]
Try the "assumption audit": hand your exact prompt to a friend who knows nothing about the task, and note the first question they ask back. That question is very often what the AI is guessing right now; answer it inside the prompt and you have removed one layer of vagueness.
:::

:::warning[⚠️ Common mistakes]
When a reply comes back bland, many people rush to switch tools or models, deciding "this AI isn't smart enough". But the same vague prompt will still be guessing in every tool. Fix the prompt before judging the tool — otherwise ten different assistants will all hand you roughly the same thin first draft.
:::

:::example[📝 Example 1: Making "tidy up these meeting minutes" clear]
**Task**: Zhi-ming sat through a one-hour project meeting, pasted the transcript into an AI and typed only "tidy up these meeting minutes". The AI returned a long full-text summary that even included the small talk. Identify at least three hidden assumptions in his prompt and rewrite it clearly.

**Steps**:

1. Recover assumption one, "who is it for": is it for attendees to cross-check, or for a manager who missed the meeting to get up to speed quickly? The level of detail differs.
2. Recover assumption two, "what is wanted": a full summary, a to-do list, or a decision log? "Tidy up" covers far too much.
3. Recover assumption three, "what format": how many points? Should owners and deadlines be marked? Should small talk be dropped?
4. Turn those three decisions into visible conditions and state the scope of the source material.

**Answer**: "Below is today's project meeting transcript. It is for a manager who did not attend; please turn it into a 'decisions and action items' record: first list three decisions already made, then an action list with an owner and a deadline for each item, no more than 25 words per item. Skip small talk and repetition, and do not write conclusions that are not in the transcript." Once the three assumptions are made explicit, the AI no longer has to guess what "tidy up" means.
:::

:::example[📝 Example 2: Spotting the cascading waste of "that thing" and multiple tasks]
**Task**: Mei-ling typed: "Smooth out that thing above, turn it into a table too, think of a few titles, check for typos, and while you're at it plan next week's meeting time." Point out the structural problems and show how to turn the first step into something verifiable.

**Steps**:

1. "That thing above" has an unclear referent: there may be several passages in the chat, so the AI has to guess which one; a wrong guess voids the whole round.
2. "Smooth it out a bit" is a subjective adjective: with no testable standard, you hand the definition of "smooth" to the model.
3. Five tasks at once — rewriting, tabling, naming, proofreading, scheduling — each needs a different format and a different judgement, so packed together every one comes out shallow.
4. Pin down the referent first, hand over only the first task, and give it a checkable standard.

**Answer**: First paste the source text and say: "Below is an event notice I wrote for a client. Please do just one thing: fix spelling and punctuation, and do not change any other wording or tone." Once that reply is confirmed, follow up with: "Now turn the corrected version into a three-column table: time, content, notes." Nailing down the referent and the task first keeps every later step from going wrong in a chain.
:::

:::quiz[🧠 Quiz 2-1]
**1. If you do not tell the AI "who this is for", what will it usually do?**
- [x] Fill in the gap with the most likely default, such as a general audience
- [ ] Refuse to answer until you supply the missing detail
- [ ] Automatically match your company's internal reader list

> Explanation: A language model continues with the most probable content rather than stopping to ask; missing information becomes a hidden assumption, not a flagged "unknown".

**2. Which description best captures the waste caused by vagueness?**
- [x] Ten seconds saved at the start are often paid back through several rounds of rework and downstream errors
- [ ] It only makes replies shorter and does not affect accuracy
- [ ] It makes the AI compute more slowly but leaves the content unchanged

> Explanation: Asking sets the starting point for verification and collaboration; once an assumption at the start is filled in wrongly, you pay for it through revisions, reformatting, or even a flawed deliverable.

**3. What does the "curse of knowledge" mean in the context of asking?**
- [x] The more familiar you are with something, the more you assume certain background "goes without saying"
- [ ] The AI's knowledge is out of date, so it cannot understand new terms
- [ ] The more professional your prompt, the more likely the AI is to crash

> Explanation: Familiar contexts make us underestimate how much is left unsaid; what is common sense to you is a vacuum to the AI, so it must be written out explicitly.
:::

## 2-2 The four parts: role, task, context, format

Once you know where vagueness hides, you need a structure for checking "what did I leave out?" **Role, task, context and format** are not magic incantations; they are a checklist for a **minimum sufficient specification**. Each part removes one particular kind of vagueness, and together they move "your standard for what counts as done" into words the AI can actually see.

What matters is understanding **why** each part works, rather than memorising a template:

- **Role** decides "whose eyes to look through", not "make the model genuinely become an expert". Saying "you are a customer service manager with ten years of experience" does not magically install ten years of experience; what it really does is set the register, the depth of terminology and the tie-breaking standard — when a dilemma arises, do we put the customer's feelings first or the company's position? A role is a **lens**, not a competence switch.
- **Task** defines "an output that can be accepted". Use a concrete verb, ideally one that answers "what would I see that tells me this is finished?" "Take a look at this" is not a task; "point out three phrases in this passage that could mislead readers" is.
- **Context** removes the "context vacuum": who the reader is, why it is being written, where it will be used, and what limits apply. It is the most often omitted and most expensive of the four — roughly eight out of ten hidden assumptions from the previous section live here.
- **Format** turns the result into a "shape that can be inspected". Once length, columns, order and tone are fixed, you can spot a mismatch without reading every line, and any follow-up can point precisely to one cell or one paragraph.

Chain the four parts together and you get a one-page formula:

> You are __. Please __. Context: __. Use a __ format, about __ words.

But treat this formula as a **checklist, not a mandatory form**. There is only one test: if leaving out a part would make the AI start guessing, that part is essential. To look up the Chinese meaning of one word, you can skip role and format; to produce a document that supports a manager's decision, you usually need all four. Thinking in prompts is really closer to writing a minimal work brief: the goal is not to fill every slot, but to get both sides to agree on what "done well" means.

| Part | Vagueness it removes | Why it works | Question to check yourself |
| --- | --- | --- | --- |
| **Role** | Tone, depth and tie-breaking standard unset | Sets a viewpoint and register, not injected expertise | "Whose standpoint and priorities should shape this?" |
| **Task** | Unclear what deliverable is expected | Turns intent into an acceptable verb and output | "What would I see that tells me this is done?" |
| **Context** | Reader, purpose and limits are a vacuum | Fills in what the curse of knowledge omitted | "Who reads it, where is it used, what must not be written?" |
| **Format** | Length and shape left to the model | Makes output inspectable at a glance and locally editable | "How many points, columns, how long, what tone?" |

:::tip[💡 Tip]
When setting a role, include the "tie-breaking standard" too. Instead of only "you are a senior product manager", add "prioritise what a reader can do immediately over exhaustiveness" — the title sets the voice, while the standard genuinely decides how it chooses between competing goals.
:::

:::warning[⚠️ Common mistakes]
The most common misuse is a lavish role with a vague task, such as half a paragraph declaring "you are the world's greatest consumer copywriter" without saying which product or which audience. A role only decides "how to look"; the task decides "what to do". Without a clear task, even the grandest role has nothing to act on.
:::

:::example[📝 Example 1: Rewriting a real request with the four parts]
**Task**: Guan-yu wants the AI to reply to a customer complaint. He originally wrote only "reply to this complaint". Rewrite it into a minimum sufficient specification using the four parts.

**Steps**:

1. Role: you are a customer service manager responsible for client relations; the tone should be reassuring without over-promising.
2. Task: based on the complaint below, draft a reply that first apologises, then states the known facts, then proposes the next step.
3. Context: the customer complains that an order arrived two days late with no notice; the company is an e-commerce business that can cover shipping but cannot promise compensation amounts; the reply goes directly to the customer.
4. Format: three paragraphs, about 180 words, formal but warm; do not promise a delivery date the warehouse has not confirmed.

**Answer**: "You are a customer service manager responsible for client relations. Based on the complaint below, draft a reply to be sent directly to the customer: first apologise, then state the known facts, then propose the next step. Context: the customer complains that an order arrived two days late with no notice; our company can cover shipping, but cannot promise a compensation amount or a new delivery date. Use three paragraphs, about 180 words, formal but warm, and do not add compensation beyond these terms." With all four parts in place, the AI will not commit the company to promises on its own.
:::

:::example[📝 Example 2: Diagnosing a missing part and predicting how the AI will fill it]
**Task**: Shu-fen's prompt is "make this product description more professional". Check all four parts, say what is missing, predict how the AI is most likely to fill the gap, and add the key sentence.

**Steps**:

1. Role: unspecified, so the AI will use a generic marketing voice.
2. Task: present, but "more professional" is too abstract to serve as an acceptance criterion.
3. Context: missing — who will read it? A product page, a manual, or internal sales notes? Are there efficacy claims or figures that must not be made?
4. Format: missing — how long? Keep the original paragraphs?

**Answer**: The biggest gaps are context and format. Without them, the AI will likely "professionalise" into a jargon-heavy essay and may even invent figures absent from the original. A better version: "Rewrite the product description below for first-time buyers, to be placed on the product page. Context: do not add any efficacy claims or figures that are not in the original, and do not exaggerate. Keep the original paragraph order, about 150 words total, trustworthy and not obscure." Once the reader, limits and length are supplied, "professional" finally has a testable definition.
:::

:::quiz[🧠 Quiz 2-2]
**1. What is the real function of the "role" part?**
- [x] Setting the viewpoint, register and tie-breaking standard of the answer
- [ ] Actually giving the model the full experience of that profession
- [ ] Replacing the task so that a strong role makes the task unnecessary

> Explanation: A role is a "lens", not a "competence switch"; it shapes voice and priorities but cannot add real expertise, nor can it substitute for a clear task.

**2. Which part is most often omitted yet most likely to hide hidden assumptions?**
- [x] Context
- [ ] Role
- [ ] Format

> Explanation: Who reads it, where it is used and what limits apply are all treated as "obvious" by the curse of knowledge; these context vacuums are the main source of the waste in the previous section.

**3. Which situation best justifies writing out all four parts?**
- [x] Producing a formal document for a manager's decision, where specifications and wording carry risk
- [ ] Looking up the Chinese meaning of one English word
- [ ] Asking for a quick rephrasing of one sentence just for yourself

> Explanation: The four parts are a minimum sufficient specification, not a mandatory form; the higher the risk and ambiguity, and the more the standards need aligning, the more worthwhile it is to write all four.
:::

## 2-3 Provide enough context — and examples

The four parts answer "what information to give"; this section asks "is the information in the right form?". Many people do write background and add adjectives, yet the result still misses the mark. The problem is usually not too little information, but **information in the wrong form**.

First principle: **adjectives are subjective; examples are alignment anchors**. "Make it more professional", "a bit livelier", "like the style we used before" — these have a picture in your head, but to the model they are just another set of probabilities to guess. A sample of writing you approve of, by contrast, lays out sentence patterns, information density, paragraph rhythm and word choice all at once, giving it something concrete to imitate. **Giving an example translates abstract taste into a sample that can be compared.**

Second principle: **pasting source material beats describing it**. Rather than "answer based on our company's latest return policy", paste the policy text into the chat and add "answer only from this text". This is not just more convenient; it is about reliability. Without the source, the model can only assemble something that sounds like a return policy from its training memory — precisely the hallucination risk addressed in Chapters 4 and 5. Put the primary source in its hands, and you can then require it to say "not stated" when something is missing.

Third principle: **write limits as three things — what to do, what not to do, and what to do when information is lacking**. Saying only "don't make it too long" still leaves a gap; a sturdier version is "no more than 150 words, add no figures absent from the source, and mark 'not mentioned in the source' wherever data is missing". That last sentence matters most: it decides in advance how to handle "I don't know", closing the door on the model making up a story.

One final caution in the opposite direction: **context needs boundaries**. Too much irrelevant material dilutes the key points, lengthens the conversation and distracts attention; if the material contains personal information or confidential data, that is another risk covered in Chapter 9. Aim for "just enough", not "as much as possible".

| Form of context | What it aligns | Best for | Watch out for |
| --- | --- | --- | --- |
| Abstract adjectives | Direction only; still requires guessing | Low-stakes, quick experiments | Do not rely on these alone for a formal deliverable |
| Concrete background (reader, purpose, limits) | Removes the context vacuum and hidden assumptions | The great majority of tasks | State explicitly what must not be done |
| Source material / original text | Gives the answer something real to rest on | Summarising, rewriting, checking | Add "answer only from this material" |
| A short sample | Aligns tone, structure and density | Fixed style, exacting formats | Say which layer to imitate; avoid copying content |

Think of these four forms as a ladder from weak to strong: **adjective → background → source material → example**. The further right you go, the less room the model has to guess. You do not have to climb to the top every time; when the previous rung still makes you revise repeatedly, that is the cue to add the next layer.

:::tip[💡 Tip]
To pin down a style, paste a 2-to-4-sentence sample and say explicitly, "imitate its sentence patterns and information density, but do not reuse the names, figures or content". That way you teach the form without mistaking the sample for new facts.
:::

:::warning[⚠️ Common mistakes]
Giving an example without saying "which part to imitate" often leads the AI to carry proper nouns, numbers, or even opinions from the sample straight into the final piece. An example is an anchor for **style**, not a **source of content**; draw that boundary actively.
:::

:::example[📝 Example 1: Three levels for the same task]
**Task**: Jian-hong wants an opening paragraph for an email newsletter. He describes it as "warm, professional, not too formulaic", and three drafts in a row have missed. Show how adding "background" and "an example" improves it in two layers.

**Steps**:

1. Level one (adjectives only): "Write a newsletter opening, warm, professional, not too formulaic." — the balance of "warm" and "professional" is still up to the model.
2. Level two (add background and limits): include reader, purpose, length and taboos so the adjectives land in a concrete context.
3. Level three (give a sample): paste an old opening he likes, name the sentence patterns and density to imitate, and do not copy the content.

**Answer**: "Please write an opening for an email newsletter. The readers are long-time subscribers of over two years, and the purpose is to announce this month's online talk. Context: no exaggerated promotion, and avoid formal openings like 'Dear Sir/Madam'; about 80 words. Please match the tone and rhythm of the following, without reusing its content — 'A reader asked me a question last month. I thought about it for two days and decided it was worth sharing with more of you.'" From adjective to background to example, the room left for guessing shrinks at each step.
:::

:::example[📝 Example 2: Stating limits and "what to do when the data is missing"]
**Task**: Yi-jun wants the AI to turn an internal employee benefits policy into a Q&A for staff, but her biggest fear is that the AI will "fill in" benefits that were never written. Design a prompt containing the source, the limits and the handling of missing information.

**Steps**:

1. Paste the source and set the scope: "Below is the full text of this year's approved benefits policy. Answer only from this text."
2. State what not to do: "Do not estimate or add any amounts, days or eligible groups not written in the text."
3. Specify the output when information is lacking: "For anything you cannot find, write 'not mentioned in the source', and end with three questions I should confirm with HR."

**Answer**: "Below is the full text of this year's approved benefits policy. Using only this text, turn it into five Q&As for all employees, each under 60 words. Do not estimate or add any amounts, days or eligible groups not written in the text; wherever there is no basis, mark 'not mentioned in the source', and end by listing three questions I should confirm with the HR department." Writing "what to do when I don't know" into the instruction is the most effective gate against unauthorised filling-in.
:::

:::quiz[🧠 Quiz 2-3]
**1. Why does "giving a sample" usually stabilise style better than "listing five adjectives"?**
- [x] A sample lays out sentence patterns, density and rhythm concretely, becoming an anchor to imitate
- [ ] A sample makes the AI compute faster
- [ ] Adjectives are automatically ignored by the system

> Explanation: Abstract adjectives still have to be guessed, while a sample directly provides a comparable concrete example, reducing subjective mismatch.

**2. What is the most reliable way to make the AI answer based on a company return policy?**
- [x] Paste the policy text into the chat and ask it to "answer only from this material"
- [ ] Simply warn it "please verify and do not make things up"
- [ ] First ask whether it remembers the company's policy and then trust the answer

> Explanation: Without the source, the model can only complete from memory, leaving a hallucination risk; pasting the material and bounding the scope makes the answer verifiable.

**3. What is the main effect of adding "if the source does not say it, mark 'not mentioned in the source'"?**
- [x] It specifies in advance what to do about gaps, closing the door on the model inventing a story
- [ ] It automatically shortens the output
- [ ] It guarantees the answer is completely correct

> Explanation: It constrains behaviour when faced with a blank, reducing unauthorised filling-in; it still does not guarantee accuracy, so risk-based fact-checking remains necessary.
:::

## 2-4 Hand over one task at a time

Even with all four parts complete and both context and examples in place, cramming five tasks into one prompt will still collapse the quality. This is not the AI being uncooperative; there are three structural reasons:

1. **A finite output budget**: asking it to write a letter, build a table, brainstorm titles, proofread and plan a schedule in one go makes it split a limited span of length and coherence across five goals, so every part lands at "adequate" and none at "usable".
2. **Competing goals**: "complete" versus "brief", "lively" versus "formal", "lead with the conclusion" versus "chronological order" often pull against each other. With no priority set in the same sentence, the model has to weigh them itself, and its weighting need not match yours.
3. **No way to attribute the fault**: hand over five things, get an unsatisfactory result, and you cannot tell which instruction went wrong, so the next round is a guess over the whole bundle. This is the deepest value of "one thing at a time" — **making every step verifiable**, and giving the follow-ups in Chapter 3 and the fact-checking in Chapter 5 a clear target.

The corresponding practice is **sequential asking**: hand over the first task, accept it, then hand over the next, using the previous output as the input for the next round. Each round then changes only one variable, so whether the result is good or bad can be traced to that specific sentence, and the lesson is reusable.

The same logic applies to "controlling the output". Specifying length, format and reader level is really **defining acceptance criteria**: instead of "make it better and shorter", say "for a new colleague, three bullets, one line each, under 120 words in total". With visible criteria you can tell whether the bar is met, and a follow-up can precisely say "change only the second bullet, leave the rest alone".

| Risk of bundling everything | Benefit of sequential asking | Contrast |
| --- | --- | --- |
| Every task is shallow; none is usable | Each task can reach a deliverable standard | Finalise the notice, then the table, then proofread |
| No one decides when goals conflict | One priority per round | First seek completeness, then request shortening |
| Cannot locate the cause of an error | Attribution to one specific instruction | "Change only the tone this round" shows its effect clearly |
| Length split across five goals | Each step gets the full output space | Give the table its own round so columns stay uncrowded |

When is it fine to combine? If two tasks are independent and both trivial (such as "also check for typos"), putting them together is sometimes harmless; but as soon as they involve **different formats, different readers or different trade-off standards**, split them. This judgement is more useful than "always split to the smallest unit": the point of splitting is to make each step verifiable, not to shred the conversation into fragments.

:::tip[💡 Tip]
Give each round an "acceptance question": when the reply arrives, first ask yourself "does this meet this step's conditions?" and only then move on. Do not pour out the remaining three tasks at once; slowing the pace by half a beat saves several rounds of rework.
:::

:::warning[⚠️ Common mistakes]
Splitting into a sequence does not mean "retype the entire background every round". Within the same conversation the AI remembers earlier turns, so the next round only needs "building on the above, please take that version and…". If you switch to a completely different topic, however, start a new conversation and bring a condensed summary plus key decisions (see Chapter 8) so old context does not keep piling up as noise.
:::

:::example[📝 Example 1: Splitting multiple tasks into sequential asking]
**Task**: Pei-shan is organising a book club and originally planned to ask the AI all at once: "write the event announcement, make a registration form, think of three titles, and plan the agenda". Break this into a step-by-step conversation and state the acceptance point for each step.

**Steps**:

1. Step one, announcement only: give role, context and format, and obtain text ready to post.
2. After acceptance, step two, registration form: base it on the announcement, specify the fields, keep it separate from the announcement's layout.
3. Step three, titles: fix the purpose and count so they do not clash with the announcement's tone.
4. Step four, agenda: specify the duration and reader level as the final piece.

**Answer**: Step one: "You are a community event planner. Please write an announcement for a book club for office workers on time management, next Saturday at 2 p.m., capped at 20 people, free; three paragraphs, about 150 words, warm but not over-hyped." Once confirmed, continue: "Building on the above, make a registration form based on this announcement, with fields for name, contact details and whether they will bring a guest — table only." Then request three titles and a 90-minute agenda separately. Every step can be accepted on its own, and if something is off you know exactly which sentence to change.
:::

:::example[📝 Example 2: Naming the reader level and acceptance criteria so output can be checked]
**Task**: Zhi-yuan wants the AI to explain "what is inflation", but worries it will be too academic. Show how to turn "make it simpler" into verifiable conditions, and how to follow up if the reply is still too long.

**Steps**:

1. Specify the reader level: instead of saying "simple", say who the reader is and what cannot be used.
2. Specify form and length: bullets, number of examples, total word count.
3. Set a single change for the next round: alter one item, not the whole package.

**Answer**: "Explain inflation in words a first-year middle-school student could understand. Context: no mathematical formulas or economics jargon. Use three everyday examples, two sentences each, about 180 words in total." If the reply is still too long, follow up by changing just one thing: "Keep the three examples, but cut the whole thing to under 100 words and change nothing else." With acceptance criteria in hand, revisions have a clear target.
:::

:::quiz[🧠 Quiz 2-4]
**1. What is the core reason for "one task at a time"?**
- [x] It makes every step verifiable and attributable, avoiding competing goals and a diluted output budget
- [ ] Because the AI can only understand one sentence at a time
- [ ] Because the chat box has a one-line limit

> Explanation: Splitting is not about weak comprehension; it controls the output budget, removes goal conflicts, and lets each round's success or failure map to a specific instruction.

**2. Which line best counts as a "verifiable acceptance criterion"?**
- [x] For a new colleague, three bullets, one line each, under 120 words total
- [ ] Please make it shorter, friendlier and better
- [ ] You should know what I want

> Explanation: "Shorter, friendlier" are subjective; naming the reader, number of points, line length and total words makes compliance visible at a glance.

**3. After splitting into sequential asking, how should you carry earlier turns into the next round?**
- [x] Within the same conversation, say "building on the above, please take that version and…" without retyping all the background
- [ ] Repaste the entire first prompt verbatim every round
- [ ] Ignore earlier context and treat every round as a brand-new conversation

> Explanation: Conversational tools remember the current conversation, so "building on the above" suffices; if you move to a wholly new topic, start a new conversation and bring a condensed summary.
:::

:::try[🧪 Try it]
Take one piece of writing you genuinely need to do today and run the same request three times: first with your usual vague one-liner; second with all four parts — role, task, context and format — filled in; third with a short sample added and an explicit note to imitate only the tone and structure. Line the three versions up and record, item by item, "where did the AI fill in an assumption for me?" Notice which layer made the biggest difference.
:::

:::challenge[🔥 Challenge]
For a real deliverable you need to produce, write a "minimum sufficient specification": one line for each of the four parts, plus two prohibitions and one sentence on "what to do when the data is missing". Then set three acceptance criteria (reader, length, format) and pre-write the one-thing-at-a-time follow-up you would use if the first version drifts. Finally run it once and compare your specification against the AI's output to find what it still guessed.
:::

:::key[🔑 Key terms]
**Hidden assumption**: a judgement you left out of the prompt that the AI fills in with the most likely default. **Curse of knowledge**: background so familiar to you that it feels "obvious", yet entirely absent for the AI. **Minimum sufficient specification**: just enough instruction that the AI has no need to guess. **Four parts**: role (viewpoint and priorities), task (acceptable output), context (reader, purpose and limits), format (length, shape and tone). **Example anchor**: a concrete sample that aligns an abstract style. **Sequential asking**: handing over one task at a time, accepting each before moving on. **Acceptance criteria**: visible requirements that let you judge whether the output meets the bar.
:::

:::exam[🏆 Chapter 2 exam]
**1. When a prompt leaves a gap, what does the AI usually do?**
- [x] Fill it with the most likely default from training, creating a hidden assumption
- [ ] Stop and ask you a series of questions
- [ ] Leave the field blank with a question mark

> Explanation: A language model is built to continue and complete, not to halt; whatever you omit is "reasonably filled in", which is exactly why vagueness is dangerous.

**2. Why does the "curse of knowledge" make people write vague prompts?**
- [x] Familiarity with the work makes them underestimate how much background is left unsaid
- [ ] They do not know technical terms and are afraid to write more
- [ ] They assume the AI's knowledge base is more complete than their own

> Explanation: Context that is common sense to you is a vacuum to the AI; background you would automatically supply to a new colleague is often omitted for an AI.

**3. Which kind of vagueness most easily causes "editing the wrong object and voiding the whole round"?**
- [x] Unclear references like "this" or "the one above"
- [ ] Forgetting polite language
- [ ] Using full-width punctuation

> Explanation: An unclear referent makes the model guess the nearest paragraph or file; once it guesses wrong, every subsequent edit lands on the wrong object.

**4. Which statement about the "role" part is most accurate?**
- [x] It sets viewpoint, register and tie-breaking standards without genuinely adding professional experience to the model
- [ ] The more exaggerated the role, the more real credentials and knowledge the model gains
- [ ] A good role means you no longer need to state the task

> Explanation: A role is a lens, not a competence switch; it shapes voice and priorities but still needs a clear task and context alongside it.

**5. Which of the four parts is most often left out unintentionally while hiding the most hidden assumptions?**
- [x] Context
- [ ] Format
- [ ] Role

> Explanation: Reader, purpose and limits are easily treated as "obvious"; these context vacuums are the root of all kinds of rework.

**6. Which line best embodies the idea of a "minimum sufficient specification"?**
- [x] Write out just the information whose omission would make the AI guess, without forcing a template
- [ ] Every prompt must fill all four parts
- [ ] Write as long and detailed as possible; more is always better

> Explanation: The four parts are a checklist, not a mandatory form; the goal is "just enough", not a word-count or slot requirement.

**7. Which approach best stabilises the style of a piece of writing?**
- [x] Paste a sample you approve of and say to imitate its sentence patterns and density without copying content
- [ ] String together ten adjectives describing "the feeling I want"
- [ ] Ask the AI to "be creative and have some personality"

> Explanation: An example is an alignment anchor that turns abstract taste into a concrete sample; you still need to draw the line between imitation and copying.

**8. What is the safest combination for making the AI answer from an internal policy?**
- [x] Paste the original text, restrict it to "answer only from this material", and require "not mentioned in the source" for gaps
- [ ] Just warn it "do not make things up"
- [ ] Ask whether it remembers the policy and then trust the reply

> Explanation: Supplying the source, setting the scope and pre-deciding how to handle gaps together are what effectively suppress filling-in and hallucination.

**9. What structural problem is most likely when you hand over five tasks at once?**
- [x] The output budget is split, goals pull against each other, and an error cannot be attributed
- [ ] The AI refuses to carry out more than three instructions
- [ ] The conversation automatically clears its earlier context

> Explanation: Multiple goals constrain and dilute quality, and an unsatisfactory reply gives you no way to tell which instruction caused it.

**10. After splitting into sequential asking, which follow-up is best if the first version is too long?**
- [x] Keep the content and examples, but cut the whole thing to under 100 words and change nothing else
- [ ] No, rewrite everything, and also change the tone and add a table
- [ ] Forget it, I will write it myself

> Explanation: Changing one thing at a time lets you attribute the effect and preserve what already worked; "rewrite everything and add demands" just returns to the old habit of bundling.
:::
