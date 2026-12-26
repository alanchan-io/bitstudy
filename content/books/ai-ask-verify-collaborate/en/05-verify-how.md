---
title: 'Verifying II: Practical Fact-Checking'
order: 5
level: 2
minutes: 20
summary: 'Learn to check AI output systematically: confirm claims with cross-checking and primary sources, verify numbers, dates, names and citations item by item, ask the AI to flag what is uncertain and challenge its own draft, then use risk tiering to decide how far to go.'
---

:::note[📌 Chapter Overview]
The previous chapter explained why AI gets things wrong. This one teaches you how to actually check. You will learn to cross-check claims against primary sources, verify numbers and citations item by item, turn the AI into an assistant that flags what it is unsure about, and use risk tiering to focus your effort where it matters. Fact-checking is not a lack of trust in AI — it is what lets you use it with confidence.
:::

## 5-1 Cross-checking and finding primary sources

The last chapter showed that AI can state wrong things confidently, and sketched the main kinds of errors. Now comes the practical question: **how do you actually check?** Fact-checking is not asking the AI the same question again. It means stepping outside the chat window and comparing a claim against evidence. This section covers two fundamentals: **cross-checking** and going to **primary sources**.

Why is one source not enough? Because a single source may itself be wrong, or may simply be copying someone else. If outlet A quotes a press release from B, and blog C retells A, it may look as if "three places say the same thing", when in fact there is only one piece of information behind all three. Real cross-checking requires at least **two independent sources** — different organisations, different authors, or different ways of gathering evidence — that point to the same conclusion.

Beyond independence, work as far upstream as you can. A **primary source** is the first-hand material closest to the fact itself: an original government statistics release, the text of a law, a full academic paper, a first-hand statement from the people involved, a contract or an invoice. By contrast, news retellings, blog summaries and AI-rewritten answers are second-hand or third-hand. The closer you get to the origin, the better you can see when, over what scope and under which definition a number was produced — and the less likely you are to be misled by a quote taken out of context.

| Source tier | Examples | Best used for | Watch out for |
| --- | --- | --- | --- |
| First-hand (primary source) | Official annual statistics, original legislation, full papers, contracts and invoices | The final basis for checking numbers, dates and quotations | Still confirm the release date, scope and definitions |
| Authoritative second-hand | Reputable media, professional associations, university research summaries | Getting context quickly and finding leads to primary sources | May simplify or drop conditions; go back to the original |
| General retelling | Blogs, social posts, reposted news | Seeing what claims are circulating and finding keywords | Often copy one another; not independent corroboration |
| AI-generated summary | Answers and digests from a conversational tool | Drafting and guessing likely document titles | Can fabricate sources; never the end point of a check |

In practice, follow three steps. First, break the answer into **individual checkable claims** (who, when, how much, where does it come from). Second, find a first source for the most important claim, and settle for nothing less than first-hand if you can get it. Third, find a second **independent** source and compare. If the two disagree, the difference usually lies in the time period, the scope or the definition — and that is exactly the qualification you should write into your conclusion.

:::tip[💡 Tip]
When you find a statistic, do not copy the number straight away. Check three things first: **the release date, the statistical scope, and how the denominator is calculated**. The same "30% growth" could compare one full year with another, or just the first half of a particular stretch of road with the same half the year before. One missing qualifier changes the whole meaning.
:::

:::warning[⚠️ Common mistakes]
A frequent misunderstanding is treating "two AIs both said so" as cross-checking. The same model, or two tools trained on the same material, agreeing only means they share the same training content; it does not mean the fact was independently verified. Likewise, finding the same news story reposted in two places is not two sources.
:::

:::example[📝 Example 1: Checking a statistic]
**Task**: An AI wrote in a draft presentation: "According to statistics, bicycle accidents in this city fell 30% last year." Show how to check this sentence with cross-checking and a primary source.

**Steps**:

1. Break out the checkable claims: the place is "this city", the time is "last year", the measure is "bicycle accidents", the change is "down 30%", and there is no source.
2. Find the first source, preferring first-hand: look on the city transport bureau or police website for last year's annual traffic accident report, and see whether the number exists and what its scope is.
3. Find a second independent source: check a road-safety association's annual report, or news that cites the same annual report, to see whether it gives the same number and the same conditions.
4. Compare definitions and limits: does "accident" include minor scrapes, only certain stretches of road, and which period is compared?

**Answer**: Suppose the original report says "in the second half of last year, accidents on bicycle-only lanes fell 30% compared with the same period the year before", and the second source cites the same report while adding "bicycle-only lanes only". Then the original sentence is missing two key qualifiers. A corrected version would be: "According to the city transport bureau's annual report, accidents on bicycle-only lanes in the second half of last year fell 30% compared with the same period the year before; this figure excludes ordinary roads and is not a full-year statistic." The value of checking is not just confirming a number, but restoring its context.
:::

:::example[📝 Example 2: Checking a "studies show" claim]
**Task**: The AI wrote: "Studies show that drinking coffee every day extends lifespan." You plan to put this in a health-education article. How should you check it?

**Steps**:

1. Break out the claim: there is a study (or studies) concluding a causal link between "drinking coffee daily" and "longer life".
2. Find the primary source: ask the AI or search for the paper yourself, confirming the journal, authors, year, sample size and study design, rather than trusting the four words "studies show".
3. Compare with an independent source: check a reputable health authority or another research team to see whether the conclusion agrees and whether there is contrary evidence.
4. Check whether the inference goes too far: an observational study can show correlation, but can rarely prove causation.

**Answer**: If the original paper followed 100,000 people and found that "moderate drinkers had a lower risk of death", it supports correlation, not the claim that "coffee makes people live longer". Another independent source might also point out that confounding factors such as smoking need to be ruled out. A safe rewrite is: "Some observational studies have found that moderate coffee consumption is associated with a lower risk of death, though more research is needed to clarify causality." That keeps the finding without turning correlation into causation.
:::

:::quiz[🧠 Quiz 5-1]
**1. Which pair best meets the requirement of "cross-checking"?**
- [x] A government statistical yearbook and an independent research institute's report both point to the same trend
- [ ] The same news story is reposted on two websites
- [ ] Asking the same AI twice and getting the same answer

> Explanation: Cross-checking needs at least two independent sources; reposts and repeated answers from the same model all trace back to one body of material, which is not independent verification.

**2. Which of the following is most clearly a "primary source"?**
- [x] The original statistical release published by the central competent authority
- [ ] A social post summarising that release
- [ ] An AI digest written from online material

> Explanation: A primary source is first-hand material closest to the fact itself; posts and AI digests are second- or third-hand and may already be simplified or distorted.

**3. Besides the number itself, what else should you confirm when you find a statistic?**
- [x] The release date, the statistical scope and the definition of the denominator
- [ ] How many likes the number gets on social media
- [ ] Whether a different font would look better

> Explanation: The same number means very different things under different times, scopes and denominators; confirming these three prevents taking it out of context.
:::

## 5-2 Checking numbers, dates, names and citations

When AI gets things wrong, the most dangerous part is often not a long argument but the details that look **precisely right**: a percentage, a year, a scholar's name, a bibliographic entry or a quotation. These details make the text feel "credible", yet they are also the most likely to be fabricated or misattributed. So verification should be **item by item**: treat each concrete claim as its own entry and check them one at a time, rather than skimming the whole paragraph and letting it pass.

| Detail type | Common error | How to check |
| --- | --- | --- |
| Numbers | Wrong unit, mixing percentage with percentage points, different base period, rounding distortion | Return to the original table and check numerator, denominator, unit and comparison period |
| Dates | Off by a year, treating the release date as the effective date, ignoring time zone or "as of" | Check the original date and scope on the official notice |
| Names and titles | Confusing namesakes, outdated job title, crediting a co-author as sole author | Check the person's or institution's official page and the period of employment |
| Citations and bibliographies | Fabricated title, page or publisher; a quotation that does not exist or has its meaning twisted | Find the original text, compare the quoted words verbatim and confirm the page |

A useful companion habit to item-by-item checking is to **ask the AI to mark what it is unsure about while it is still drafting**. For example, a prompt like this:

> Below is material I have compiled. Please answer only from this material. Beside every number, date, name and citation, mark either "source attached" or "to be confirmed"; where the material does not say something, do not fill it in yourself — write "not mentioned in the material". Finally, add a separate "list of items to check".

With that list, your job changes from hunting through a whole document to working through a checklist. One more warning: **a link is not proof of checking**. The AI may generate a URL that looks real but opens to a homepage, an unrelated page, or nowhere at all, so always click through and verify the content yourself.

:::tip[💡 Tip]
Make yourself a four-column checking table: **original wording｜check result｜source｜decision (keep / correct / delete)**. Fill in one row per item checked. It is hard to miss anything, and you will have a record explaining why you changed what you changed.
:::

:::warning[⚠️ Common mistakes]
Many people check only the biggest, most eye-catching number and let the small print in brackets, the footnotes and qualifiers like "compared with the same period last year" slip by. Others relax as soon as they see a literature link, without ever opening the original. **Errors often hide in those places: check details one by one, and open sources yourself.**
:::

:::example[📝 Example 1: Verifying a passage with data and a citation]
**Task**: The AI hands you this passage: "The share of the global remote-working population rose from 20% in 2019 to 60% in 2023; according to the Global Workplace Report, page 12, this shows companies have fully shifted to remote work." Check it item by item and give a corrected version.

**Steps**:

1. List the items to check: (1) 20% in 2019; (2) 60% in 2023; (3) the report title "Global Workplace Report"; (4) page 12; (5) the inference "companies have fully shifted".
2. Find the original report: search for its official full text and confirm the title, publisher and page numbers really exist.
3. Compare item by item: where do the two percentages appear, is the population "all workers" or "surveyed knowledge workers", and does the question ask about "actually working remotely" or "willing to keep working remotely"?
4. Check the inference: even if the share rose, does it support "companies have fully shifted"?

**Answer**: Suppose the original report says "among 3,000 surveyed knowledge workers, the share expressing willingness to continue hybrid work rose from 20% to 60%", and the passage is on page 48, not page 12. Then at least three things must change: the population is not "the global remote-working population", the figure measures "willingness" rather than "actual practice", and the page number is wrong; "fully shifted" is an over-inference. Rewrite it as: "According to the Global Workplace Report's survey of 3,000 knowledge workers, the share willing to maintain hybrid work rose from 20% in 2019 to 60% in 2023 (page 48); this reflects respondents' willingness, not a full shift to remote work across all companies."
:::

:::example[📝 Example 2: Checking a name, a book and a quotation]
**Task**: A draft reads: "The late economist Richard Miller argued in his 2021 book The Roots of Prosperity that 'growth comes from consumption', and has been cited by many scholars." Design the checking steps.

**Steps**:

1. Name and status: confirm the scholar really existed, whether they are deceased, and their institution, ruling out namesakes.
2. Bibliography: check that the title, author, publisher and year match, and that the book really was published in 2021.
3. Quotation: find the original text and compare "growth comes from consumption" word for word — is it really the original sentence, a retelling by someone else, or even the opposite of what the author meant?
4. "Cited by many scholars": this claim itself needs evidence; do not skip it just because it sounds vague.

**Answer**: Checking item by item might reveal that the book was actually published in 2018, that it argues "growth comes from productivity" rather than "consumption", and that "the late" is out of date. At that point you cannot just fix one year — you must rewrite the whole sentence and delete the unverifiable "cited by many scholars". Unsupported flourishes in the original are better left out than kept to masquerade as facts.
:::

:::quiz[🧠 Quiz 5-2]
**1. Which of the following is best handled by "item-by-item checking"?**
- [x] The percentages, years, names and page numbers in a passage
- [ ] Whether the layout of a passage is attractive
- [ ] Whether the tone of a passage is gentle

> Explanation: Concrete details are the easiest to fabricate or misplace and should be broken into individual entries and compared with original material; layout and tone are not objects of fact-checking.

**2. The AI includes a source link in its answer. What should you do?**
- [x] Click through yourself and confirm the page really supports the claim
- [ ] Treat the presence of a link as proof the check is done
- [ ] Just check that the domain looks official

> Explanation: The AI can fabricate a URL or point it to an unrelated page. A link is only a lead, not evidence, and must be verified in person.

**3. What is the main benefit of asking the AI to mark "to be confirmed" in a draft?**
- [x] It makes uncertain content visible so you can concentrate your checking on those items
- [ ] It means the AI will never make a mistake again
- [ ] It automatically makes the text shorter

> Explanation: Marking "to be confirmed" cannot guarantee accuracy, but it surfaces the risk points and turns checking from a full-text search into working through a checklist.
:::

## 5-3 Asking the AI to help you verify

The first two sections stressed checking against the outside world, but the AI can also serve as a **verification assistant** and save you a lot of effort. The key is to keep roles clear: the AI is good at **finding leads, flagging doubts, listing items and playing devil's advocate**, while the final step of deciding that a statement is true still belongs to you. Here are four ways to fold it into your workflow.

The first is **asking for the basis**: tell it to attach a source or line of reasoning to each main claim, and to say plainly when it has none. The second is **flagging uncertainty**: ask it to mark shaky sentences as "to be confirmed" or "I am not sure", reducing the temptation to pad the answer with guesses. The third is **rephrasing the question**: change the wording or the role, or turn "introduce X" into "judge whether this claim about X holds, and give your reasons", then see whether it contradicts itself. The fourth is **self-challenge**: ask it to act as a strict fact-checker or an opponent and actively pick out the most questionable parts of its own draft.

| Method | How to phrase the prompt | When to use it | Limitation |
| --- | --- | --- | --- |
| Ask for the basis | "List the basis for each claim; say plainly if you cannot find a source" | Right after receiving a long answer, to sort what matters | It may invent plausible-sounding reasons for a wrong claim |
| Flag uncertainty | "Mark anything uncertain as 'to be confirmed'; do not guess" | During drafting, to circle risk points early | A mark does not mean there are no errors elsewhere |
| Rephrase the question | "Skip the introduction; judge whether this sentence holds and give two reasons" | When you doubt a claim and want a different angle | Asking the same model again is not cross-checking |
| Self-challenge | "Play a fact-checker and find the three most doubtful parts of this passage" | Before finalising, to catch anything missed | It often spots only surface issues; deeper errors still need outside checking |

It is worth keeping one sentence in mind: **"asking the AI to verify" is not "letting the AI stamp its own work as approved"**. When it reviews its own earlier answer, it tends to defend what it said before; treating its "I checked, it is fine" as a final guarantee is the most dangerous shortcut. Its output must be compared with the outside sources from sections 5-1 and 5-2 before the check is genuinely complete.

:::tip[💡 Tip]
When asking the AI to verify, instead of requesting a free-form commentary, specify a table: "Mark each sentence as 'confirmed / needs checking / cannot confirm', and write in the needs-checking column what kind of evidence is required." Structured output is easier to read and easier to turn into your own checking list.
:::

:::warning[⚠️ Common mistakes]
Some people treat "I asked the AI twice and both times it said the same thing" as a finished check. Rephrasing to the same model still draws on the same internal knowledge, and it can repeat the same mistake in different words. To test a fact, **you eventually have to step outside the chat window** and find an independent or primary source.
:::

:::example[📝 Example 1: Getting the AI to list items to check]
**Task**: An wrote a company profile for the website and wants the AI to flag which parts need checking first. Demonstrate the prompt and the follow-up.

**Steps**:

1. Paste the text to check and constrain it: "judge only from this text, do not add outside facts yourself".
2. Specify the output format: mark each sentence "confirmed / needs checking / cannot confirm", with a reason for anything needing checking.
3. Ask for a separate "list of items to check", ordered by importance.
4. Take over as the human: verify each item on the list against official documents, financial reports or the people concerned.

**Answer**: The prompt could read: "Below is a company profile I wrote. Based only on this text, use a table to mark each sentence 'confirmed / needs checking / cannot confirm': confirmed means internally consistent and involving no outside fact; anything stating a founding year, headcount, product certification or award must be marked 'needs checking', with the kind of evidence needed. Finally, add a separate list of items to check, ordered by importance." When the AI replies, An finds that sentences such as "founded in 1998" and "ISO 27001 certified" are flagged, then requests documents from HR and quality control to confirm each one before publishing.
:::

:::example[📝 Example 2: Asking the AI to challenge a set of marketing numbers]
**Task**: A marketing plan says "conversion rose 45% last quarter, mainly thanks to the new ad creative, and is expected to double again next quarter". Show how to ask the AI to play fact-checker and find the flaws.

**Steps**:

1. Assign the role and task clearly: "Play a strict fact-checker; do not agree with my conclusion."
2. Ask it to point out doubts: "Find the three parts most likely to be wrong or unsupported, and say what evidence each would need."
3. Ask for alternative explanations: "Besides my explanation, what else could account for the rise in conversion?"
4. Go back to the original reports yourself for each point, rather than accepting the AI's judgement outright.

**Answer**: The prompt could be: "Play a strict fact-checker. For the claim below, find the three most doubtful parts and state what evidence each would need; also give at least two alternative explanations." The AI is likely to point out: "What is the base period for the 45%? Could seasonality or a promotion be involved? Was there an A/B comparison behind 'mainly thanks to the new creative'? 'Double again' is a forecast, not a fact." Such questions break a vague optimism into verifiable items, and the human still confirms each one against last quarter's reports and experiment logs.
:::

:::quiz[🧠 Quiz 5-3]
**1. What is the main purpose of asking the AI to "list the basis for each claim"?**
- [x] To expose claims with no source so you can focus your checking on them
- [ ] To turn the AI into an infallible authority
- [ ] To make the answer shorter

> Explanation: Asking for the basis makes the AI lay out its evidence chain, so claims without a source become visible; the AI can still be wrong, so this does not replace outside checking.

**2. You ask the same AI the same thing in a different way twice and get the same answer. What does that mean?**
- [x] It may simply be repeating the same error from the same internal knowledge, which is not cross-checking
- [ ] Independent-source cross-checking has been completed
- [ ] The answer must be right

> Explanation: Rephrasing does not change the underlying material the model draws on; verifying a fact still requires stepping outside the chat window to find an independent source.

**3. Which prompt best gets the AI to spot flaws in your own draft?**
- [x] "Play a strict fact-checker, find the three most doubtful parts of this passage, and say what evidence is needed"
- [ ] "Confirm that everything I wrote is correct"
- [ ] "Say it with more confidence"

> Explanation: Assigning an opposing role and asking for specific doubts plus required evidence prompts it to find faults; "confirm everything I wrote is right" only invites agreement.
:::

## 5-4 Risk tiering: how far is far enough?

By now you may be wondering: does every single sentence need two or three sources? Of course not, and doing so would be inefficient. **Risk tiering** answers the question "how far is far enough?": first estimate "if this is wrong, how serious are the consequences, how many people will see it, and could it go stale?", then decide how much checking effort to invest.

Three questions help you judge: **One, what happens if it is wrong?** A quiet chuckle, or an impact on health, finances, rights or reputation? **Two, who will see it, and how many?** A personal memo, an internal discussion, or a public post and a formal report? **Three, could it expire or touch a sensitive field?** Laws, share prices, medicine and current affairs are highly time-sensitive; the newer the information, the more it needs checking.

| Risk tier | Criteria | Common examples | Checking intensity | Suggested record |
| --- | --- | --- | --- | --- |
| Low | Little harm if wrong, seen only by you or a few people, not time-sensitive | Gathering invitations, internal memos, title brainstorming | Skim and let it pass; spot-check one item if needed | No special record needed |
| Medium | Affects others' judgement or outward image, but can be corrected | Client decks, department reports, public blog posts | Spot-check key numbers and citations against at least one independent source | Note which items were checked and when |
| High | Real harm if wrong, or involves personal safety, money, law or public statements | Medication and health advice, investment information, regulatory notices, website statements | Check every item against primary sources; consult a professional if needed | Keep a full checking table and sources |

Tiering is not about "checking less" to save trouble — it is about **concentrating limited time on the high-risk parts**. Within one document, a headline and adjectives may be low-risk and pass quickly, while the financial figures and legal citations in the middle may need checking item by item back to the original notice. Tiering makes that distinction obvious: tighten where it counts, and stop agonising where it does not.

:::tip[💡 Tip]
When you are unsure of the tier, move up one level to be safe, and jot down "checked / not checked" plus the checking date in the document or your notes. If someone later asks where a figure came from, you will immediately know what is backed up and what you never got around to verifying.
:::

:::warning[⚠️ Common mistakes]
Avoid two extremes: first, "it is only for internal use, so no need to check" — internal documents often become external decks or influence real decisions; second, "since we are checking anyway, check everything", down to the weather and punctuation, which crowds out the key numbers that truly matter. **Tier by consequences, not by word count or mood.**
:::

:::example[📝 Example 1: Tiering three tasks and setting checking intensity]
**Task**: Mei has three things today: (1) a lunch invitation for colleagues; (2) an industry-data deck for a client; (3) a notice for the website stating "the city's tap water meets national standards". Tier each and set the checking intensity.

**Steps**:

1. Apply the three questions: what happens if wrong? Who sees it? Does it involve time sensitivity or a sensitive field?
2. (1) Lunch invitation: at worst you change the time, seen only by colleagues, not time-sensitive → low risk.
3. (2) Client deck: a wrong number harms professional credibility and decisions, outward-facing but correctable → medium risk.
4. (3) Water notice: involves public safety and regulation, public and may affect many residents → high risk.
5. Match checking actions and records to each tier.

**Answer**: (1) Low risk: skim the time and place and let it pass; no source check needed. (2) Medium risk: spot-check market size, growth rates and cited reports one by one, compare against at least one independent source, and note the checking date. (3) High risk: check every item against the authority's latest original water-quality release, the applicable national standard number and its effective date, confirm with the water or legal department if needed, and keep a full checking record with source links. Concentrating effort on (3) is the whole point of tiering.
:::

:::example[📝 Example 2: Making a tiered checking plan for a monthly report]
**Task**: An must send a monthly operations report to a manager. It contains revenue figures, market trends, regulatory updates and a closing recommendation. Plan a tiered check.

**Steps**:

1. Break the report into individual items and label each with a risk tier.
2. Revenue and cost figures: directly affect decisions → high risk, check every item against the original reports in the finance system.
3. Regulatory updates: involve compliance and timeliness → high risk, check the original authority notice and its effective date.
4. Market trends and citations: affect judgement but cause no direct harm → medium risk, spot-check two or three key figures and find an independent source.
5. Adjectives and layout in the closing recommendation: low risk, let them pass.

**Answer**: The plan is: handle the two high-risk items first (financial reports and original legislation), then spot-check the medium-risk market data, and finally skim the low-risk text as a whole. Attach a short table on the last page listing "items checked／sources／dates" so the manager knows which figures have been reviewed and which trend references were compiled by AI. This protects what matters without getting bogged down in trivia.
:::

:::quiz[🧠 Quiz 5-4]
**1. Which factor is least relevant when deciding the risk tier of a piece of content?**
- [x] How many adjectives the passage uses
- [ ] What consequences an error would have
- [ ] Whether it involves time sensitivity or a sensitive field

> Explanation: Risk tiering looks at substantive impact such as consequences, audience and timeliness, not at flourish or the number of adjectives.

**2. Which task most needs "checking every item against primary sources, consulting a professional if needed"?**
- [x] Publicly posted medication and health advice
- [ ] A lunch invitation for colleagues
- [ ] Brainstorming a chapter title

> Explanation: Involving personal health and public distribution, an error causes serious harm, so it is high risk and requires primary sources and professional confirmation.

**3. When you are unsure which tier something belongs to, what is the safer approach?**
- [x] Move up one tier and note "checked / not checked" plus the date
- [ ] Treat it as low risk and let it pass
- [ ] Simply delete everything

> Explanation: Moving up a tier when unsure avoids underestimating risk, and a checking record makes later review easy — balancing safety and efficiency.
:::

:::try[🧪 Try it]
Take an answer the AI just gave you. Using the four-column checking table from 5-2 (original wording｜check result｜source｜decision), list every number, date, name and citation, actually check at least two of them, and note whether each source you used was first-hand or second-hand.
:::

:::challenge[🔥 Challenge]
Pick a document you genuinely need to deliver soon (a report, deck or notice). Label each paragraph low, medium or high risk, then complete the checks according to those tiers. Finally reflect on one question: **was there any place you almost let pass, only to find later that it needed checking?** Write that place down — it is the blind spot you should watch most carefully next time.
:::

:::key[🔑 Key terms]
**Cross-checking**: comparing one claim against at least two independent sources. **Primary source**: first-hand material closest to the fact, such as an official release, original legislation or a full paper. **Independent source**: a source from a different organisation or method of gathering evidence, not copying another. **Item-by-item checking**: breaking each concrete detail into its own entry and verifying it separately. **To be confirmed**: a marker the AI uses to flag content it is unsure about. **Risk tiering**: deciding checking intensity by consequences, audience and timeliness. **Review / gatekeeping**: the human's final check on content before delivery.
:::

:::exam[🏆 Chapter 5 exam]
**1. What is the biggest difference between fact-checking and "asking the AI once more"?**
- [x] Fact-checking steps outside the chat window and compares the claim with external evidence
- [ ] Fact-checking means phrasing the prompt more politely
- [ ] Fact-checking makes the AI automatically smarter

> Explanation: Asking again just circles within the same internal knowledge; checking requires obtaining external, ideally independent and first-hand, evidence to compare against.

**2. Why might "three websites all say so" still not count as cross-checking?**
- [x] Because they may all be copying the same original material and are not independent
- [ ] Because there must be more than five websites
- [ ] Because nothing online can be trusted

> Explanation: What matters is independence, not quantity; no matter how many copies of one source you find, there is still only one piece of evidence behind them.

**3. Which is most suitable as a primary source for checking a statistic?**
- [x] The original statistical release and tables published by the competent authority
- [ ] Comments on a news post retelling the number
- [ ] An AI summary of that news post

> Explanation: The original release includes full definitions and tables, letting you see the numerator, denominator and time span covered — the most reliable first-hand basis.

**4. Besides the source, what else should you confirm when you find "growth of 30%"?**
- [x] The release date, statistical scope and comparison base period
- [ ] The number of characters in the sentence
- [ ] The font the author used

> Explanation: The same percentage means completely different things under different periods, scopes and base periods; confirming these three allows a correct reading.

**5. Which detail is most likely to be fabricated by AI yet look "credible"?**
- [x] A specific percentage, year, name or bibliographic page number
- [ ] A sentence admitting uncertainty
- [ ] An "I don't know" answer

> Explanation: Precise details create a sense of credibility, yet they are exactly where hallucinations most often occur — which is why they must be checked item by item.

**6. The AI includes a literature link in its answer. What is the right way to handle it?**
- [x] Click through and confirm the page content really supports the claim
- [ ] Take the presence of a link as proof the check is done
- [ ] Only check whether the domain looks familiar

> Explanation: The AI can fabricate a URL or link to an unrelated page; a link is only a lead, and the content must be verified in person.

**7. Which prompt best prompts the AI to flag what it is unsure about?**
- [x] "Mark anything uncertain as 'to be confirmed'; do not fill in what the material does not mention"
- [ ] "Make everything sound more certain"
- [ ] "Make it sound as if it were true"

> Explanation: Explicitly asking for "to be confirmed" marks and forbidding invention surfaces the risk points; the other options only hide uncertainty.

**8. "Ask the AI to play a fact-checker and find the three most doubtful parts" is an example of which method?**
- [x] Self-challenge (playing the opponent)
- [ ] Cross-checking
- [ ] Finding a primary source

> Explanation: Getting the AI to pick faults in its own draft is self-challenge; cross-checking and consulting primary sources must still happen outside the chat window.

**9. What are the three main factors in "risk tiering"?**
- [x] Severity of consequences, audience reach, timeliness
- [ ] Word count, paragraph count, punctuation count
- [ ] Author's age, posting time, font size

> Explanation: What happens if wrong, who sees it and whether it can go stale determine how much checking effort to invest, regardless of form.

**10. What checking intensity suits a publicly posted health and regulatory notice?**
- [x] High risk: check every item against primary sources, consult a professional if needed, and keep a checking record
- [ ] Low risk: skim and let it pass
- [ ] Medium risk: spot-check a single number

> Explanation: Involving personal safety and regulation with public distribution, an error causes serious harm, so it is high risk and requires primary sources plus professional review.
:::
