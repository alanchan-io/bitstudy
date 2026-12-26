---
title: 'Asking II: Follow-ups, Decomposition and Iteration'
order: 3
level: 2
minutes: 20
summary: 'Learn to treat the AI’s first version as a draft, turn dissatisfaction into concrete instructions, ask the AI to ask questions and state its assumptions first, and break large tasks into steps you can confirm one at a time so every round brings you closer to what you want.'
---

:::note[📌 Chapter Overview]
Chapter 2 covered how to phrase your first request clearly. This chapter covers what to do after that first reply. Rarely does anyone get a satisfactory result on the first try, so the practical approach is to treat the first version as a draft, translate dissatisfaction into specific instructions, ask the AI to ask questions or spell out its assumptions when needed, and break large tasks into an outline followed by section-by-section work. You do not have to get it perfect in one shot; you only need to move forward one step with each round.
:::

## 3-1 Treat the first version as a draft

Even after you state your request clearly, the AI will usually give you an answer that is “roughly right, but not quite.” That is not a failure; it is the starting point of collaboration. Chapter 2 compared a prompt to a work brief. This chapter adds one more mindset: **what the AI hands back is a draft, not a final version.** Like a fast intern, it places a first version on your desk and waits for you, the editor, to mark what needs changing.

Conversational tools have one important advantage: within the same conversation, the AI remembers what was said earlier. You do not have to retype the role, background, and format every time; you can simply say “shorten the second paragraph” or “make the tone a little more formal,” and it knows you mean the draft you were just discussing. This turns the conversation into a worktable you can revise repeatedly, rather than a blank page you must start from scratch each time.

Still, “remembers earlier messages” does not mean “remembers everything clearly.” The longer the conversation and the more the topic jumps around, the more easily earlier constraints get diluted, or two different tasks get blended together. So follow two habits when following up: first, **keep editing within the same task** instead of opening a new chat and re-entering the background every time; second, **ask it occasionally to restate the shared understanding**, for example “summarise the goals and constraints we have agreed on in three sentences,” to check that you are still on the same page. Open a new conversation only when the topic truly changes, and carry the key conclusions over (context and memory management are covered in detail in Chapter 8).

Moving from a first version to a usable one usually goes through three levels of follow-up: point out what is wrong, state the standard you want instead, and, if needed, give a concrete example. The table below maps common situations to useful responses:

| What is wrong with the first version | Direction of the follow-up | What you can say |
| --- | --- | --- |
| Broadly right, but too vague | Add detail and ask for examples | “Expand point two with two concrete examples.” |
| The tone is not what I wanted | Specify the audience and voice | “This is for a client; make it polite but direct and businesslike.” |
| Key information is missing | Name the gap and ask it to fill it | “Add the time, place and registration method at the start; leave the other paragraphs untouched.” |
| Too long | Give a visible length limit | “Cut it to under 120 words and keep only three key points.” |
| Muddy structure, conclusion buried | Specify the order | “Put the conclusion in the first paragraph and move the background to the end.” |
| Unclear why it wrote what it did | Ask it to reveal its assumptions | “List the assumptions behind this answer, then rewrite it.” |

Notice what the last column has in common: every sentence **points to a specific place and gives a specific standard.** By contrast, “make it a bit better” or “wrong, rewrite it” offers almost no information, so the AI can only guess again and hope for the best. Once you treat the first version as a draft, your role shifts from “person waiting for an answer” to “editor giving revision notes”—and an editor’s most important skill is saying exactly what to change and what to change it into.

:::tip[💡 Tip]
When following up in the same conversation, first affirm what is already working, then name what needs to change, for example: “The opening tone is good, keep it; just shorten the third paragraph to two sentences.” This makes it less likely that the AI will accidentally rewrite parts you were happy with.
:::

:::warning[⚠️ Common Mistakes]
Avoid two extremes: pasting the first version straight into a deliverable without your own review, and repeatedly replying “no, change it again” without ever saying what is wrong. The first hands over your gatekeeping responsibility to the machine; the second leaves the conversation spinning in place. Remember: a draft is meant to be revised, not sent out.
:::

:::example[📝 Example 1: From first version to a concrete follow-up]
**Task**: An asks the AI for a project status update to send to a client. The first version uses stiff official phrasing such as “We hereby notify you” and never mentions next week’s delivery dates. Show two rounds of follow-ups An could use.

**Steps**:

1. Identify the two specific problems: the tone is too formal, and next week’s schedule is missing.
2. Round one changes only the tone, and says what to keep: “The order of information in the opening is fine, keep it; just make the tone as warm as a letter to a regular client, and drop official phrasing like ‘We hereby notify you.’”
3. Round two adds only the content, without changing the tone: “The tone is right now, keep it. Add two dates in the second-to-last paragraph—draft due next Wednesday, final version due next Friday—and do not change any other wording.”

**Solution**: Each round handles one thing and uses “keep this” to protect what already works. First versions rarely arrive perfect, but when every round names a clear place and a clear standard, three or four rounds are usually enough to polish a draft into a usable final version. That is what “treat the first version as a draft” looks like in practice.
:::

:::example[📝 Example 2: Keep editing, or start a new chat?]
**Task**: Mei has been revising an event promotion blurb with the AI in the same conversation. After six rounds, the AI starts confusing the “event date” with the “registration deadline.” What should she do?

**Steps**:

1. Judge the situation: it is still the same task; the conversation has simply grown long and the context is getting diluted, so there is no need to re-enter all the background.
2. Ask the AI to restate the shared facts: “Do not rewrite anything yet. List the event date, the registration deadline and the target audience as you currently understand them, in three lines, so I can check.”
3. Correct what is wrong: “The first two are right; the event date should be June 15, not June 1. Use these three corrected lines as the baseline and check whether the last version got any dates wrong.”
4. Start a new conversation only if the next task is completely different (say, switching from copy to a budget), taking those three lines along as a handover summary.

**Solution**: When context blurs, it is better to have the AI “restate and confirm” the key facts and continue from that shared baseline than to start over and retype everything. A new chat is needed only when the task itself genuinely changes, accompanied by a short handover.
:::

:::quiz[🧠 Quiz 3-1]
**1. What does “treat the AI’s first version as a draft” mean most accurately?**
- [x] See it as a starting point and refine it through concrete follow-ups until it is usable
- [ ] Throw it away entirely and ask again from scratch because it is incomplete
- [ ] Assume it is accurate enough and deliver it as is

> Explanation: A first version is rarely final, but continuing in the same conversation preserves context and saves effort compared with starting over, while also building shared understanding.

**2. What is the main advantage of following up within the same conversation?**
- [x] The AI remembers earlier messages, so you need not repeat the role, background and format each time
- [ ] The AI automatically becomes smarter and stops making mistakes
- [ ] The longer the conversation, the more accurate the answer is guaranteed to be

> Explanation: Memory of context lets you give incremental instructions; however, long conversations can still lose focus, so you should occasionally ask it to restate and confirm rather than assuming longer always means better.

**3. After several rounds, the AI starts mixing up two dates. What is the best next step?**
- [x] Ask it to list the facts confirmed so far, correct them, and then continue
- [ ] Ignore it and fix everything yourself just before delivery
- [ ] Scold it with “How could you get that wrong again?” and demand a rewrite

> Explanation: Having the AI restate and confirm key facts quickly puts the conversation back on the same page; scolding or ignoring the problem does not repair confused context.
:::

## 3-2 Turn dissatisfaction into instructions

Successful follow-ups depend on one skill: translating “something feels off” into “change this specific thing.” “Not right, rewrite it” is a feeling, not an instruction; on receiving it the AI can only try another random variation and hope. Conversely, once you map the dissatisfaction onto a dimension you can actually adjust—**length, tone, order, style, structure, or audience**—it knows what to do.

A useful self-question is: “Exactly what do I dislike about it?” Push the answer one level deeper and it usually lands on a concrete condition. “Too stiff” may mean the tone is too formal, so say “use a warm voice for general readers”; “too scattered” may mean the conclusion is missing up front, so say “start with a three-sentence summary, then list the details”; “it does not sound like us” may mean an example is missing, so paste an old piece of copy and say “match this tone.” Use the table below as a quick translation guide:

| How it feels | Underlying dimension | Turn it into an executable instruction |
| --- | --- | --- |
| Too long, wordy | Length | “Cut it to under 100 words and keep only three key points.” |
| Too stiff, too official | Tone | “Use a warm tone for general readers; drop official phrasing.” |
| Cannot find the main point | Order | “Move the conclusion to the very start and put the background last.” |
| Disorganised | Structure | “Use three blocks—current state, problem, recommendation—no more than two sentences each.” |
| Not my kind of voice | Style | “Rewrite it in the same style as this sample: …” |
| Too technical to follow | Audience level | “Assume the reader is a new hire and replace jargon with plain language.” |
| It changed everything | Scope of revision | “Change only the second paragraph; leave every other word untouched.” |

Once you have translated the feeling into an instruction, remember a second principle: **change only one thing at a time.** This is not bureaucracy; it is so you can tell what caused the improvement. Change only the length, and you immediately see whether “under 100 words” worked. Hand over five demands at once, and the AI often drops some while you cannot tell which instruction helped and which made it worse. The order of edits matters too: usually settle structure and order first, then adjust tone, and finally fine-tune length and wording, because trimming only makes sense once the big decisions are set.

There is also a useful, often-overlooked move: **fence the scope of the edit.** Adding “keep the first two paragraphs” or “only change the wording of point three” draws a safety line for the AI, stopping it from rewriting the whole piece to fix one spot and forcing you to spend extra effort rescuing the parts you already liked.

:::tip[💡 Tip]
The most reliable phrasing for revision is “keep A, change only B”: “Keep the title and conclusion; turn just the middle three paragraphs into a bulleted list.” It states both the target and the boundary, making the edit far more precise.
:::

:::warning[⚠️ Common Mistakes]
The most common error is substituting adjectives for conditions: “make it more natural,” “make it more professional,” “make it tighter.” Everyone defines “natural” differently, so the AI can only guess. Replace adjectives with visible conditions—word count, number of paragraphs, audience, sample text—and you have an instruction rather than a wish.
:::

:::example[📝 Example 1: Rewriting “not right, rewrite it”]
**Task**: Hua asks the AI for an after-sales service message and replies only “Not right, rewrite it.” Rewrite that into a concrete instruction addressing three complaints: (1) too long, (2) tone too cold, (3) no contact channel given.

**Steps**:

1. Map “too long” to length: set a clear ceiling, such as “under 120 words.”
2. Map “too cold” to tone and audience: specify “for a customer who just received a faulty item; warm, and start with an apology.”
3. Map “no contact channel” to a content gap: require a support email and service hours.
4. Add “keep the order of the three original steps” so the whole message is not rewritten.

**Solution**: “Keep the opening apology and the order of the three steps. Rewrite the rest in a warm but clear voice for a customer who has just received a faulty item; cut the whole message to under 120 words; and add the support email and service hours (Monday to Friday, 9:00–18:00) at the end.” This sentence sets out length, tone, missing content and scope all at once, leaving the AI nothing to guess.
:::

:::example[📝 Example 2: Three rounds, one change at a time]
**Task**: An has an AI-generated event notice with three problems: “the conclusion is at the end,” “the tone is too official,” and “it is over the word limit.” Show how to fix it in three rounds, one change per round.

**Steps**:

1. Round one, order: “Move the event time and registration method to the first paragraph; keep the order of the other paragraphs; do not change the wording yet.”
2. Round two, tone: “The order is good, keep it. Replace phrases like ‘It is hereby scheduled’ and ‘Your enthusiastic participation is requested’ with everyday language; leave everything else alone.”
3. Round three, length: “Keep the tone and order. Finally, cut the whole piece to under 150 words by deleting only repetitive adjectives, without removing the time, place or registration method.”

**Solution**: The three rounds handle order, tone and length separately, and each round first confirms and preserves the previous round’s gains. Not only is the quality steadier, but if a round goes wrong you can pinpoint which instruction caused it and roll back just that one step.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which sentence best turns “too long” into an executable instruction?**
- [x] Cut it to under 100 words and keep only three key points
- [ ] Make it a bit shorter
- [ ] Please don’t make it too long

> Explanation: An executable instruction has a visible standard; “a bit shorter” gives no number or basis for choosing what to cut, so the AI can only guess how far to trim.

**2. What is the main reason to “change only one thing at a time” when following up?**
- [x] It makes the effect easy to attribute and avoids the AI juggling too many demands at once
- [ ] Because the AI can only read one line per turn
- [ ] Because a conversation allows only one action per turn

> Explanation: Changing one item at a time lets you tell which instruction worked and roll back cleanly; stacking demands often means fixing A breaks B.

**3. What key information does “Keep the title and conclusion; change only the third paragraph” add?**
- [x] It fences the scope of the edit so the parts you already like are not rewritten
- [ ] It asks the AI to expand the title
- [ ] It lets the AI decide whether to change anything

> Explanation: Naming what to keep and what to change draws a boundary around the edit, greatly reducing the back-and-forth needed to repair unintended changes.
:::

## 3-3 Ask the AI to question you and state assumptions first

Sometimes the first version falls short not because the AI lacks ability, but because **it is missing information yet does not stop to ask—it quietly fills in assumptions instead.** You say “help me plan an event,” and it invents a budget, headcount, venue and style, producing a plan that looks complete but clashes with your reality at every turn. Rather than correcting it round after round, ask it up front to surface the gaps or lay its assumptions on the table.

The first technique is the **question-first prompt**: ask the AI to hold off on writing and instead ask you a few questions. It works best when “I roughly know what I want, but have not thought through the details.” You can say, “Before you start writing, ask me five things you need to know, one question at a time,” or ask it to “list five key questions and split them into must-know and nice-to-know.” One question at a time keeps you from being overwhelmed and helps you clarify what you actually want as you answer.

The second technique is **asking it to list its assumptions**, sometimes called a metaprompt: instead of requesting an answer directly, you first request an account of how it plans to interpret the task. For example, “List three assumptions you are making about this task and wait for me to confirm before starting,” or “Restate my request in two sentences, then tell me how you would approach it.” This turns invisible premises into visible items you can simply cross out, saving several rounds of revision. It also plants the seeds for later verification: once the AI admits “I assumed this,” you know exactly which piece needs extra data or a fact-check (verification methods appear in Chapters 4 and 5).

A third technique handles larger uncertainty: ask the AI to **give an outline or options before a final version**. For example, “Give me three possible angles, each in one sentence, and I will pick one for you to expand.” This pushes the risk of heading in the wrong direction back to before you have invested any effort.

| Technique | When to use it | Sample prompt | Main benefit |
| --- | --- | --- | --- |
| Question-first | You have not thought through the details | “Don’t write yet; ask me five things you need to know, one at a time.” | Fills in background, reduces off-target drafts |
| List assumptions | You worry it will fill gaps on its own | “List your three assumptions and wait for me to confirm before starting.” | Makes hidden premises visible and easy to correct |
| Restate the request | You fear a gap in understanding | “Restate my request in two sentences before answering.” | Catches misunderstandings early |
| Offer options | The direction is not yet set | “Give me three angles, and I’ll pick one for you to expand.” | Keeps the cost of a wrong direction low |

All three share one mindset: **postpone “produce the answer” by one step and spend one round aligning first.** In most tasks, that single round saves three to five rounds of rework later.

:::tip[💡 Tip]
If you dread a long list of questions, add: “Split the questions into ‘must know’ and ‘nice to know’; I’ll answer the first group and you can start drafting right away.” That keeps control of the pace without waiting for every last detail before work begins.
:::

:::warning[⚠️ Common Mistakes]
Two misuses to avoid: asking the AI to question you, then letting it skip your answers and start writing anyway—which wastes the whole exercise; and treating its questions as proof that it understands your situation better than you do, then accepting them uncritically. However professional its questions sound, the AI does not know your budget, staffing or bottom line; only you can supply those answers.
:::

:::example[📝 Example 1: Ask the AI to ask five questions]
**Task**: Mei wants to organise a company book club but has only a vague idea—“get colleagues to read more”—and does not want to work out every detail herself first. Design a short exchange in which the AI asks questions before doing anything.

**Steps**:

1. State the task and hit pause: “I want to plan an internal company book club.”
2. Specify the questioning and pace: “Don’t write the plan yet. Ask me five things you need to know, one question at a time.”
3. Answer each question in turn, such as headcount, number of sessions, duration, budget and preferred genres.
4. Once all five are answered, say: “All the information is above. Based on these five points, write a brief plan for three sessions.”

**Solution**: The opening prompt can be: “I want to plan an internal company book club, but I haven’t worked out the details. Don’t write yet—ask me five things you need to know, one question at a time, and start only after I answer.” Asking before writing keeps the draft grounded in reality and prevents the AI from assuming a hundred-person conference.
:::

:::example[📝 Example 2: List assumptions to expose what is unclear]
**Task**: An asks the AI, “Analyse this survey and give me improvement suggestions,” without saying who filled it out or how many responses there were. Show how to have the AI surface its assumptions so the analysis does not go astray.

**Steps**:

1. Paste the survey data with a pause instruction: “Here are the survey results; do not draw conclusions yet.”
2. Ask for the assumptions: “List the three assumptions you are making in order to write improvement suggestions, such as who answered, the sample size, or the response scale.”
3. Correct them one by one: “The first is right; the second is wrong—we received only 28 responses, so they cannot be treated as statistically representative; please clarify the third.”
4. Only then say: “Give suggestions based solely on the corrected assumptions, and flag anywhere the data is insufficient to support a claim.”

**Solution**: The key line is “First list the assumptions you are making to give suggestions, and wait for me to confirm before analysing.” That step exposes hidden premises such as “it assumed respondents are all users” or “it assumed the sample is large enough,” giving An a chance to hit the brakes in time and leaving clear markers for later verification.
:::

:::quiz[🧠 Quiz 3-3]
**1. What is the main purpose of “Don’t write yet; ask me five things you need to know”?**
- [x] To fill in missing background so the later draft fits the real need
- [ ] To show that the AI understands the task better than the user
- [ ] To slow the conversation down so the user can change their mind

> Explanation: Rather than letting the AI guess and then correcting it for five rounds, spending one round clarifying the key background saves time overall.

**2. What is the benefit of asking the AI to “list its assumptions before answering”?**
- [x] It makes hidden premises visible so they can be corrected early and checked later
- [ ] It guarantees the assumptions are correct
- [ ] It removes the need for verification altogether

> Explanation: Listing assumptions does not make them true; it lays them out for inspection so errors surface early and you know which points need data or fact-checking.

**3. When is “Give me three angles and I’ll pick one for you to expand” most useful?**
- [x] When the direction is still undecided and you fear writing in the wrong direction
- [ ] When the specification is already complete and only needs to be typed up
- [ ] When you only need the meaning of a single word

> Explanation: Offering options keeps the cost of a wrong direction minimal; when the specs are clear or the question is tiny, writing directly is more efficient.
:::

## 3-4 Break down large tasks

The first three sections dealt with improving one fairly clear task through iteration. But for a big job—“write an annual report,” “design an onboarding programme”—even the clearest opening request tends to produce something that touches everything yet goes shallow on each. The reason is simple: the scope is too large, so the AI can only offer an average-level overview, and you can hardly point at a long document and say exactly what to fix. What you need here is not a longer prompt, but **decomposition**.

The core workflow has four steps: **set the spec, request an outline, produce section by section, then stitch together and check.** In step one, state the deliverable’s goal, audience, length and risk level, setting a shared ruler for the whole job. In step two, ask for the outline only, no body text, and settle the section order and emphasis there—changing a heading at the outline stage is far cheaper than moving finished prose around. In step three, write one section at a time against the outline, reviewing and correcting each as soon as it arrives so errors do not pile up. In step four, join the sections and ask the AI to check terminology, repetition and contradictions before you do the final review.

| Step | What you do | What the AI does | Checkpoint |
| --- | --- | --- | --- |
| ① Set the spec | State goal, audience, length and risk | Restate its understanding and confirm nothing was missed | Both sides agree on what “done” means |
| ② Request an outline | Review sections and order; add or cut | Give only headings and a one-line summary per section | Outline approved before any body text is written |
| ③ Produce section by section | Give revision notes as soon as each section arrives | Write one section at a time per the outline | Each section passes before moving to the next |
| ④ Stitch and unify | Perform final review and judgement calls | Check consistency, repetition and transitions | Tone, terminology and numbers agree throughout |

Stitching is the step most often skipped and the one most likely to cause trouble. Written in isolation, one section may call people “customers” while the next calls them “users,” or the same figure may differ across two sections. So when merging, explicitly ask it to “compare all sections and list inconsistencies in terminology, numbers and conclusions,” rather than pasting the pieces together and turning them in.

Decomposition has a further benefit: it turns one huge decision into several small, reversible ones. You can rewrite just section three without redoing the whole document, or test-write the section you are least sure about before committing to the rest. Big tasks feel daunting precisely because we treat them as a single block; split into four conversational steps, each step is just the “state clearly, read the draft, give instructions” you already know how to do.

:::tip[💡 Tip]
After confirming each section, ask the AI to note in one sentence “the key decision locked in for this section,” such as “this section fixes the pilot period at three months.” Keep those sentences and paste them all when stitching, to sharply reduce inconsistencies across sections.
:::

:::warning[⚠️ Common Mistakes]
The most common is skipping the outline and writing section by section straight away, only to discover halfway that the order is wrong—reordering then amounts to rewriting everything. The other is stitching the sections together with no consistency check; discrepancies in terminology and numbers left behind are often uglier, and more damaging to credibility, than small flaws within a single section.
:::

:::example[📝 Example 1: Breaking a report into four conversational steps]
**Task**: An must deliver a “Quarterly Customer Satisfaction Report” for management, covering data, analysis of causes and recommended actions. Show how to break it into four conversational steps instead of handing it over all at once.

**Steps**:

1. Step one, set the spec: “This is a quarterly customer satisfaction report for management; readers have no time for long text; about 1,200 words, with three parts—data, causes and recommendations; use only the figures from the file I provide, and mark anything uncertain as ‘to verify.’”
2. Step two, request an outline: “Give only the outline first: headings plus a one-line summary per section. Don’t write the body until I confirm.”
3. Step three, section by section: after approving the outline, say “Write only section one, ‘Quarterly Satisfaction Overview,’ about 300 words; leave the rest for now.” Review and fix it, then move to the next section.
4. Step four, stitch and unify: “All four sections are here. Check whether the numbers, terms and recommendations agree across sections, list anything I need to confirm, and then give me a unified version.”

**Solution**: Each of the four steps handles a single concern and has its own checkpoint. If management suddenly asks to soften the tone of the recommendations, only step four or one section needs redoing, not the whole report—that is the control and flexibility decomposition buys you.
:::

:::example[📝 Example 2: Decomposing slides and fixing inconsistencies]
**Task**: Mei is making a 15-slide onboarding deck with four parts: “Company Overview, Tool Basics, Common Questions, Assessment.” After writing it section by section from an outline, she notices the first half says “newcomers” while the second says “trainees,” and tool names are inconsistent. Show how to fix this.

**Steps**:

1. Establish terminology first: lay down two rules—“use ‘newcomers’ throughout; use the company’s official internal names for tools.”
2. Paste all sections back into the chat and give a consistency instruction: “Using these two rules, check slide by slide and list the slide numbers and original wording that need changes; give me the list only, do not rewrite yet.”
3. Once the list checks out: “Apply the fixes from the list and change nothing else.”
4. Finally request one overall check: “Confirm whether the four parts contain repeated content or contradictory assessment rules, and sum up the revisions in one sentence.”

**Solution**: Section-by-section writing naturally drifts, so the key when stitching is to separate “set the rules, list first, edit the text, final check.” Asking for the list first lets you see exactly what will change and stops the AI from rewriting the entire deck in the name of “consistency.”
:::

:::quiz[🧠 Quiz 3-4]
**1. Why ask for an outline and hold off on body text when decomposing a large task?**
- [x] Adjusting order and emphasis at the outline stage is far cheaper than rearranging finished prose
- [ ] Because the AI cannot write body text
- [ ] Because outlines are shorter and therefore easier to approve

> Explanation: The outline is the skeleton of the deliverable; confirming the skeleton before adding flesh avoids redoing everything when a structural flaw appears too late.

**2. What is the correct order of the four steps?**
- [x] Set the spec → request an outline → produce section by section → stitch and unify
- [ ] Produce section by section → set the spec → stitch and unify → request an outline
- [ ] Stitch and unify → request an outline → set the spec → produce section by section

> Explanation: First set a shared standard, then fix the skeleton, then complete and confirm each section, and finally merge and check consistency.

**3. What most needs checking when stitching separately written sections?**
- [x] Whether terminology, numbers and conclusions agree across sections, and whether anything is repeated
- [ ] Whether every section is exactly the same length
- [ ] Whether each section uses a different tone to avoid monotony

> Explanation: Section-by-section writing invites each part to go its own way, causing terms, figures or claims to clash; explicitly check consistency when merging rather than comparing word counts.
:::

:::try[🧪 Try it]
Pick a real task you had planned to hand over all at once (a half-year work review, a set of meeting notes, a small event plan). Start with a clear first prompt using Chapter 2’s four parts. Once you have the first version, deliberately use this chapter’s method for two follow-ups: change only one specific issue in the first round, fencing the scope with “keep A, change only B”; change a different issue in the second. Place the three outputs side by side and note which instruction made the clearest difference.
:::

:::challenge[🔥 Challenge]
Choose a big task you have always found “too complex to know where to start,” and run the full four-step workflow from 3-4: write the spec and have the AI restate it, request an outline and revise it once, produce only the section you are least confident about and follow up until satisfied, then hand the outline and that section to the AI and ask it to list the consistency rules for the remaining sections. Afterwards, write three lines of reflection: which step saved the most time, which step were you most tempted to skip, and where would you spend one extra minute next time?
:::

:::key[🔑 Key Terms]
**Draft**: the AI’s first version, meant for revision rather than delivery. **Follow-up**: a concrete revision instruction about what is unsatisfactory. **Metaprompt**: a prompt that does not ask for the answer directly but asks the AI to explain how it interprets the task, state assumptions or ask questions first. **Question-first prompt**: asking the AI to pose the necessary questions before producing anything. **Assumption**: a premise the AI supplies when information is lacking, best made explicit and confirmed. **Decomposition**: splitting a large task into four steps—set the spec, request an outline, produce section by section, stitch and unify. **Consistency check**: verifying at merge time that terminology, numbers and conclusions agree throughout.
:::

:::exam[🏆 Chapter 3 Exam]
**1. What is the recommended attitude toward the AI’s first version?**
- [x] Treat it as a draft and refine it through concrete follow-ups until usable
- [ ] Treat it as final and adopt it directly to save time
- [ ] Treat it as a failure and immediately open a new chat to ask again

> Explanation: First versions are rarely perfect, but continuing in the same conversation preserves context and saves effort, while also building shared understanding.

**2. What is the main advantage of following up in the same conversation?**
- [x] The AI remembers earlier messages, so you need not repeat the background, role and format
- [ ] The AI automatically fixes every factual error
- [ ] Accuracy necessarily rises with the number of turns

> Explanation: Context memory supports incremental instructions, but long conversations can lose focus and need occasional restatement—more turns do not guarantee more accuracy.

**3. When a long conversation leads the AI to mix up two dates, what is the better move?**
- [x] Have it list the currently confirmed facts, correct them, then continue
- [ ] Deliver as is and fix it yourself later
- [ ] Scold it and demand a rewrite

> Explanation: Restating and confirming key facts quickly realigns the conversation; scolding or ignoring the issue does not fix confused context.

**4. Why does “Not right, rewrite it” work so poorly?**
- [x] It names neither what is wrong nor the desired standard, so the AI can only guess again
- [ ] It has too few characters for the AI to read
- [ ] It disables the follow-up feature

> Explanation: A follow-up is valuable because it supplies new information; turning the feeling into concrete conditions—length, tone, order, scope—tells the AI what to change.

**5. When dissatisfied with a “too stiff tone,” which rewrite is most to the point?**
- [x] Use a warm tone for general readers and avoid official phrasing
- [ ] Please make it a bit better
- [ ] Please turn everything into short sentences

> Explanation: “Stiff” maps to tone and audience, so naming the reader and forbidden phrasing targets the cause; short sentences address length and rhythm, not necessarily tone.

**6. What is the main benefit of “change only one thing at a time” when following up?**
- [x] Effects are easy to attribute and roll back, and the AI does not have to juggle too many demands
- [ ] It makes the AI’s replies longer
- [ ] It removes the need for your own review

> Explanation: One item at a time lets you see which instruction worked; stacking several often means fixing one thing breaks another, with no clear cause.

**7. What does “Keep the title; change only the third paragraph” accomplish?**
- [x] It fences the scope of the edit so satisfactory parts are not changed too
- [ ] It asks the AI to expand the title
- [ ] It leaves the choice of whether to edit up to the AI

> Explanation: Stating what to keep and what to change draws a clear boundary, making edits precise and cutting down on backtracking.

**8. When you fear the AI will quietly fill in missing background, which prompt fits best?**
- [x] First list three assumptions you are making about this task, and wait for me to confirm before starting
- [ ] Feel free to improvise; no need to ask me
- [ ] Just give me the answer you think is best

> Explanation: Listing assumptions lays hidden premises out for inspection, so errors can be corrected early and flagged for later verification.

**9. When is “Ask me five questions, one at a time” most appropriate?**
- [x] When you broadly know the goal but have not thought through the details
- [ ] When you only need to look up one date
- [ ] When the specification is already complete and only needs typing up

> Explanation: Question-first prompts fill in missing background; when the specs are already clear or the question is tiny, asking directly is more efficient.

**10. What is the correct four-step order for decomposing a large task, and what most needs checking when merging?**
- [x] Set the spec → request an outline → produce section by section → stitch and unify; check that terminology, numbers and conclusions agree
- [ ] Produce section by section → stitch → set the spec → request an outline; just make sure sections are long enough
- [ ] Set the spec → write the whole text → split into sections → check word counts

> Explanation: Set a shared standard, fix the skeleton, confirm each section, then merge and check consistency; separately written sections tend to drift, so agreement matters far more than word count.
:::
