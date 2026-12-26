---
title: 'Collaborating III: Responsibility, Privacy and Ethics'
order: 9
level: 2
minutes: 20
summary: 'Learn to hold the line in human–AI collaboration: de-identify and mask data before pasting it, disclose AI assistance honestly and respect intellectual property, spot and correct bias to keep things fair, and use deliberate practice to prevent skill decay from over-reliance.'
---

:::note[📌 Chapter Overview]
Earlier chapters covered how to ask clearly, verify reliably, and embed AI in a workflow. This chapter goes one level deeper: **who is accountable for the result**. AI looks like a partner who is always on call, yet it has no sense of privacy, no right to a byline, and will never carry the consequences for you. Here we tackle four things: not pasting personal or confidential information carelessly, treating originality and licensing honestly, watching for bias and fairness, and keeping your own core skills sharp. Only when these four lines hold does collaboration truly mature.
:::

## 9-1 Don't Paste Personal or Confidential Data Carelessly

Every passage you paste into a chat box may leave your device, sit on a server for a while, and under some settings even be used to improve the model. To an AI, a customer-service record is just "text that can be analysed"; to you, it may be someone's name, medical history, contract clause, or a company's unpublished figures. **Before you hit send, protecting other people is the first responsibility of collaboration.**

Three categories of data should stay outside the door:

1. **Personal information (PII)**: names, phone numbers, addresses, national ID numbers, email addresses, salaries, medical records, account IDs, and details that indirectly single out a person (such as "the only left-handed accountant in our company").
2. **Confidential and commercially sensitive information**: unpublished financial reports, customer lists, quotations, confidentiality clauses in contracts, product formulas, and unreleased news about staffing or mergers.
3. **Credentials and access**: passwords, API keys, verification codes, and one-time links. Once these leak, the consequence is not merely "being seen" — they can be used directly.

In practice, you do not have to stop pasting altogether; you need to learn **de-identification** and **masking**. Replace real identities with labels ("Wang Xiaoming" becomes "Customer A", "Hefeng Company" becomes "Vendor B"), blur details that allow re-identification (an exact birthday becomes "in their thirties", an exact address becomes "in the north", an exact amount becomes "about 500,000 to 600,000"), and keep only the structure the AI genuinely needs to do the job. If even the structure is sensitive, ask yourself first: **does this data need to go into a public cloud tool at all?** Some companies ban general conversational tools, or approve only enterprise editions with a "data not used for training" agreement. When in doubt, check with IT or the compliance team first rather than pasting and scrambling afterwards.

| Data type | Examples | Main risk | Recommended handling |
| --- | --- | --- | --- |
| Personal information | Names, phone numbers, medical records, salaries | Privacy harm, breach of data-protection law | Replace with labels, blur, or do not paste |
| Commercial secrets | Unpublished reports, quotations, formulas | Leakage to competitors, breach of confidentiality | Share only de-identified structure; seek authorisation if needed |
| Credentials | Passwords, keys, verification codes | Account takeover, misuse of access | Never paste; use access control and formal procedures |
| Re-identifiable combinations | "The only award-winning student at a certain school" | The person can still be identified without a name | Look for remaining unique clues and remove them too |
| General public data | Published news, manuals | Low risk | Fine to paste, but still note source and purpose |

A simple test is: **"If this conversation were forwarded to someone who should not see it, could I face that calmly?"** The moment you hesitate, mask or relabel the text before sending.

:::tip[💡 Tip]
Do a "three-second scan" before sending: look for names, look for numbers, look for words like "keep this confidential". Then ask once more: does the AI actually need to know *who* this is to do the task? Most of the time it needs only the format and the logic, not a real identity.
:::

:::warning[⚠️ Common mistakes]
Two similar traps. The first is "I'm only asking it to polish the wording, so I'll paste the whole thing" — and an unpublished contract or the entire customer list goes out. The second is "I swapped out the name, so it's safe" — while leaving a clue like "the only third-grader at a primary school in Taoyuan who won a national award", which still gives the person away. De-identification is about checking **whether someone can be recognised**, not merely whether a name appears.
:::

:::example[📝 Example 1: Rewriting a prompt that contains personal information]
**Task**: Xiao An wants AI to turn a customer complaint letter into a three-point summary and is about to paste the original: "I am Wang Xiaoming, phone 0912-345-678, living at No. 100 Songren Road, Xinyi District, Taipei, order number A20260315, credit card last five digits 88231. The coffee machine I received last week leaked and the after-sales staff were rude. Please summarise the complaint." Rewrite it into a prompt that is safe to paste.

**Steps**:

1. Circle the sensitive items: name, phone, address, order number, and last five card digits are all PII or identifiers linked to a person.
2. Decide what the AI really needs: the problem type, when it happened, and the points of complaint — not a real identity or contact details.
3. Replace each one: Wang Xiaoming → Customer A; remove phone, address, order number and card digits; change the specific time to "last week".
4. Add a boundary instruction asking it to answer only from the provided text and not invent personal details.

**Answer**: "The following is a de-identified customer complaint. Please summarise it in three points, no more than 25 words each, in a neutral tone: Customer A received a coffee machine last week and found it leaking; the customer was unhappy with how the after-sales staff handled it; they want to know about replacement and compensation. Summarise only from the text above and do not infer or add any personal information." The rewrite still lets the AI do the summarising, without exposing any real customer's details.
:::

:::example[📝 Example 2: Can you paste an unpublished file when company policy is unclear?]
**Task**: Xiao Mei wants AI to polish a quarterly briefing that has not been announced externally, but she is not sure whether her company allows internal documents to be pasted into external tools. What should she do?

**Steps**:

1. Stop before acting — do not "paste first, ask later": an unpublished briefing may contain revenue figures and staffing information.
2. Check the rules: whether public AI tools are banned, or whether an enterprise edition with a data-protection agreement is available.
3. If the rules are unclear, ask IT or compliance, stating the purpose and scope of the data.
4. Once approved, paste only the paragraphs needed, replacing figures and managers' names with labels or ranges.

**Answer**: Confirm the policy with the company first, use an approved tool, and provide only the de-identified paragraphs that are necessary — for example, change "Q3 revenue was 327 million, managed by General Manager Lin" to "revenue in a quarter was about 300 million, managed by a business-unit head". If external tools are simply not allowed, use an offline or internally approved method instead, and do not take risks to save time.
:::

:::quiz[🧠 Quiz 9-1]
**1. Which of the following is safest to paste directly into a general public AI chat tool?**
- [x] A paragraph from a product manual that is already published and contains no personal information
- [ ] A complete list of customer names and phone numbers
- [ ] An unpublished confidentiality clause from a company contract

> Explanation: Published text with no personal information carries the lowest risk; the other two involve PII and commercial secrets, and should be de-identified, authorised, or handled in an approved tool.

**2. After replacing names with labels, what else should you check?**
- [x] Whether unique clues remain that could indirectly identify the person, such as an unusual background or employer
- [ ] That swapping the name makes anything safe to paste, including passwords
- [ ] That adding the words "please keep this confidential" removes all risk

> Explanation: The point of de-identification is that no one can be re-identified, and unusual combinations of details can still give someone away. "Please keep this confidential" is not a technical safeguard, and credentials should never be pasted.

**3. You are unsure whether your company allows internal files in external AI tools. What is the best first step?**
- [x] Check the policy with IT or compliance before deciding how to proceed
- [ ] Paste a small excerpt to test it, and carry on if nothing goes wrong
- [ ] Assume deleting the company name makes it compliant

> Explanation: When policy is unclear, ask first instead of gambling on a leak with a "test". Removing the company name does not mean you meet internal rules.
:::

## 9-2 Attribution, Originality and Intellectual Property

AI can write letters, draw pictures, and compose music, but its output is learned from a vast body of existing works and may resemble copyrighted expression too closely; it also has no consciousness and cannot vouch for what it produces. **No matter how much AI contributed to the final piece, you are the person accountable for it.** Collaboration therefore means handling three things: disclosing honestly, confirming licences, and refusing impersonation.

First, **disclose AI assistance honestly**. Schools, journals, companies, and newsrooms increasingly ask you to state the scope of AI use: was it used for brainstorming, translation, polishing, or generating charts and organising data? The principle is "be clear, do not exaggerate, do not hide": using it to catch typos and letting it draft an entire article call for very different levels of disclosure. If your institution prescribes a format, follow it; if not, a sentence or two of plain honesty is enough.

Second, **confirm licences and sources**. Someone else's photo, chart, or article is not free to use just because it is findable online, and "AI-generated" is not a licence-free pass: an AI image may closely match an existing illustration, so compare and confirm the licence before commercial use; cite sources for data and seek permission when others' creative work is involved. Third, **do not impersonate**: never use AI to mimic someone's handwriting or voice for a letter of recommendation, pose as an expert endorsement, forge meeting minutes, or take someone else's work, run it through AI for a few wording tweaks, and call it your own original work. The line between helping polish and taking over lies in whether you disclose it and whether you made a substantial contribution.

| Situation | Can you hand it to AI? | Disclosure and licensing action |
| --- | --- | --- |
| Polishing an article you wrote yourself | Yes | Note "language polishing" if required; you still review the content |
| Drafting an entire report | Yes, with heavy review | Clearly disclose the scope, then fact-check and revise item by item |
| Pasting someone else's article to condense as your own | Risky | Confirm the licence and cite the source first; never present as original |
| Generating an illustration for a commercial poster | Usable but must be checked | Compare against existing works and confirm the tool's licence terms |
| Imitating a manager's tone to write a letter | No | This is impersonation; the person must confirm or sign it themselves |

Originality in the age of AI is not "not using a single tool" — it means **you made a substantial contribution to the topic, judgement, trade-offs, and final wording, and you honestly state where the assistance ended**. Keep that in mind and you are far less likely to slip into plagiarism or infringement by accident.

:::tip[💡 Tip]
When you are unsure how to write a disclosure, adapt this short template: "AI assistance was used for (polishing / translation / summarising — keep only what actually applies); all facts, arguments, and final wording were checked and are the responsibility of the author." Delete the items that do not apply — honest, and no risk of misleading the reader.
:::

:::warning[⚠️ Common mistakes]
The two most common excuses are "the AI wrote it, so it isn't plagiarism" and "I changed a few words, so it's my original work". The first overlooks that you are still the person signing and accountable; the second overlooks the difference between substantive rewriting and proper citation. Another trap is treating "AI-generated" as a licence-free pass for commercial use without checking whether the image clashes with an existing work.
:::

:::example[📝 Example 1: Writing an honest AI-use disclosure]
**Task**: Xiao Hua is submitting a course report. He used AI to organise references and polish the wording, but wrote all the arguments and conclusions himself. Help him write a disclosure to place at the end of the report.

**Steps**:

1. First check whether the course or department specifies a disclosure format; if not, one or two clear sentences will do.
2. State the stages honestly: organising references and language polishing, not "writing the whole paper".
3. State the human review: the author checked and takes responsibility for arguments, citations, and conclusions.
4. Put it in an appropriate place (a note or declaration section), not somewhere hidden.

**Answer**: "AI use statement: During the writing of this report, an AI assistant was used to help organise references and polish wording. The research question, arguments, citation checks, and final conclusions were completed independently by the author, who takes full responsibility." This hides nothing and claims no more AI involvement than actually occurred, allowing readers to judge the author's contribution accurately.
:::

:::example[📝 Example 2: An AI-generated image closely resembles a famous illustration]
**Task**: Xiao Mei generated a key visual for an event poster with AI; its composition and colours are very close to a well-known illustrator's work, and the poster is about to be published. What should she do?

**Steps**:

1. Compare first: place the two images side by side and decide whether the similarity is a general style or specific characters, composition, and distinctive elements.
2. Check the tool's licence terms for commercial use and whether it offers similarity or rights-assurance information.
3. If the resemblance could cause confusion, do not publish as is: revise the prompt, add clearly different elements and regenerate, or switch to properly licensed stock art.
4. If still unsure, contact the rights holder or choose a clearly licensed alternative.

**Answer**: "The AI drew it" is not a disclaimer. If only the style is similar, adjust the prompt to accentuate the differences and keep a record of the generation; if the other person's specific creative expression is reproduced, replace the image or obtain a licence, consulting legal counsel or the rights holder before publishing if necessary.
:::

:::quiz[🧠 Quiz 9-2]
**1. When using AI assistance for a formal document, what is the most responsible approach?**
- [x] State the scope of AI involvement honestly as required by the institution, and take responsibility for the content yourself
- [ ] Say nothing at all to avoid losing points
- [ ] Label everything "written entirely by AI" to seem transparent

> Explanation: Disclosure should be accurate — neither exaggerated nor hidden. Even with AI involvement, the byline and accountability stay with the author.

**2. Which statement about using an "AI-generated image" commercially is correct?**
- [x] You still need to check for similarity to existing works and confirm the tool's licence terms
- [ ] Anything drawn by AI is automatically free of copyright concerns
- [ ] Adding the words "AI-generated" resolves all rights issues

> Explanation: AI output can reproduce protected expression; labelling the source is honest, but it does not replace a similarity check and licence confirmation.

**3. Which of the following is unacceptable impersonation?**
- [x] Using AI to mimic someone's voice to forge a letter of recommendation and signing it as that person
- [ ] Asking AI to proofread your article for typos
- [ ] Noting in a footnote that AI helped translate a summary

> Explanation: Impersonating another person's identity and endorsement crosses the line of assistance; typo checking and honestly disclosed translation help are reasonable collaboration.
:::

## 9-3 Bias and Fairness

AI learns to generate content from the vast body of text humans have written, so it also absorbs the biases already present in society. Ask it to "list the traits of an ideal manager", "who is best suited to this job", or "where does this surname sound like it's from", and the model tends to follow the most common stereotypes in its data — in a calm, well-organised tone that makes it sound objective. **Bias is most dangerous not when it is openly hostile, but when it happens to look perfectly reasonable.**

In practice bias shows up in three forms: **labels replacing individuals**, applying group averages for "a certain age group", "a certain gender", or "a certain region" to a specific person; **implicit defaults**, such as writing "engineer … he" and "nurse … she" when unspecified, or assuming the decision-maker is male and the support person is female; and **screening exclusion**, where hiring, credit, or scoring recommendations shut out certain groups using criteria unrelated to the task (education, school, neighbourhood, gender). This matters most in "people judging people" settings — hiring screens, performance reviews, scholarship panels, customer risk ratings — where the consequences land directly on real individuals and should never be left to the model alone.

Reducing bias does not mean giving up on AI; it means writing fairness into the process:

1. **State exclusions in the prompt**: "Evaluate only on concrete criteria related to job ability; do not infer gender, age, marital status, or background, and do not rely on stereotypes."
2. **Ask for multiple viewpoints proactively**: "List three distinct perspectives, and point out which groups might feel excluded or misrepresented by this wording."
3. **Keep a human review**: ask a colleague with a different background to read it and ask "who is simplified here, and who was left out?" Where needed, review anonymously or de-identified so judgement focuses on evidence.

Fairness is not describing everyone identically; it means **making the basis for a judgement genuinely relevant to the person, explainable, and open to challenge**. AI can help you brainstorm and spot flaws, but value trade-offs and judgements about people must stay in human hands.

| Bias type | Common signal | Corrective action |
| --- | --- | --- |
| Label replacing individual | "Young people have more drive", "that major isn't suited to sales" | Replace with verifiable skills and experience |
| Implicit default | "Engineer … he", "nurse … she" | Use gender-neutral wording or repeat the person's name/title |
| Screening exclusion | Filtering by school, address, or gender | Remove irrelevant criteria; keep only task-related standards |
| Single viewpoint | Presenting only one group's perspective | Ask for the opposing view and the affected group's account |

:::tip[💡 Tip]
Rewrite the abstract "find the right person" as "the three concrete skills this job requires", and bias loses a place to hide. The more specific and task-related the criteria, the less room the model has to fill gaps with stereotypes.
:::

:::warning[⚠️ Common mistakes]
Assuming "the AI wrote it neutrally and didn't insult anyone, so there's no bias" is the most dangerous misjudgement. A fluent, authoritative tone masks a single viewpoint; especially in hiring, review, or credit decisions that evaluate people, a human review is essential — never adopt the model's recommendation as the final word.
:::

:::example[📝 Example 1: Fixing a biased recruitment blurb]
**Task**: Xiao An wrote a recruitment blurb and asked AI to polish it: "We want a young, energetic, good-looking male sales manager; married applicants need not apply, as the role often requires overtime." Point out the bias and rewrite it into a fair, ability-based version.

**Steps**:

1. Circle criteria unrelated to job ability: young, good-looking, male, and "married need not apply" all involve age, appearance, gender, and marital status.
2. Keep what is genuinely relevant: the role involves frequent overtime, leading a team, and developing clients — turn these into verifiable job requirements.
3. Add an honest description of the work and an encouragement of diversity, avoiding exclusionary phrases like "need not apply".
4. Ask AI to check whether any implicit stereotype remains, then have a person review it once more.

**Answer**: "We are hiring a sales manager to lead a team and develop corporate clients; the role involves occasional overtime due to business needs. We value relevant team-leading and negotiation experience, clear communication, and a track record in the industry. Regardless of gender, age, marital status, or appearance, anyone who meets the job requirements is welcome to apply." The bar shifts from "who you are" to "what you can do" — fairer, and better at finding the right person.
:::

:::example[📝 Example 2: Asking AI for judging criteria, but it favours one group]
**Task**: Xiao Mei asked AI to draft "Employee of the Year selection criteria", and the result emphasised almost nothing but "long hours, instant message replies, and seniority", putting new hires or those with family responsibilities at a clear disadvantage. How should she revise the conversation?

**Steps**:

1. Name the problem and request a concrete adjustment: "These criteria reward only hours and seniority, which may exclude caregivers and newer staff; base them on measurable outcomes instead."
2. Ask for multiple viewpoints: "List how three different roles (frontline, support, new hire) might define 'best performance'."
3. Add de-identification and review: "Show only outcomes during scoring, not names or personal backgrounds, and have reviewers from different backgrounds review together."

**Answer**: She can follow up with: "Rewrite the criteria around three verifiable outcomes — goal attainment, collaborative contribution, and innovation or improvement — without giving direct credit for hours worked or seniority; also list which staff this set might disadvantage and how to offset it." A human review panel should still make the final call rather than adopting AI's ranking directly.
:::

:::quiz[🧠 Quiz 9-3]
**1. Which prompt best helps reduce gender or age bias?**
- [x] Evaluate only on concrete skills and experience relevant to this job; do not infer gender, age, or marital status
- [ ] Pick the youngest, most driven candidates for me
- [ ] Describe candidates using the general public's image of a manager

> Explanation: Limiting criteria to task-related, verifiable conditions and explicitly barring inference about personal traits keeps stereotypes out.

**2. Why does "the AI sounds objective" not guarantee an absence of bias?**
- [x] It may carry over stereotypes from its training data, and a fluent tone makes people lower their guard
- [ ] Because AI deliberately favours one side
- [ ] Because bias occurs only in image-related fields

> Explanation: Bias is usually not malicious; it reflects the distribution of existing data. An authoritative tone makes a single viewpoint harder to notice, so human review is needed.

**3. In "people judging people" settings such as hiring or performance review, what is the best division of labour?**
- [x] AI helps organise and flag issues; humans review and make the final judgement and trade-off
- [ ] AI ranks candidates and humans simply hire in that order
- [ ] Deleting names means the decision can be handed over to AI entirely

> Explanation: De-identification helps but cannot replace human judgement about context and fairness; major decisions about individuals need a human gatekeeper.
:::

## 9-4 Over-Reliance and Skill Decay

AI lets you produce deliverables quickly, but "smooth to use" and "I can still do this myself" are two different things. As we outsource thinking, fact-checking, and wording step by step, certain abilities quietly thin out: **asking** weakens because we cannot be bothered to work out what we want first; **judgement** weakens because we get used to accepting the first fluent, plausible-sounding answer; **writing** weakens because we have not organised our own paragraph in ages; **fact-checking** weakens because we cannot even be bothered to verify whether a number is trustworthy.

This is especially risky for beginners. Handing over whole tasks before building fundamentals skips the learning process of "doing it by hand to discover what is hard". Over time you cannot even tell whether the AI is right, leaving you more fragile than if you had not used AI at all. The real goal is not to use less AI, but to **make AI an amplifier, not a substitute**: it amplifies the judgement and efficiency you already have, but should not replace the very skill set you use to judge it.

Four concrete habits protect your fundamentals:

1. **Tiered use**: practise a core skill yourself to a reasonable level before letting AI speed it up; do not hand over an unfamiliar domain wholesale from day one.
2. **Think before asking**: before opening the chat, jot down three of your own thoughts on the question, then compare them with AI's reply and treat the differences as learning material.
3. **Switch AI off regularly**: set aside a fixed slot with no tools at all to write a piece, work a calculation, or check a fact by hand — like routine maintenance for your feel.
4. **Keep a growth log**: note "what I learned from AI this time, and where I know more than it does", so the experience genuinely turns into ability.

| Ability | Sign of decay | Maintenance exercise |
| --- | --- | --- |
| Asking | Cannot state the need, only types "write something for me" | Write role, task, context, and format before starting |
| Judgement | Cannot spot what is questionable in AI's answer | After each output, list two points: "I agree / I doubt" |
| Writing | Cannot produce a coherent paragraph without AI | Once a week, handwrite a 300-word piece with no tools |
| Fact-checking | Quotes numbers and citations without checking sources | Pick one figure at random and trace it to the primary source |

Treating "time saved" as the only metric makes it easy to gradually save away your judgement too. Keeping a deliberate bit of inconvenience for yourself is what preserves the confidence of "I can understand this, I can review this".

:::tip[💡 Tip]
"Draft a version myself, then ask AI to improve it" takes only ten-odd minutes more than "tell AI to write it straight away", yet protects your most valuable fundamentals and makes it easier to see what the AI's edits actually improved. Treat those ten minutes as training, not waste.
:::

:::warning[⚠️ Common mistakes]
Some people think "I can always ask AI, so there's no need to memorise or practise" is efficient — until the tool is unavailable or an interview or exam demands independent work, and they find their skills rusty. Another warning sign is finding even checking AI's output tiresome — that is exactly when to slow down and do one task yourself, rather than delegating more.
:::

:::example[📝 Example 1: Designing an "anti-decay" exercise]
**Task**: Xiao Hua notices that over the past six months almost every piece of writing has been drafted by AI, and wants a 30-minute-a-week "anti-decay" routine. Lay out a concrete plan.

**Steps**:

1. Choose one fundamental to protect most, e.g. "writing a clear paragraph without any tool".
2. Set a fixed AI-free slot, e.g. Friday morning, 20 minutes.
3. Give a measurable small task: pick a familiar topic, handwrite 300 words, and check your own typos and logic.
4. Compare afterwards: only if you want, hand the piece to AI to flag errors, and note the differences between "I had that right" and "I missed that".

**Answer**: "Every Friday morning, 20 minutes with no AI tool: handwrite 300 words on a topic of my choice; spend 5 minutes proofreading and marking the two sentences I am least sure about; spend the last 5 minutes noting this week's observations. Review once a month to see which skills have steadied and which need more practice." The point is not to grade yourself, but to keep the muscle memory of completing work independently.
:::

:::example[📝 Example 2: A newcomer submits a report written entirely by AI]
**Task**: A new colleague hands in a market report generated entirely by AI — smooth prose, but no sign of their own understanding. As their manager, how do you build their capability rather than just rejecting it?

**Steps**:

1. Do not blame, but name the issue: fluency is not understanding, and the report lacks their own judgement.
2. Ask them to add "three personal judgements": what is the key finding, what is questionable, and what they would do next.
3. Pick one paragraph and ask them to explain it in person, to confirm they truly understand it rather than just pasting.
4. Set up a staged way of working: next time submit their own draft first, then use AI to strengthen it, gradually reducing reliance.

**Answer**: You might say: "The structure is solid, but I haven't seen your judgement yet. Add a page with the three findings you consider most important and one figure you doubt; then we'll pick one paragraph and you'll explain in one minute why you drew that conclusion. Next time, hand in your own draft first, then tell me what AI changed and which suggestions you accepted." AI then becomes a starting point for discussion, not a replacement for thinking.
:::

:::quiz[🧠 Quiz 9-4]
**1. Which habit best prevents skill decay from over-reliance?**
- [x] Practise core abilities yourself first, and regularly complete small tasks without AI
- [ ] Hand every task to AI and spend the saved time on other things
- [ ] Only work by hand during exams and delegate everything else to tools

> Explanation: Deliberately keeping chances to do things yourself maintains asking, judgement, and writing fundamentals; AI should be an amplifier, not a substitute.

**2. What is the main benefit of "write down three of your own thoughts first, then compare with AI's reply"?**
- [x] It turns the differences into learning material and makes it easier to see where AI improved things or erred
- [ ] It impresses AI so it gives a perfect score
- [ ] It removes the need to fact-check anything yourself

> Explanation: Having your own thoughts first gives you the basis to compare and judge — the key to not blindly accepting a fluent answer.

**3. Which signal best tells you it is time to "slow down and practise by hand once"?**
- [x] Even checking whether AI's output is correct feels tiresome and you avoid verifying it
- [ ] AI replies faster than expected
- [ ] You used AI more often this week than last week

> Explanation: Being too lazy even to review shows judgement and fact-checking are shrinking; deliberately doing a task yourself rebuilds your feel. Frequency of use alone is not the problem.
:::

:::try[🧪 Try it]
Pull up the most recent prompt you pasted to AI and run a "three-second scan": circle every name, number, and re-identifiable detail, rewrite it in de-identified form, and compare whether the two versions work equally well. Then write one honest disclosure sentence for that collaboration, stating what AI helped with and who did the final review.
:::

:::challenge[🔥 Challenge]
Draft a four-rule "AI Collaboration Responsibility Pact" for yourself: one line on personal-information boundaries, one on disclosure and licensing, one on bias review, and one weekly AI-free fundamentals exercise. Write each as a concrete "when X happens, I will do Y" sentence, and note how you would make amends if you slipped. Revisit and revise it after a month.
:::

:::key[🔑 Key terms]
**De-identification**: replacing details that directly or indirectly identify a person, such as names and contact information, with labels or blurred values. **Masking**: keeping only the structure a task needs and covering or omitting sensitive values. **AI-use disclosure**: honestly stating the stages and scope of AI involvement in a finished piece. **Licence / authorisation**: confirming the scope of permission from the rights holder before using others' images or text, or commercial AI assets. **Bias**: stereotypes or one-sided views that a model inherits from its training data. **Human review**: a person checking, gatekeeping, and taking responsibility for the final result. **Cognitive offloading**: handing thinking, judgement, or memory over to a tool to the point that one's own abilities decay.
:::

:::exam[🏆 Chapter 9 exam]
**1. Before pasting data into AI, what should you check first?**
- [x] Whether it contains personal information, secrets, or credentials, and whether it complies with company policy
- [ ] Whether it exceeds one hundred words
- [ ] Whether it can be phrased more elegantly

> Explanation: Privacy and confidentiality come first; check the nature of the data and internal rules before thinking about format and style.

**2. Which of the following is "never to be pasted"?**
- [x] Account passwords and API keys
- [ ] A paragraph from a published manual
- [ ] An anonymised customer-service summary with names removed

> Explanation: Leaked credentials lead directly to misuse of access; there is no "just mask a bit and paste it" exception.

**3. Why can de-identified data still cause problems, most commonly?**
- [x] Unique combinations of clues remain that can indirectly identify a person
- [ ] The text is written in English
- [ ] The paragraph is too short

> Explanation: Even without a name, a combination of unusual background, employer, and timing can still identify the individual.

**4. When a company has no clear AI-use policy, what is appropriate?**
- [x] Ask IT or compliance first, and use only approved tools and de-identified data if needed
- [ ] Paste first; nobody will find out
- [ ] Assume omitting the full company name makes it compliant

> Explanation: Ask when policy is unclear rather than taking on the risk of a leak or a violation.

**5. Which approach to disclosing AI assistance is most appropriate?**
- [x] State the scope honestly as required by the institution, hiding nothing and exaggerating nothing
- [ ] Say nothing so the work looks entirely self-written
- [ ] Write "written entirely by AI" no matter how much or little was used

> Explanation: Honest disclosure lets readers judge the author's contribution accurately, while accountability stays with the signer.

**6. Before using an AI-generated image in a commercial poster, you should?**
- [x] Compare it for similarity to existing works and confirm the tool's licence terms
- [ ] Use it directly, since AI-generated images have no copyright issues
- [ ] Simply label it "AI-generated" and skip further checks

> Explanation: AI output can reproduce protected expression; a label does not replace a similarity check and licence confirmation.

**7. Which is impersonation rather than reasonable AI collaboration?**
- [x] Using AI to mimic someone's tone to forge a recommendation letter and signing it as that person
- [ ] Asking AI to check an article for typos
- [ ] Noting in a footnote that AI helped with translation

> Explanation: Impersonating someone's identity and endorsement without consent crosses the line; the others are reasonable, disclosable assistance.

**8. To reduce bias in a recruitment blurb, the most effective rewrite is to?**
- [x] Replace labels like age, gender, and appearance with job-related, verifiable ability criteria
- [ ] Phrase the stereotypes more politely
- [ ] Add "we value diversity" while keeping the original restrictions

> Explanation: Removing irrelevant labels and listing concrete job criteria is what actually cuts discriminatory screening; slogans cannot offset real barriers.

**9. Which scenario most requires human review rather than adopting AI's conclusion directly?**
- [x] Screening job applicants from résumés and approving credit
- [ ] Polishing the tone of an internal notice
- [ ] Summarising the main points of a public manual

> Explanation: Major evaluations and rights affecting individuals land directly on real people and must have a human gatekeeper.

**10. Which set of habits best protects your fundamentals over the long term?**
- [x] Practise core skills yourself, think before asking, and regularly complete small tasks with AI off
- [ ] Hand everything to AI immediately and only press send
- [ ] Work by hand only when asked, outsourcing the rest

> Explanation: Deliberately preserving independent thought and practice makes AI an amplifier rather than a substitute, and gives you the ability to judge its output.
:::
