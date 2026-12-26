---
title: 'Collaborating I: Embedding AI in a Workflow'
order: 7
level: 2
minutes: 20
summary: 'Learn to plan a human–AI division of labor: hand drafting, organizing and comparing to AI while keeping goals, trade-offs and accountability for yourself. Use a draft → review → final version workflow to control quality, turn effective prompts into reusable templates and checklists, and enlist AI as a reviewer and adversary to expose blind spots.'
---

:::note[📌 Chapter Overview]
The previous chapters covered how to ask and how to verify. This chapter connects them into a full workflow. You will learn to map a human–AI division of labor, run a draft → review → final version process, distill effective prompts into templates and checklists, and finally turn AI into a reviewer and opponent who pokes holes in your own plans.
:::

## 7-1 Mapping the human–AI division of labor

People tend to fall into one of two extremes when using AI. Some hand over everything without even thinking through the goal, then spend more time cleaning up the mess than they saved. Others do everything themselves and only ask AI to polish a sentence now and then, never really embedding it in a workflow. A more reliable approach is to draw a **human–AI division of labor map**: break a task into steps, then decide for each step who leads and where a checkpoint belongs.

The principle is not "who is smarter," but **give AI the work that is repeatable and quick to redo, and keep for yourself the work that needs context, value judgments and accountability**. AI is good at drafting, organizing, summarizing, comparing, rewriting and listing options. People are good at setting goals and choosing an audience, weighing priorities, checking key facts and giving the final sign-off. In the language of earlier chapters, AI makes the **draft** fast and complete; people do the **review** and make the call.

Use this table as a starting point:

| Stage | Lead | What AI does | What the person does |
| --- | --- | --- | --- |
| Set the goal and audience | Human | Suggests possible goals and audience profiles to choose from | Decides what to achieve, for whom and what success looks like |
| Gather and organize material | AI | Classifies, summarizes, removes duplicates, builds tables | Sets the scope of material and spot-checks summaries for distortion |
| Produce the first draft | AI | Writes a draft to the requested format and flags "to verify" | Supplies context and format, checks for drift |
| Compare options | AI | Lists pros, cons, risks and cost differences | Chooses based on the real situation and adds constraints AI cannot know |
| Verify key facts | Human | Flags items needing verification and suggests where to check | Cross-checks primary sources, confirms figures and citations |
| Weigh trade-offs and set direction | Human | Offers alternative views and counterarguments when asked | Decides which version to adopt and owns the consequences |
| Final sign-off and delivery | Human | Cannot sign or take responsibility on your behalf | Reviews item by item, discloses AI assistance honestly, sends the deliverable |

There are two important ways to read this table. First, **"lead" does not mean "hands off"**: when AI leads organizing, you still set the scope and spot-check the output; when you lead on trade-offs, you can still ask AI to list options first. Second, **the closer you get to delivery, the heavier the human share**: goals and sign-off stay firmly in human hands, while the time-consuming middle work goes to AI. To decide whether a step can be released by AI, ask one simple question: "If this step is wrong, who ultimately answers to the reader, client or manager?" Whenever the answer is "me," the checkpoint belongs with you, not with AI.

:::tip[💡 Tip]
Before starting, spend two minutes breaking the task into three to five steps, label each "AI / human / shared," and mark a checkpoint. Once the map is drawn, it is much harder to slide into "hand over everything" or "carry everything alone."
:::

:::warning[⚠️ Common mistakes]
The most common mistake is not using too much AI, but **outsourcing the goal-setting too**: asking "write me a report" without deciding whom it must persuade or what action it should prompt. AI can help you clarify the goal, but you must confirm it—otherwise even a polished draft points the wrong way.
:::

:::example[📝 Example 1: Drawing a division-of-labor table for a client briefing]
**Task**: Ana is preparing slides and a script for next week's client briefing. She wants to bring AI into the workflow but worries about losing control. Draw her a human–AI division-of-labor table.

**Steps**:

1. Break the task into steps: confirm purpose and audience → gather product material → outline the slides → write the script → check figures and promises → rehearse and finalize.
2. Decide for each step who leads and who reviews.
3. Place checkpoints at "check figures and promises" and "finalize," since errors there directly damage the client relationship.

**Solution**:

| Step | Lead | AI's job | Human checkpoint |
| --- | --- | --- | --- |
| Purpose and audience | Human | Lists possible briefing goals | Confirms the desired outcome and who will attend |
| Gather material | AI | Summarizes the spec sheet into key points | Spot-checks against the manufacturer's documents |
| Outline and script | AI | Writes a first draft and flags "to verify" | Checks tone and whether it stays on topic |
| Figures and promises | Human | Lists every number and commitment | Verifies each item and deletes unsupported guarantees |
| Rehearse and finalize | Human | Simulates questions, plays a demanding client | Rehearses aloud, finalizes and prepares replies |

The point: AI takes on the most time-consuming gathering and first-draft work, while Ana saves her time for goals, verification and the final live review.
:::

:::example[📝 Example 2: Telling "hand over everything" from "dividing labor"]
**Task**: Here are two ways to produce a "quarterly department report." Identify which one is a human–AI division of labor and explain the risk in the other.

- A: Tell AI "write me a quarterly report," change the date on the output and send it to the manager.
- B: First list this quarter's three goals and actual results yourself, ask AI to turn them into a table and a first draft, then check every figure, add a client development AI could not know, and finalize it yourself.

**Steps**:

1. Against the division-of-labor map, see who handles each of the four parts: goals, draft, verification, sign-off.
2. In A, AI handles nearly all four; the person only "sends."
3. In B, the person keeps goals and sign-off, gives organizing and drafting to AI, and adds a verification checkpoint.

**Solution**: B is a genuine division of labor; A is "letting go completely." A carries three risks: the goals may miss what the manager actually wants to see; figures and results may be wrong or invented by AI; and if questioned, you cannot explain the content or stand behind the report. **The heart of collaboration is not how much AI you use, but whether the human is still at the helm.**
:::

:::quiz[🧠 Quiz 7-1]
**1. In a human–AI division of labor map, which item belongs most firmly under human leadership?**
- [x] Setting goals, weighing trade-offs and giving the final sign-off
- [ ] Summarizing a long document into a table
- [ ] Producing the first draft

> Analysis: Goals, value trade-offs and accountability require context and authority and cannot be handed to AI; summarizing and drafting are repeatable tasks AI handles well.

**2. What is the most useful question for deciding whether a step can be released by AI?**
- [x] If this step is wrong, who is ultimately responsible?
- [ ] Will this step make the conversation too long?
- [ ] Does AI enjoy doing this step?

> Analysis: Responsibility determines where the checkpoint sits; the closer to delivery, the heavier the human review.

**3. Which reading of "lead" is correct?**
- [x] When AI leads, the person still sets scope and spot-checks; when the person leads, they can still ask AI for options
- [ ] When AI leads, the person never needs to look at the output
- [ ] When the person leads, AI cannot help at all

> Analysis: Division of labor is collaboration, not a wall. "Lead" means who decides and reviews, not who is allowed to touch the step.
:::

## 7-2 Draft → Review → Final version

With a division-of-labor map in hand, fix the process into three stages: **draft, review, final version**. Each stage has different inputs, outputs and checkpoints; blurring them together is where things go wrong. Many people treat "generating a draft" and "confirming it is ready to send" as one action, so the moment AI produces text they paste and send it—exactly how hallucinations and errors slip into formal documents.

**Stage 1, "draft,"** is led by AI. Its input is your four-part prompt and background material; its output is a **revisable first draft**. The key requirement is to **make the draft flag its own uncertainty**: ask it to mark guesses, figures, citations and anything needing verification as "to verify," and to attach the sources it used. That gives stage 2 a clear handle instead of forcing you to guess what is trustworthy.

**Stage 2, "review,"** is led by the human, working from the draft plus its "to verify" list. Three things happen here: check key facts (cross-checking and primary sources from Chapter 5), check alignment with the goal and audience (any drift, is the tone right), and set verification intensity by risk tier (high risk must be checked, medium sampled, low released—see §5-4 and Chapter 6). Review is not rewriting every word; it is focusing effort where errors are most likely and most costly.

**Stage 3, "final version,"** is also led by the human, and only now is there a final deliverable. Actions include adding information only you know, unifying formatting, keeping a version record, disclosing AI assistance honestly where appropriate (Chapter 9), and finally "signing" it out. **Nothing counts as a deliverable until it is finalized; a draft is never a final version.**

| Stage | Lead | Input | Output | Checkpoint |
| --- | --- | --- | --- | --- |
| Draft | AI | Four-part prompt, background material | First draft + "to verify" list | Is the format right, has it drifted? |
| Review | Human | Draft, "to verify" list | Annotated revision notes | Key facts, goal alignment, risk tier |
| Final version | Human | Post-review revisions | Deliverable final version | Figures and citations, tone, disclosure and sign-off |

:::tip[💡 Tip]
Add one sentence to the end of your drafting prompt: "List a 'to verify' checklist at the end, and explain why each item needs checking." You can then review against that list instead of guessing sentence by sentence where errors might hide.
:::

:::warning[⚠️ Common mistakes]
Do not treat "AI sounds confident" as "already verified." Fluent generation and an authoritative tone are two different things from factual accuracy; the more a sentence reads like a settled conclusion, the more you should go back and check its figures, dates and citations.
:::

:::example[📝 Example 1: Running the three stages on a weekly report for a manager]
**Task**: Ben submits a weekly department report to his manager. He wants to save time with AI without making mistakes. Walk him through draft, review and final version.

**Steps**:

1. Draft: give full context and ask for uncertainty to be flagged.
2. Review: verify against the "to verify" list and align with what the manager cares about.
3. Final version: add internal updates only he knows, unify formatting and send.

**Solution**:

- Drafting prompt: "You are the secretary to a department head. Based on the three work notes I paste below, write a weekly report for the manager with three columns: 'Completed this week', 'In progress', 'Needs manager support', no more than three bullets per column. Where the material is silent, write 'Not mentioned in source'; flag uncertain figures as 'to verify', and end with a 'to verify' list."
- Review: Ben checks the listed "120 clients" against the original report, catches that AI wrote "120 individual clients," and corrects it; he also confirms "Needs manager support" actually names the blocked budget issue.
- Final version: Ben adds the "coordination with procurement next week" that AI could not know, standardizes abbreviations, reads it through himself and then sends it.

Keeping the three stages separate lets AI save layout and first-draft time while Ben spends his effort on verification and judgment.
:::

:::example[📝 Example 2: Catching a suspected fabricated figure during review]
**Task**: Mia asks AI for copy saying "our company's market share reached 23% last year," but during review she cannot find any source for the number. What should she do?

**Steps**:

1. Do not simply edit the number and move on; trace the problem back to its source.
2. Return to the draft stage and ask AI for the basis of that sentence; if it cannot cite a usable primary source, treat it as unverified.
3. Check the official annual report or internal statistics. If nothing confirms it, delete it, rewrite it as a supported claim, or phrase it approximately with a range—rather than leaving a precise number with no provenance.

**Solution**: Go back with a correction: "I could not find a basis for '23%' in the last version. Do not give a precise figure for now; rewrite it without a specific percentage, and list the data I need to confirm with the business unit." If the true figure turns out to be 21%, enter it manually with the source noted. **The value of review is catching the problem, not erasing it; after fixing, return to the final-version checkpoint to confirm once more.**
:::

:::quiz[🧠 Quiz 7-2]
**1. What is most valuable to request from AI during the draft stage?**
- [x] A "to verify" list plus the sources it used
- [ ] A single sentence promising the output is completely correct
- [ ] Omitting all citations to keep it short

> Analysis: Surfacing uncertainty lets review target the right spots; a promise of correctness is only tone, not verification.

**2. Which of the following is NOT a core task of the review stage?**
- [x] Rewriting the entire text word for word in your own voice
- [ ] Checking key facts against primary sources
- [ ] Setting verification intensity by risk tier

> Analysis: Review is gatekeeping focused on high-risk and key facts, not a line-by-line rewrite; light polishing belongs in the final version.

**3. Which statement best captures the meaning of "final version"?**
- [x] The final version in which a person fills in the last details, completes review and signs off on delivery
- [ ] The untouched first output from AI
- [ ] A draft that reads smoothly and can be sent as is

> Analysis: The final version is the accountability gate where a person completes confirmation and sign-off; a draft is never final.
:::

## 7-3 Templates and checklists

Reinventing your prompt every time means paying the same effort twice. Distilling prompts that worked in Chapters 2 and 3 into **templates**, and condensing the review items from Chapter 6 into **checklists**, is what makes collaboration repeatable and handoff-ready. The division is clear: **a template governs "how to produce,"** turning role, task, context, format and constraints into replaceable fields; **a checklist governs "whether it can be released,"** ticking off source, date, figures, citations, opposing views and personal information one by one.

| Component | Purpose | Example contents | When to update |
| --- | --- | --- | --- |
| Prompt template | Stabilizes output quality and cuts rewriting | Role, task, context, format, constraints + safety line | When the same problem occurs twice, or a better wording is found |
| Review checklist | Decides whether a deliverable can be released | Source, date, figures, citations, opposing views, PII | After something slips through once |
| Handoff summary | Preserves context across chats or tools | Goal, decisions made, glossary, to-dos | Before starting a new chat (Chapter 8) |

Three principles guide template design. First, **leave replaceable fields**, marked with 【】 or underscores, and fill them in before sending. Second, **build in a safety line**, such as "Answer only from the material I provide; write 'Not mentioned in source' for anything absent, and flag uncertainty as 'to verify'." Third, **do not overfill it**, leaving room to adjust for each task. A checklist, meanwhile, should be "short, tickable, ordered"—five to eight items is usually most useful; anything longer tends to go unread.

There is only one best time to update: **when the same mistake happens a second time, revise the template or checklist**, writing the fix back rather than relying on memory. Over time, these templates and checklists become your personal method—and something you can hand directly to a colleague.

:::tip[💡 Tip]
Save each template as a copyable block of text with replaceable fields wrapped in 【】. Fill the fields before sending and do a quick scan for blanks, so you never forget to specify context or format.
:::

:::warning[⚠️ Common mistakes]
A template is not a license to make every document taste the same. When the audience, purpose or risk level changes, adjust the context and format fields; assuming "following the template is safe" and skipping verification only bakes errors into the process.
:::

:::example[📝 Example 1: Building a weekly-report template]
**Task**: Ana writes a weekly progress report for her manager and wants a reusable prompt template plus a release checklist.

**Steps**:

1. Identify the skeleton that stays the same each week: role, columns, length, tone, flagging rules.
2. Pull everything that changes week to week into 【】 fields.
3. Condense Chapter 6's review items into a tickable checklist.

**Solution**:

> You are the secretary to the 【department】 head. Based on the 【work notes】 I paste, write a progress report for 【manager / team】 with three columns: 【completed / in progress / needs help】, no more than 【three】 bullets per column, in a 【concise, objective】 tone. Answer only from the material I provide; write "Not mentioned in source" for anything absent, flag uncertain figures and commitments as "to verify", and end with a "to verify" list.

Paired checklist: □ Figures match the original reports　□ Dates are correct　□ No results added without source　□ Items needing help are specific　□ No personal information or undisclosed confidential data　□ Read through once and finalized.

Fill one, tick the other, and every week produces a consistent result without skipping verification.
:::

:::example[📝 Example 2: Writing a mistake back into the template]
**Task**: Last week Mia used a template for event statistics and AI invented an "85% participation rate" that nearly made it into an external deck. How should she revise the template and checklist to prevent a repeat?

**Steps**:

1. Diagnose the gap: the template said "answer only from the data," but did not explicitly forbid calculating percentages.
2. Add one concrete restriction to the template's constraints.
3. Add a matching checklist item so it is guaranteed to be seen before release.

**Solution**: Add to the template: "Do not calculate or estimate any percentage, total or growth rate on your own; for any number absent from the data, write 'Not mentioned in source'." Add to the checklist: "□ Every percentage and total can be traced to source data." **Writing the lesson back into the tool—rather than keeping it in your head—is what makes a template more reliable with each use.**
:::

:::quiz[🧠 Quiz 7-3]
**1. What is the correct division between a template and a checklist?**
- [x] The template governs "how to produce"; the checklist governs "whether it can be released"
- [ ] The template governs "whether it can be released"; the checklist governs "how to produce"
- [ ] Both replace the person's final judgment

> Analysis: A template turns effective prompts into a repeatable way of producing output; a checklist lists the gatekeeping items that decide whether the deliverable meets release standards.

**2. Which template-design choice is least appropriate?**
- [x] Hard-coding every field so no task may ever adjust them
- [ ] Marking replaceable fields with 【】
- [ ] Building in a safety line like "flag uncertainty as 'to verify'"

> Analysis: Templates need flexibility to fit the audience, purpose and risk; hard-coding them only locks errors in place.

**3. When should you update a template or checklist?**
- [x] When the same mistake happens a second time, write the fix back in
- [ ] Never update it—the more fixed, the better
- [ ] Every time the date changes

> Analysis: Repeated mistakes signal a gap in the tool itself; writing the fix back is how a personal method truly accumulates.
:::

## 7-4 Enlisting AI as reviewer and opponent

The first three sections treat AI as a "helper." This one flips the role and makes it a **reviewer and opponent**. The same tool, given a different role, offers different value: ask it to find faults, produce counterexamples and argue the opposing side, and it becomes an always-available reader who will not hesitate to be blunt. This echoes "ask AI to question you first" in Chapter 3 and "ask AI to help you verify" in Chapter 5, only now the target is your finished work rather than your prompt.

Three common uses:

1. **Find faults**: check for internal contradictions, whether numbers add up, whether tone matches the audience, and any unsupported assertion.
2. **Find counterexamples and opposing views**: ask for "the three strongest reasons someone might reject this plan," helping you escape a single viewpoint and echo chamber (see §4-3 on sources and bias).
3. **Stress-test**: have it play a demanding client, an auditor or a review panel, simulating the hardest questions so you can prepare replies in advance.

| Role to play | How to ask | Best timing | What the person should watch |
| --- | --- | --- | --- |
| Reviewing editor | "Find faults only, do not rewrite; list contradictions and unverified claims" | Before finalizing | Judge each criticism on its merits |
| Opposing view | "Give the three strongest reasons against this plan" | During ideation | Do not be steered by one dissent; check against the goal |
| Demanding client | "You have a tight budget and a strict deadline—ask me the three toughest questions" | Before a pitch or presentation | Turn simulated questions into revisions rather than rewriting wholesale |

One technique matters here: **give AI both your draft and the review criteria, and state plainly "comment only, do not rewrite."** If you ask it to find faults and fix them in one go, it tends to wash out your original meaning and voice, and you cannot see where the problem actually was. An even more important reminder: **AI's criticism is itself a "draft," not a final verdict.** It may manufacture faults to seem useful, or flatter your existing biases; you must decide whether each point holds before accepting it.

:::tip[💡 Tip]
Instead of vaguely asking "Are there any problems?", try "List the three things you are least certain about, and the single sentence most likely to be challenged." That is far more likely to surface real blind spots.
:::

:::warning[⚠️ Common mistakes]
Do not treat AI's evaluation as a final verdict, and do not accept it wholesale just because it sounds sure of itself. Its "flaws" sometimes stem from misreading your context; before adopting one, check it against your original goal and source material.
:::

:::example[📝 Example 1: Asking AI to find three flaws in your own plan]
**Task**: Ben has written a plan for an internal knowledge-sharing session and wants AI to poke holes in it. Demonstrate how he should ask and how to handle the criticism.

**Steps**:

1. Paste the full plan along with background and review criteria.
2. State "comment only, do not rewrite" and ask for the three most serious flaws with reasons.
3. Check each point against his goals and real constraints, deciding what to change and what to ignore.

**Solution**: Ask: "Below is a plan for a knowledge-sharing session for 40 colleagues, aiming to get people to participate again next quarter. Act as a senior event reviewer, comment only and do not rewrite, and list the three flaws most likely to make this fail, with reasons. Mark which ones need more data from me before you can judge."

Suppose AI flags "① the time slot clashes with month-end closing, ② there is no incentive, ③ no backup speaker." Ben checks the calendar and confirms ① and ③, but ② conflicts with his original "encourage voluntary participation" principle, so he declines it. **Using AI as an opponent is about thinking more clearly yourself, not letting it decide for you.**
:::

:::example[📝 Example 2: Playing a demanding client to stress-test a persuasive letter]
**Task**: Mia is about to send a letter persuading her manager to increase the training budget, and wants to anticipate objections. How should she ask AI to help?

**Steps**:

1. Set the role and stance so AI stands on the most pressuring side.
2. Ask for concrete, sharp questions rather than vague "feelings."
3. Take the two hardest questions and fold the answers into the letter or prepare them for a face-to-face meeting.

**Solution**: Ask: "You are a manager with strict budget review and a 20% cut planned next year. Here is my letter requesting a higher training budget. From that stance, ask me the three sharpest questions and point out the single sentence most open to challenge—but do not rewrite the letter."

If AI asks "How do you measure the return?" and "Why not use free resources first?", Mia adds data on the error-rate drop after last quarter's training and a cost comparison for running a small pilot, then finalizes it herself. **The output of a stress-test is not a new letter, but a more resilient version of the original.**
:::

:::quiz[🧠 Quiz 7-4]
**1. Why state "comment only, do not rewrite" when asking AI to review?**
- [x] To stop it from quietly changing your meaning and voice so you cannot see the real problem
- [ ] Because AI cannot rewrite
- [ ] To make the reply shorter

> Analysis: Finding faults and rewriting in one step conflates two jobs and can wash out your context and tone; separating them lets you evaluate each criticism.

**2. Which question is most likely to expose a genuine blind spot?**
- [x] "List the three things you are least certain about, and the sentence most likely to be challenged"
- [ ] "Praise the strengths of this plan"
- [ ] "Does this plan have any problems?"

> Analysis: Naming "uncertain points" and "the most challengeable sentence" elicits specific, testable answers far better than a vague "any problems?"

**3. How should a person handle a "flaw" AI points out?**
- [x] Check it against the goal and source material, decide whether it holds, then accept or decline
- [ ] Accept every point and revise immediately
- [ ] Ignore all of it, since AI does not understand your situation

> Analysis: AI's criticism is also a draft—it may misread context or echo bias. Verify before adopting so you are not led astray.
:::

:::try[🧪 Try it]
Pick a piece of writing you genuinely need to submit today. First draw a three-to-five-step human–AI division-of-labor table; then run the draft → review → final version process, asking AI for a "to verify" list with the draft, and finally have it play a picky reader and flag three flaws. Compare: which stage saved you the most time, and which stage absolutely required your own judgment?
:::

:::challenge[🔥 Challenge]
Choose one recurring task (a weekly report, meeting notes, a client reply) and design a "prompt template + release checklist" for it. Use it three times in a row. Each time, note what the template saved you, what the checklist caught, and what new error appeared that should be written back into the template. After three rounds you will have a collaboration workflow that is truly your own.
:::

:::key[🔑 Key terms]
**Human–AI division of labor**: giving repeatable drafting, organizing and comparing to AI while keeping goals, trade-offs and accountability for people. **Draft**: a revisable first output from AI that must flag "to verify" items. **Review**: human gatekeeping on key facts, goal alignment and risk tier. **Final version**: the deliverable a person completes and signs off on. **Template**: a reusable prompt with replaceable fields distilled from what worked. **Checklist**: a gatekeeping list ticked off before release. **Review / gatekeeping**: the act of confirming quality and accountability before delivery.
:::

:::exam[🏆 Chapter 7 exam]
**1. What is the core principle of a human–AI division of labor map?**
- [x] Give repeatable work to AI, keep goals, trade-offs and accountability for people
- [ ] Hand everything to AI and have the person just press send
- [ ] Do everything yourself and use AI only to polish sentences

> Analysis: Division of labor assigns leadership by the nature of the task, not all-or-nothing; the closer to delivery, the heavier the human share.

**2. What is the key basis for deciding whether a step needs human review?**
- [x] Who is ultimately responsible for the deliverable if it goes wrong
- [ ] Whether the conversation has passed ten turns
- [ ] Whether AI is willing to do the step

> Analysis: Accountability determines where checkpoints sit; any stage you must stand behind cannot be released by AI alone.

**3. Who leads "final sign-off and delivery" in the division-of-labor map?**
- [x] The human; AI cannot sign or take responsibility on your behalf
- [ ] AI, because it generated most of the content
- [ ] AI and the human take turns deciding

> Analysis: Responsibility and authority cannot be delegated; final confirmation and sign-off must be done by a person.

**4. What is the correct order of the three-stage workflow?**
- [x] Draft → Review → Final version
- [ ] Final version → Draft → Review
- [ ] Review → Final version → Draft

> Analysis: AI produces a revisable draft, the person reviews and gates it, then the person finalizes and delivers—the order cannot be reversed.

**5. What is most worth asking AI to add during the draft stage?**
- [x] A "to verify" list and the sources it used
- [ ] A line promising "completely correct"
- [ ] Omitting every citation for brevity

> Analysis: Surfacing uncertainty lets review act on it; a promise of correctness is only tone, not verification.

**6. What is the main work of the review stage?**
- [x] Checking key facts, aligning with goals and audience, and setting verification intensity by risk tier
- [ ] Rewriting every sentence in your own voice
- [ ] Having AI generate another version to replace it

> Analysis: Review is gatekeeping focused on high-risk and key facts, not line-by-line rewriting or regenerating.

**7. Which statement about the division between templates and checklists is correct?**
- [x] The template governs "how to produce"; the checklist governs "whether it can be released"
- [ ] The template governs "whether it can be released"; the checklist governs "how to produce"
- [ ] Both replace human judgment

> Analysis: Templates distill effective prompts; checklists list what must be confirmed before release. They complement each other but neither replaces the person.

**8. Which is a good practice when designing a prompt template?**
- [x] Mark replaceable fields with 【】 and build in a "flag uncertainty as 'to verify'" safety line
- [ ] Hard-code every field so no task can adjust them
- [ ] Remove the context field so every run is equally short

> Analysis: Templates need flexibility and a safety line to balance repeatability with accuracy for each specific task.

**9. What is the most appropriate instruction when enlisting AI as a reviewer?**
- [x] Attach the draft and review criteria, ask for "comment only, do not rewrite," then verify each point yourself
- [ ] Ask it to find faults and turn the result straight into the final version
- [ ] Simply ask "What do you think?"

> Analysis: Separating comment from rewrite protects your original meaning; AI's criticism is still a draft and must be verified before adoption.

**10. Which prompt best enlists AI as an opposing voice to find blind spots?**
- [x] "Give the three strongest reasons against this plan, with your reasoning"
- [ ] "Praise this plan and make it more persuasive"
- [ ] "Cut this plan in half"

> Analysis: Asking specifically for opposing reasons and evidence draws out testable challenges that help you escape a single viewpoint; praise or shortening cannot do this.
:::
