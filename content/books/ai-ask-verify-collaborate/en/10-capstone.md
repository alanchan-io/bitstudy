---
title: 'Capstone: From Asking to Verification to Delivery'
order: 10
level: 2
minutes: 22
summary: 'Bring the three pillars of asking, verifying, and collaborating together in one real task: define the goal, audience, deliverable, and risk tier; start with the four-part prompt and iterate through two rounds of follow-ups; work through a fact-checking checklist; then complete a final human review, save reusable templates and checklists, and write your own AI collaboration charter to close the book.'
---

:::note[📌 Chapter Overview]
The first nine chapters taught asking, verifying, and collaborating separately. This chapter puts all three into a single real piece of work and walks the whole route from first idea to finished deliverable. You will see how defining the task up front keeps later prompts on track, how a draft tells you what needs checking, and how AI becomes a genuinely reliable partner once you hold the final gate and turn what worked into reusable templates. By the end, you will take away a repeatable working method rather than a handful of isolated tricks.
:::

## 10-1 Choose a Real Task

Most people learn to write prompts and then stall at the very first step: **what exactly should I use AI for?** If you open a chat with only a vague sense that "AI could probably help with something," ten rounds later you often still have nothing usable. The problem is rarely the wording of the prompt; it is that the task itself was never defined.

The real starting point sits outside the chat box. Before you type anything, spend a few minutes filling in a **task brief** with four items: the goal (what this work must achieve), the audience (who will read the result), the deliverable (what form the final output takes), and the risk tier (how serious an error would be). These four lines look plain, yet they become the basis for every prompt, every check, and every division of labor that follows.

| Brief field | Question it answers | Running example: A community library family reading session |
| --- | --- | --- |
| Goal | What must this work achieve? | Let local parents know about and register for the weekend family reading session |
| Audience | Who will read the output? | Parents of children aged 5–10, plus the volunteers helping run the event |
| Deliverable | What will be handed in? | A public recruitment flyer plus a volunteer execution checklist |
| Risk tier | How costly would an error be? | Medium risk: dates, venue, book details, and registration data |

Once the brief is filled in, sketch a **three-pillar map** for the task: **asking** produces the first draft of the flyer and checklist; **verifying** checks the time, place, book titles and authors, registration method, and safety notes; **collaborating** decides what goes to AI, what you decide yourself, and how to manage context across rounds. The three pillars are not a linear sequence where you finish one before starting the next; they form a loop you move back and forth through. A check that turns up missing information sends you back to ask again; a revised draft means the verification list needs updating too.

The risk tier in particular sets the intensity of everything downstream. A "warm, friendly tone" in the flyer is low risk and can pass on taste alone. "Event date and venue" is medium risk and needs at least one comparison with the library notice. "Which personal details the registration form collects" and "child safety instructions" demand a higher standard: confirm with the organizer and the relevant rules rather than trusting a single AI sentence. Fixing the tier up front is what tells you in Section 10-3 how far to go.

:::tip[💡 Quick Tip]
Before starting, write one "one-sentence deliverable": "I will hand ＿＿ (audience) a ＿＿ (format) to ＿＿ (purpose)." Treat it as an anchor; whenever the conversation drifts, glance back at it to decide whether to steer back or wrap up.
:::

:::warning[⚠️ Common Mistake]
Avoid both extremes. One is opening with "help me organize an event" without defining the audience or deliverable, leaving AI to guess your readers and format. The other is choosing a high-stakes topic such as medicine, law, or investing for your first integrated exercise, with no source material to check against. For your first run-through, pick a low-to-medium-risk task with a visible deliverable and sources you can actually find.
:::

:::example[📝 Example 1: Turning a vague idea into a task brief]
**Question**: An, a community library volunteer, is thinking, "I would like to hold a family reading event — could AI help?" Turn this thought into a usable four-field task brief.

**Steps**:

1. Ask about the goal: why hold the event? An confirms it is "to let local parents know about and register for the January 16 weekend family reading session."
2. Ask about the audience: who reads the flyer? Parents of children aged 5–10, plus a separate checklist for the volunteers setting up the room.
3. Ask about the deliverable: what gets handed in? A public recruitment flyer and a volunteer execution checklist — not just a paragraph in a chat window.
4. Ask about risk: what would be costly if wrong? Time, place, book details, registration method, and personal-information fields all need checking, so the tier is medium.

**Answer**: Goal "get parents to register for the January 16 family reading session," audience "parents and volunteers," deliverable "flyer plus volunteer checklist," risk "medium, with date, venue, book details, and registration information to verify." With these four lines in place, An can write a first prompt that names the audience and format instead of guessing back and forth with AI.
:::

:::example[📝 Example 2: Assigning risk tiers to the task]
**Question**: Building on Example 1, An's flyer will contain four kinds of content: "a friendly opening greeting," "the event date and time," "recommended book titles and authors," and "the fields on the registration form." Assign a tier to each and state how far to check.

**Steps**:

1. The greeting involves no factual claim, only style preference: low risk, pass on readability.
2. A wrong date or time makes parents waste a trip: medium risk, check at least once against the library notice.
3. Book titles and authors can be mismatched by AI: medium risk, check a publisher catalogue or library holdings.
4. The form involves children's and parents' personal information; over-collection or a leak is serious: high risk, confirm required fields with the organizer and follow the organization's policy.

**Answer**: Low, medium, medium, high in that order. Taste governs low risk; cross-checking against primary sources governs medium risk; high risk means stopping to ask a real person rather than letting AI fill in the blanks. This tiering becomes the skeleton of the verification checklist in Section 10-3.
:::

:::quiz[🧠 Quiz 10-1]
**1. What is the main purpose of writing a task brief before using AI?**
- [x] To pin down the goal, audience, deliverable, and risk tier so later prompts and checks have a basis
- [ ] To let AI decide what the task should be
- [ ] To make the prompt as long as possible

> Explanation: The more precisely a task is defined, the less the conversation drifts; the brief supplies the context for asking, the items for verifying, and the boundaries for collaboration.

**2. Which task is best suited to your first integrated exercise in this chapter?**
- [x] Writing a recruitment flyer for a community library family reading session, with dates and venue available in a public notice
- [ ] Asking AI whether a relative's medication dose should be adjusted
- [ ] Asking AI to predict next month's major stock index

> Explanation: The first has a clear deliverable and findable primary sources, with manageable risk. The other two are high stakes and require professional judgment, making them poor practice for an integrated workflow.

**3. In the flyer, what risk tier applies to "which fields the registration form collects"?**
- [x] High risk, because personal information is involved and the organizer must confirm which fields are necessary
- [ ] Low risk, since anything AI lists reasonably can be used directly
- [ ] No tier needed; let AI decide

> Explanation: When children's and parents' personal data is involved, over-collection or leakage is costly, so this is a high-risk item that calls for stopping to ask a real person.
:::

## 10-2 Walk Through Asking and Iteration

With the task brief in hand, now open the chat. Start the first prompt with the **four parts** from Chapter 2: role, task, context, and format. Translate the four fields from Section 10-1 directly into it so you do not leave out the audience or the deliverable:

> You are a copy editor experienced with community events. Please write a recruitment flyer for a "Weekend Family Reading Session." Context: it takes place on Saturday, January 16, from 10:00 to 11:30 in the second-floor reading area of the community library, for parents of children aged 5–10, with room for 15 families; I will supply and verify the registration method and safety notes later. Format: three sections — "Event Highlights," "Participation Details," and "How to Register" — in a warm but unpretentious tone, under 250 words; mark any detail I have not supplied as "to confirm" and do not fill it in yourself.

This paragraph does two important things. First, it states that "the registration method and safety notes will be supplied later," stopping AI from inventing a link or phone number. Second, it builds in the anti-hallucination rule from Chapter 2: mark anything unmentioned as "to confirm" and do not invent it. Then treat the first version as a **draft** and run two rounds of specific follow-ups, changing one thing at a time, as taught in Chapter 3:

| Conversation stage | Purpose | Sample instruction | What you get |
| --- | --- | --- | --- |
| Opening (four parts) | Produce a structured draft | The full prompt above | A three-section first draft with "to confirm" markers |
| Follow-up 1 | Fix tone and length | "The opening sounds like a government notice. Make it sound like a neighborhood volunteer greeting a neighbor, and cut it to under 200 words." | A tone closer to community readers, tighter length |
| Follow-up 2 | Fix format and order | "Turn 'Participation Details' into a three-column table — Item, Content, Notes — and put all 'to confirm' items in a separate list at the end." | A readable table plus a ready-made verification to-do list |

If two rounds still leave you feeling unsatisfied, resist the urge to keep tweaking blindly. Go back to Chapter 3's "reverse questioning": "Before revising, list the three assumptions you made about this flyer." You may find AI quietly assumed "free admission" or "parents must stay throughout," either of which should be confirmed by you, not decided by it.

Larger tasks need **decomposition**, echoing Sections 3-4 and 8-2. Rather than asking for the flyer, the volunteer checklist, and the registration reply template all at once, hand them over in sequence: finalize the flyer first, then ask for the volunteer checklist based on it, and finally write the reply template. When switching to a new conversation, carry a **handover summary** with you:

> We are organizing the January 16 Weekend Family Reading Session. The finalized flyer reads as follows: … (paste the final version). Three items are still to confirm: the registration link, the speaker's background, and the book authors. Based only on this final flyer, please draft a day-of execution checklist for the volunteers.

:::tip[💡 Quick Tip]
Putting "mark anything unmentioned as 'to confirm' and do not fill it in yourself" in your opening prompt acts as a brake on the draft. It makes the later verification work much lighter, because AI has already queued the doubtful spots for you.
:::

:::warning[⚠️ Common Mistake]
The most common error is bundling everything into one request: "write the flyer, plan the schedule, draft the script, and give me five headlines," which produces shallow, template-like work across the board. The opposite extreme is following up with only "make it smoother" or "it doesn't feel right," without naming length, tone, or order, leaving AI to guess repeatedly. Translate dissatisfaction into visible criteria and iteration will converge.
:::

:::example[📝 Example 1: An opening prompt plus two follow-ups]
**Question**: An wrote the opening prompt from the Section 10-1 brief. The first flyer is too stiff and too long, and AI invented a registration link. Show the two follow-ups An should write next.

**Steps**:

1. Round 1 handles tone and length, one change at a time: "Make the tone sound like a neighborhood volunteer talking to a neighbor, drop phrases like 'This is hereby announced,' and cut it to under 200 words."
2. Call out the hallucination and set a rule: "You included a registration link in the last version that we never supplied. Delete it, and label every item I did not provide as 'to confirm.'"
3. Round 2 adjusts format: "Organize the participation details into a three-column table and list all 'to confirm' items at the end."

**Answer**: The three sentences separately address "tone and length," "fabricated information," and "format," each with a clear target and standard. This combines Chapter 3's "turn dissatisfaction into instructions" with Chapter 2's "control the output." After two rounds the flyer has moved from "generic template" to "something An would write," with no fake details mixed in.
:::

:::example[📝 Example 2: Splitting a three-part task and writing a handover summary]
**Question**: An also needs a "volunteer execution checklist" and a "registration confirmation reply." How should these be split into sequential conversations, and what should the handover summary say when starting a new chat?

**Steps**:

1. Conversation 1: work on the recruitment flyer alone until it is finalized.
2. Conversation 2: paste the finalized flyer and ask AI to "use only this flyer" to produce a day-of volunteer checklist grouped into "venue setup, check-in, running the session, and wrap-up."
3. Conversation 3: open a new chat, paste the handover summary (finalized flyer + key decisions + to-confirm list), then ask for the registration confirmation reply template.

**Answer**: The handover summary should contain three things: the full finalized flyer, the key decisions (time, venue, capacity, audience), and the items still to confirm (registration link, speaker's background, book authors). The new conversation then does not have to re-guess the background, nor reintroduce errors already fixed in an earlier round. This is a hands-on application of Chapter 8's "what to carry into a new conversation."
:::

:::quiz[🧠 Quiz 10-2]
**1. What is the main risk addressed by adding "mark anything unmentioned as 'to confirm' and do not fill it in yourself" to the opening prompt?**
- [x] AI fabricating details such as registration links or times
- [ ] AI responding too slowly
- [ ] AI automatically turning the output into a table

> Explanation: The line turns "say when you do not know" into an explicit rule, reducing hallucinations and giving verification a clear set of targets.

**2. The first flyer draft is too long and too stiff. What is the better follow-up?**
- [x] Fix tone and word count first, one item at a time, then move on to format
- [ ] Demand "change the tone, shorten it, make a table, add a headline, and fix the content" all at once
- [ ] Give up and rewrite everything yourself

> Explanation: Changing one item at a time lets you see which instruction worked and prevents AI from juggling too much. Turning dissatisfaction into concrete criteria makes iteration converge.

**3. Why finalize the flyer before asking AI to build the volunteer checklist from it?**
- [x] So downstream output rests on the same confirmed source and stays consistent
- [ ] Because AI is bad at writing checklists
- [ ] Because AI always forgets the beginning of a long conversation

> Explanation: Confirming the upstream artifact and carrying it into downstream work puts "draft → review → final version" and context handover into practice. Rather than betting on AI's memory, hand it the source explicitly.
:::

## 10-3 Walk Through Verification and Review

With a draft in hand, you reach the pillar most often skipped and least dispensable of the three: **verifying**. The risk tiers set in Section 10-1 now become the allocation of checking effort, and the "to confirm" markers from Section 10-2 become a checklist you tick off item by item.

The core moves are **cross-checking and returning to primary sources** (Chapter 5): find at least two independent sources, and when you can get the organizer's notice, a publisher catalogue, or confirmation from the person involved, do not rely solely on AI's retelling. Note carefully that "asking the same conversation again" is not cross-checking — the same model is likely to draw on the same training impression and be confidently wrong a second time.

| Item to check | Risk | Primary source | Checking action | Result |
| --- | --- | --- | --- | --- |
| Event date and time | Medium | Library notice, organizer | Compare the notice and An's calendar; correct to 10:00–11:30 | Corrected (AI had written 10:00–12:00) |
| Venue | Medium | Library room schedule | Confirm the second-floor reading area and accessible route | Correct |
| Book titles and authors | Medium | Publisher catalogue / library holdings | Verify each author; fix mismatched author | Corrected (Frederick is by Leo Lionni, not Eric Carle) |
| Registration method and link | Medium-high | Official form provided by organizer | Delete the fake link AI generated; insert the official one | Corrected |
| Personal-information fields on the form | High | Organization's data policy, organizer | Keep only name, phone, and child's age; remove unnecessary identity data | Trimmed |

Beyond checking yourself, you can **ask AI to help verify** (Section 5-3). One especially useful line is: "List every piece of information in this flyer that I did not supply and that you filled in yourself, and mark which ones I need to check." Add "If a parent complained about this event, what three things would be most likely to go wrong?" and you have asked it to play devil's advocate (Section 7-4), often surfacing gaps you had not considered.

Finally, remember the **bottom line on personal information and accountability** (Sections 8-3 and 9-1): when checking the registration form, do not paste real parent names and phone numbers into the chat for AI to organize; substitute "Parent A, Parent B" or field labels first. As for "whether this event is appropriate to hold, whether the safety notes are enough, and whether to proceed as scheduled," those are decided by a person, not endorsed by AI. Only once verification is complete and every "to confirm" item has become confirmed or deleted does the draft earn the right to become a final version.

:::tip[💡 Quick Tip]
Copy every "to confirm" marker from AI's reply straight into a column of your verification checklist, and tick them off one by one. Nothing gets missed, and you can record which source confirmed each item so you can explain it later if anyone asks.
:::

:::warning[⚠️ Common Mistake]
The most dangerous illusion is "it reads so smoothly, it must be right." Fluent prose and factual accuracy are entirely separate things. A related mistake is treating "ask the same AI once more and get the same answer" as verification; that is self-consistency, not an independent source. Always check dates, numbers, book details, and citations against the outside world.
:::

:::example[📝 Example 1: Completing verification for the flyer]
**Question**: In An's flyer draft, AI wrote "January 16, 10:00 to 12:00," "recommended: Frederick, by Eric Carle," and attached a registration link. Show how An checks and corrects these step by step.

**Steps**:

1. List what needs checking: event time, book title and author, registration link — all medium risk or higher.
2. Time: pull up the library notice, confirm 10:00 to 11:30, and change "12:00."
3. Books: check the publisher catalogue and library holdings; Frederick is by Leo Lionni, while Eric Carle wrote The Very Hungry Caterpillar. Fix the mismatched author.
4. Link: request the official form URL from the organizer and delete the link AI generated.

**Answer**: These three are textbook hallucinations and timeliness/matching errors: a time "helpfully filled in," an author attached to the wrong book, and a link invented from thin air. Instead of trusting intuition, An went back to primary sources item by item, turning grammatically smooth but inaccurate sentences into a publishable final version. This is Section 5-1 and 5-2's checking method applied to a real deliverable.
:::

:::example[📝 Example 2: Getting AI to reveal its additions and de-identifying data]
**Question**: An wants AI to help inspect the flyer but worries it will hide what it invented. An also has an old registration list with parent names and phone numbers and wants AI to compute the age distribution. Write two safe ways to do this.

**Steps**:

1. Prompt 1 (self-disclosure): "List one by one the items in this flyer that I did not provide and that you added yourself; label each 'to check' and explain where you drew it from."
2. Prompt 2 (de-identification): replace names on the list with "Parent A, Parent B," delete all phone numbers, keep only the "child's age" column, and paste that for AI to analyze.
3. Copy the result back into your own file, and do not leave the original list in the chat history.

**Answer**: Prompt 1 forces hallucinations into the open by demanding sources and self-added content, echoing Section 5-3. Prompt 2 applies Sections 8-3 and 9-1: provide only necessary data and mask personal information first. Together they let AI help without carrying risk into the conversation.
:::

:::quiz[🧠 Quiz 10-3]
**1. Which of the following counts as genuine "cross-checking"?**
- [x] Comparing the event time in the flyer against the library notice and confirming once more with the organizer
- [ ] Pasting the same flyer back into the same AI and asking "is this right?"
- [ ] Passing it as long as it reads smoothly

> Explanation: Cross-checking requires at least two independent sources; re-asking the same model is only self-consistency and cannot establish factual correctness.

**2. What is the most effective prompt for getting AI to reveal details it fabricated in the flyer?**
- [x] "List everything I did not supply that you added yourself, and mark it 'to check'"
- [ ] "Confirm that everything you wrote is correct"
- [ ] "Make the tone more confident"

> Explanation: Asking it to spell out its sources and additions surfaces suspect items; "confirm you are right" only earns another confident endorsement.

**3. What is the correct first step before using AI to analyze a registration list containing parent names and phone numbers?**
- [x] Remove names and phone numbers, keep only the age column, then paste it for AI
- [ ] Paste the whole list including personal information and ask AI to check formatting too
- [ ] Paste the list but tell AI "do not remember this"

> Explanation: De-identification and data minimization are the baseline; a verbal "do not remember" cannot replace masking personal information.
:::

## 10-4 Deliver and Build a Personal Method

Verification is done, and the flyer and checklist are finally ready to deliver. But "delivery" is more than pasting text out; it includes a **final human review** (Sections 6-3, 6-4, and 9-2): open the actual publishing channel and confirm that time, place, link, capacity, and contact details all match the final version; check that cited books list only titles and authors, with no unauthorized excerpts; and, if your organization requires it, disclose honestly that "this text was drafted with an AI assistant and checked and revised by a person." Accountability, value judgments, and the final decision always remain with the human.

| Final pre-delivery check | Gatekeeping question | Owner |
| --- | --- | --- |
| Facts and timeliness | Have all "to confirm" items been resolved, and do the date and link work? | Human (against primary sources) |
| Accountability and licensing | Is AI assistance disclosed honestly, with no impersonation or infringement? | Human |
| Personal information and privacy | Is the public document free of personal data, with only necessary fields on the form? | Human |
| Format and channel | After posting, are layout, tables, and line breaks intact? | Human |
| Traceability | Are the opening prompt, two follow-ups, and verification record preserved? | Human (for later review) |

After delivery comes something more valuable than this one artifact: **distilling the method**. The effective four-part opening, the line "mark anything unmentioned as 'to confirm'," the two-round follow-up pattern, and the verification checklist you just used all belong in your **personal template library**. Next time you organize an event, swap out the date and venue and reuse them instead of starting from scratch. Templates are not "set and forget," either: tools change and organizational rules change, so a small tune-up after each use is what makes them truly reusable, as Section 7-3 describes.

Finally, close the book by writing your own **AI collaboration charter**: a handful of commitments you are willing to keep on every task. It is not a pretty slogan but concrete, checkable, actionable lines such as "always check high-risk facts against primary sources," "always read a public document myself before publishing," and "never paste real personal information into a chat." The three pillars come full circle here: asking turns an idea into a draft, verifying turns a draft into trustworthy content, and collaborating plus a charter turns a one-off success into a dependable long-term habit. Remember Section 9-4: write something yourself without AI on a regular basis and keep your foundational skills, so you remain the person making the call.

:::tip[💡 Quick Tip]
At the end of each task, spend five minutes writing two lines: "which prompt worked best" and "which error nearly slipped through." After ten tasks you will have a private playbook better suited to your work than any generic template.
:::

:::warning[⚠️ Common Mistake]
One mistake is publishing AI's final draft untouched, without even clicking the link once. Another is wrapping up after a single run without recording what worked, then repeating the same missteps next time. Without distillation you have only occasional fluency, not a reliable method.
:::

:::example[📝 Example 1: Writing your own AI collaboration charter]
**Question**: An wants to turn the family reading session experience into an "AI collaboration charter" to use from now on. Show how to derive actionable clauses from the review.

**Steps**:

1. Review the three pillars: in asking, the four parts plus "mark to confirm" worked best; in verifying, three errors were caught (time, author, fake link); in collaborating, the handover summary saved repeated explanation.
2. Identify the weakest points: being tempted to pass something just because it reads smoothly, nearly leaving a fake link in, and almost pasting a list with personal information.
3. Turn the countermeasures into checkable clauses rather than vague feelings.

**Answer**: For example: "1. Always start with role, task, context, and format, and require 'to confirm' markers. 2. Always verify dates, numbers, book titles and authors, and links against primary sources before publishing. 3. Always read a public document word for word myself before release and disclose AI assistance honestly. 4. Always de-identify personal information before it enters a chat. 5. Always consult a professional on high-stakes topics rather than letting AI make the call." Five concrete, self-checkable clauses make a real charter.
:::

:::example[📝 Example 2: Distilling the task into a reusable template]
**Question**: Show how An can turn the "family reading session flyer" into a template that works with a few edits next time, and explain how to adjust it for a different task.

**Steps**:

1. Strip out one-off details: replace date, venue, capacity, and books with bracketed placeholders such as "(event date)" and "(venue)."
2. Keep the effective structure: the four-part opening line, the "to confirm" rule, the three-section flyer outline, and the five-column verification checklist.
3. State the condition of use: add a line "medium risk and above must complete the verification checklist before finalizing."
4. On reuse, if the task becomes higher risk (for example, outdoor safety or health information), raise the checking intensity and add a professional sign-off column.

**Answer**: The distilled template contains four pieces — opening prompt, follow-up lines, verification checklist, and final check sheet — not just the article itself. For a different event, you only change the placeholder content and adjust the level of gatekeeping to the new risk tier, making the work both fast and dependable. That is the key step from scattered tricks to a personal method.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is the one thing you should least skip in the "final human review" before delivery?**
- [x] Checking dates, links, licensing, and personal information yourself and taking responsibility for the final content
- [ ] Asking AI to compliment the flyer once more
- [ ] Cutting the word count a little further

> Explanation: Accountability and the final decision stay with the human. AI can draft and spot errors, but endorsement and pre-release gatekeeping cannot be handed over.

**2. What is the main value of saving effective prompts and checklists as templates?**
- [x] Letting the next task start from proven practice and improve over time
- [ ] Proving you no longer need to verify anything
- [ ] Making AI incapable of error from now on

> Explanation: Templates capture process and lessons, reducing repeated trial and error; each new task still needs fresh gatekeeping based on its own risk.

**3. How does an "AI collaboration charter" differ from a generic slogan?**
- [x] It is written as concrete, checkable, actionable commitments rather than vague resolve
- [ ] It has to be very long
- [ ] It is a set of rules AI writes for you

> Explanation: A charter must translate into action, such as "always check dates and links against primary sources." It constrains your own habits rather than handing decisions to AI.
:::

:::try[🧪 Try It]
Pick a real piece of writing you need to do this week — a notice, an explanation, or an event announcement — and follow the four steps: fill in the four-field brief (goal / audience / deliverable / risk); start with the four-part prompt plus "mark to confirm" and run two specific follow-ups; check every "to confirm" item against a primary source; then do the pre-delivery check yourself and write down one AI collaboration charter clause you will keep. Keep the records from all four stages together, and you will see how the three pillars join into one line.
:::

:::challenge[🔥 Challenge]
Using the same workflow, take on a second task with a clearly different risk tier — for example, swap the medium-risk event announcement for a low-risk book-review summary or a high-risk organization of personal financial information. Compare the two runs in "prompt rigor, verification intensity, and human–AI division of labor," and update your template and checklist accordingly. Write about 300 words explaining which steps can be shared and which must be intensified because of risk.
:::

:::key[🔑 Key Terms]
**Task brief**: the goal, audience, deliverable, and risk tier written down before starting, serving as the basis for later asking and verifying. **Three-pillar map**: a mapping of asking, verifying, and collaborating onto the stages of a task. **Handover summary**: the finalized version, key decisions, and to-confirm list carried into a new conversation. **Verification checklist**: a table listing items, primary sources, checking actions, and results by risk tier. **Final human review**: the person's item-by-item confirmation of facts, licensing, and personal information before delivery, plus endorsement. **Personal template library**: reusable assets distilled from effective prompts, follow-up lines, and checklists. **AI collaboration charter**: concrete, checkable long-term commitments you set for yourself.
:::

:::exam[🏆 Chapter 10 Exam]
**1. What is the central thread of this chapter's integrated capstone?**
- [x] Weaving the three pillars of asking, verifying, and collaborating into one complete real task
- [ ] Comparing prices across AI tools
- [ ] Learning to write code that generates documents automatically

> Explanation: Chapter 10 closes the book by placing the methods from the first three parts into a single piece of work, from defining the task through delivery and distillation.

**2. What are the four fields of the task brief filled in before starting?**
- [x] Goal, audience, deliverable, risk tier
- [ ] Role, task, context, format
- [ ] Title, body, conclusion, references

> Explanation: The brief is your own preparation (goal / audience / deliverable / risk); role / task / context / format are the four parts of a prompt. Do not confuse the two.

**3. Which best describes the role of "risk tiering" in the integrated workflow?**
- [x] It determines how thoroughly to verify and which items must be confirmed by a real person
- [ ] It decides which font the prompt uses
- [ ] It makes AI automatically more accurate

> Explanation: The higher the risk, the more you must return to primary sources or consult a professional; tiering gives checking effort a basis instead of relying on gut feeling.

**4. What problem does "mark anything unmentioned as 'to confirm' and do not fill it in yourself" address?**
- [x] Hallucination and fabricated details
- [ ] Conversations running too slowly
- [ ] Outputs being too long

> Explanation: It requires AI to state when information is missing rather than padding it, sharply reducing invented links, times, and authors.

**5. The first flyer draft is too long. Following the chapter's example, what is the better follow-up?**
- [x] Point out one item — tone or length — with a clear standard, and change one thing at a time
- [ ] Say "bad, rewrite it all"
- [ ] Switch to a completely different topic and ask again

> Explanation: Changing one item at a time and turning dissatisfaction into concrete criteria reveals which instruction worked and lets iteration converge.

**6. What is the more reliable way to extend a flyer into a volunteer checklist and a registration reply?**
- [x] Finalize the upstream artifact first, then hand off downstream tasks in order with a handover summary in any new chat
- [ ] Ask AI to produce all three at once
- [ ] Open a fresh chat for each item with no prior context

> Explanation: Confirming the upstream source and carrying it downstream keeps everything consistent; a handover summary avoids repeated explanation and the return of already-fixed errors.

**7. Which best exemplifies genuine "cross-checking"?**
- [x] Confirming the event time against two independent sources: the library notice and the organizer
- [ ] Asking the same AI about the same draft one more time
- [ ] Asking AI to make the tone more confident

> Explanation: Cross-checking needs two or more independent sources; repeating the same model is self-consistency, not verification.

**8. AI has mismatched the author of "Frederick" in the flyer. What is the correct response?**
- [x] Check a publisher catalogue or library holdings and correct it to Leo Lionni
- [ ] Keep it because the sentence reads smoothly
- [ ] Delete the entire book recommendation without checking

> Explanation: Book title and author are medium-risk facts to verify against primary sources; correct after checking rather than letting it pass or dropping it wholesale.

**9. What is the correct way to use AI on a registration list containing parent names and phone numbers?**
- [x] De-identify first, keep only necessary fields, then paste it for AI
- [ ] Paste the whole list and ask AI to keep it confidential
- [ ] Hand the original list to AI for safekeeping

> Explanation: Minimizing and masking personal information is the baseline; a verbal confidentiality request cannot replace de-identification. This continues the principles of Chapters 8 and 9.

**10. After delivery, what does the chapter recommend distilling into a personal method?**
- [x] Effective prompts, follow-up lines, verification checklists, and final check sheets, plus an actionable AI collaboration charter
- [ ] Only the final output file
- [ ] Never adjusting the method again

> Explanation: Distilling process and lessons into templates and a charter, then tuning them as tools and tasks evolve, turns a one-off success into a dependable long-term habit — and echoes the reminder to preserve your own judgment and foundational skills.
:::
