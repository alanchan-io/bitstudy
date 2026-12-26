---
title: 'Verifying I: Why AI Gets Things Wrong'
order: 4
level: 2
minutes: 20
summary: 'Understand four roots of AI errors: hallucinations from fluent completion, limits imposed by training-data cutoffs, sources and bias in the data and the authoritative tone, and a map of five common error types—fabricated facts, wrong numbers, fake citations, outdated information, and misunderstood intent—so you can spot risk before shipping an answer.'
---

:::note[📌 Chapter Overview]
The last chapter taught you how to ask clearly. But even a perfectly clear request can get a fluent, polished, and completely wrong answer. This chapter explains *why* AI gets things wrong: confident fabrication, blind spots around recent events, and bias in the material it learned from. It ends with a map of the common error types. Once you recognise what an error looks like, you can verify it properly in the next chapter.
:::

## 4-1 Hallucination: Being Confidently Wrong

A **hallucination** happens when AI writes something that does not exist or is simply incorrect, yet states it with complete confidence. What makes it so convincing is rarely that it is absurd; it is that **it looks true**. The sentences flow, the formatting is tidy, the tone is assured, and there may even be an author, a year, and a page number.

To see why this happens, look at how a conversational AI produces text. In broad terms, it predicts the most plausible next token based on everything that came before, then repeats the process step by step. It is good at **fluent completion**, not **fact-checking**. When its training data covers the topic, the continuation is often accurate. When the data is missing—or you ask about a detail it has never seen—it still keeps completing, producing whatever looks most like an answer instead of stopping to say "I don't know."

Suppose you ask it to "list three books on the urban heat-island effect, with publication years and publishers." It may produce three titles, but one is stitched together from two real books, another is off by five years, and the publisher is invented to match the name. The whole passage reads flawlessly, yet every item falls apart under scrutiny. This is not deliberate lying; the system simply has no built-in step that asks, "Does this actually exist?"

One especially treacherous pattern: **the more you demand certainty and precise numbers, the more eagerly it supplies convincing fake details**. Conversely, phrases like "I'm not sure," "not mentioned in the source," or "you should verify this" are signs of honesty, not weakness.

| Dimension | Looks convincing (typical of hallucination) | What checking reveals |
| --- | --- | --- |
| Bibliographic citation | Author, title, year, publisher all present | Title is stitched together or author–title pairing is wrong |
| Legal provision | Quotes "Article X" with plausible wording | The article number does not exist, or text comes from another law |
| Statistical claim | "According to a report, growth reached 37%" | The report does not exist, or the figure was made up |
| Biography | Detailed education and award history | Two people with the same name have been merged |
| Web link | A tidy, official-looking URL | The link is broken or points to an unrelated page |

:::tip[💡 Tip]
Whenever you see a strikingly specific detail with no source, treat it as unverified until proven otherwise. Author names, years, article numbers, percentages, and URLs are the five most commonly fabricated items—flag them as you read and check them one by one rather than copying the whole block.
:::

:::warning[⚠️ Common mistakes]
The most dangerous thought is, "It sounds so sure, so it's probably right." **Confidence of tone has no connection to accuracy.** Another common mistake is asking the same model the same question three times and treating matching answers as confirmation; the same generation logic will very likely reproduce the same error three times.
:::

:::example[📝 Example 1: Spotting a fabricated citation]
**Question**: An AI-generated book report states: "Chen (2021), in *Urban Green Space and Resident Health*, notes that every 10% increase in green coverage lowers residents' chronic-disease risk by 18% (see p. 42)." Identify what looks suspicious and explain what to do.

**Steps**:

1. Extract the checkable specifics: author Chen, year 2021, article title, the figures 10% and 18%, and page 42.
2. Assess each for risk: only a surname is given; no journal or publisher is named; the exact percentages have no cited data source; a precise page number appears without an identifiable work.
3. Recognise the pattern: "overly specific yet unsourced" is the fingerprint of a hallucination.
4. Act: do not put it in the report. Search an academic database or library catalogue to confirm whether the article exists and whether the numbers come from it.

**Answer**: At least four red flags—a surname-only author, no publication venue, exact figures with no data source, and a page number with no traceable document. Mark the passage "to verify," check it against the primary source, and delete it entirely if you cannot find it. Do not keep it merely because the sentence reads smoothly.
:::

:::example[📝 Example 2: Making a fabrication-prone request safer]
**Question**: Ana wants to learn about an unfamiliar field and asks, "List five well-known scholars of ecopsychology and their major works." Why does this wording invite hallucination, and how should it be revised?

**Steps**:

1. Diagnose: the request asks for highly specific name-to-work pairings, gives no source material, and does not ask the AI to flag uncertainty—in effect inviting free completion.
2. Revision A: narrow the scope and ask for a confidence signal, e.g., "List only the two you are highly confident about, and state how confident you are for each."
3. Revision B: supply the basis yourself—paste a reading list or handout, then ask, "Using only this material, list the scholars and their works; write 'not mentioned' where the material is silent."

**Answer**: The original wording invites the model to produce whatever looks most like a list. Revise it to "answer only from the material below and flag anything uncertain," or require checkable sources, to sharply reduce room for invention. Even then, spot-check at least one or two entries.
:::

:::quiz[🧠 Quiz 4-1]
**1. Which best describes a hallucination?**
- [x] AI confidently producing information that does not exist or is wrong
- [ ] AI deliberately spreading misinformation
- [ ] AI outputting gibberish because of a crash

> Explanation: Hallucination comes from fluent completion, not deliberate deception or a system failure; its hallmark is a confident tone paired with content that may not exist.

**2. Which signal most strongly suggests a citation is fabricated?**
- [x] Author, year, and page number are all specific, yet no verifiable source is given
- [ ] The sentence is fairly long
- [ ] The passage uses a table

> Explanation: Overly specific details with no traceable source are the classic fingerprint of hallucination; length and formatting are not evidence either way.

**3. What does it mean if the same model gives the same answer three times to the same question?**
- [x] It may simply be reproducing the same error three times—this is not verification
- [ ] The answer has been confirmed correct
- [ ] The model is now connected to a database

> Explanation: Identical generation logic tends to produce identical content, so consistency is not accuracy. Real verification requires independent sources.
:::

## 4-2 Recency and Training Data

Besides invention, a second common source of error is **time**. Most conversational tools base their knowledge on text seen during training, and that material has a **knowledge cutoff**. News after that date, newly announced policies, recently launched products, and revised regulations may never have entered the model at all. If the tool also lacks web search, it literally cannot know them.

One distinction is easy to miss: **"not knowing" and "knowing outdated information" are different things.** Suppose a subsidy programme changed its eligibility this year. The AI remembers the old rules, so when you ask "Can I still apply this year?", it may calmly answer using the old rules, sounding just as certain as if they were current. It is not admitting "I don't know this year's rules"; it is serving stale information as though it were up to date—an error that is harder to catch than a plain "I don't know."

| Type of question | Sensitivity to recency | Why, and what to do |
| --- | --- | --- |
| General concepts (e.g., what is inflation) | Low | Stable ideas, though definitions can evolve |
| Historical events and classic literature | Low | Relatively fixed facts with abundant sources |
| This year's regulations, tax brackets, subsidies | High | Frequently revised; check the official latest announcement |
| Today's news, share prices, match results | Very high | Requires live data; use web search or a reliable outlet |
| A company's current executives or product specs | High | Personnel and specs change quickly; check the official site |
| Software versions and interface steps | Medium to high | Frequent updates; match against the version you actually use |

The simplest way to tell whether a tool can handle time-sensitive questions is to check whether it offers **explicit search or cited sources** and shows a data-update date. If not, treat it as an assistant that has read old books: excellent for organising concepts, drafting, and structuring, but not a source for the latest facts.

Also remember the question of **coverage**, not just age. However new a model is, it may never have read your company's meeting notes, a niche professional book, or a project document. That material is not "too old"—it is simply **absent from its knowledge**. So when an answer depends on a specific file you hold, paste the file into the conversation rather than expecting the model to know it.

:::tip[💡 Tip]
Ask directly in your prompt: "What is your knowledge cutoff for this topic, and should I provide up-to-date material?" to gauge its time boundary roughly. Then paste the official notice or latest document and say "answer only from this material," so you get both its organising ability and your current information.
:::

:::warning[⚠️ Common mistakes]
Assuming "a newer model = automatically up to date." A new version does not mean it is online, nor that it has your file; **access to current data depends on web connection or material you supply, not the version number**. Another mistake is treating impressive-looking old data as current rules, especially for tax, medical, and legal topics that get revised.
:::

:::example[📝 Example 1: Deciding which questions need a live check]
**Question**: Ben wants to use one AI assistant for four tasks: (A) explain "opportunity cost"; (B) look up this year's latest income-tax brackets; (C) summarise the main ideas of an eighteenth-century philosopher; (D) confirm tomorrow's high-speed rail timetable. Which need a live check, and why?

**Steps**:

1. For each, ask whether the information changes over time: A is a stable concept, C is historical fact, while B and D can change by year or by day.
2. Check whether it falls after the knowledge cutoff: "this year" in B and "tomorrow" in D are almost certainly beyond it.
3. Assign priority: B and D are high-recency and require official sources; A and C can be AI-assisted with light spot-checking.

**Answer**: B and D need a live check. Tax brackets may be revised annually, so consult the latest notice from the tax authority; tomorrow's rail timetable is day-of operational data, so consult the rail operator's official schedule. A and C are stable knowledge that can be checked lightly after AI summarises them.
:::

:::example[📝 Example 2: Stale information disguised as current]
**Question**: Ben asks AI, "How many days of annual leave does our company currently give?" It replies, "According to the company's 2022 employee handbook, annual leave is 10 days." What is wrong, and what should Ben do?

**Steps**:

1. Notice the self-limiting phrase "according to the 2022 handbook"—it already reveals the staleness.
2. Compare the question's "currently" with the answer's "2022"; the policy may have been revised.
3. Act: ask HR for the current version, or paste the latest handbook into the chat and request "answer only from this current document."

**Answer**: The problem is answering a "currently" question with old-year data. If Ben reads only "10 days," he may easily mistake it for the present policy. He should confirm the date of the source and either hand the latest handbook to the AI or check directly with HR, rather than quoting 2022 content.
:::

:::quiz[🧠 Quiz 4-2]
**1. What is a "knowledge cutoff"?**
- [x] The upper time limit of the data the model was trained on, after which events may be unknown to it
- [ ] The point where a conversation is automatically cleared for length
- [ ] The date a subscription must be renewed

> Explanation: A cutoff is the time boundary of training data; news, regulations, and products after it usually fall outside what the model knows unless it can search or you supply the data.

**2. Which question most needs a live check?**
- [x] The eligibility rules for a housing subsidy announced this week
- [ ] Explaining the law of supply and demand
- [ ] Summarising the themes of a nineteenth-century novel

> Explanation: A just-announced subsidy rule is post-cutoff and changeable, requiring the official latest notice; the other two are stable knowledge.

**3. AI uses a 2022 rule to answer a question about "current rules." Which error is closest?**
- [x] Presenting outdated information as current
- [ ] Fabricating a provision that never existed
- [ ] Misreading the user's language

> Explanation: This is staleness rather than pure invention. Because the information was once real, it is especially easy to trust—so always check the date.
:::

## 4-3 Sources and Bias

The third root lies not in time but in **material and posture**. An AI's knowledge comes from vast quantities of human writing: books, web pages, forums, news, and documents. That material is already skewed—which languages dominate, which viewpoints get endlessly reposted, which groups are richly described, and which are ignored all shape what the model learns and how it tends to answer.

One common effect is **majority-view bias**: the most-discussed position on the web has a larger share of the training data, so answers drift toward the mainstream and the safe middle, sometimes mistaking "most often mentioned" for "most correct." Pair that with the **authoritative tone**—smooth, orderly, and free of hedging—and even a single school of thought can read like settled fact. Together they make it easy to take a one-sided view for an objective truth.

| Bias type | How it may show up | What the reader should do |
| --- | --- | --- |
| Majority-view bias | Only the mainstream stance, with reasonable minority positions omitted | Ask, "What contrary or alternative views exist?" |
| Language and cultural skew | Examples favour English-speaking or specific regional settings | Request examples from other cultures or your locality |
| Stereotyping | Labels applied to a whole group when describing them | Point it out and ask for neutral, specific wording |
| Source bias | Preference for easy-to-fetch, high-visibility material | Ask for the basis and check the primary source yourself |
| Authoritative tone | Confident delivery of a contested claim | Ask it to mark "what is agreed vs. still debated" |

An important nuance: **bias does not mean the answer is necessarily wrong**; more often it means "only one side of the story is told" or "a particular frame is treated as self-evident." Ask "Why don't young people buy homes?" and the AI may list "low income, high prices" while omitting that some choose renting for flexibility or investment reasons, and without saying which perspective the claim comes from. Nothing may be factually false, yet the picture is incomplete.

The remedy is to **turn a single narrative into a balanced comparison**: ask for arguments on both sides, the positions of different schools or stakeholders, and which claims have consensus versus ongoing debate, then decide for yourself. AI is not a neutral arbiter; it is more like an assistant who has read widely but within a particular collection of sources.

:::tip[💡 Tip]
Add a line such as "List at least two opposing views with their respective grounds," or "State the situations in which this claim would not hold," to quickly break open one-sided packaging and reveal the boundaries of the argument.
:::

:::warning[⚠️ Common mistakes]
Mistaking "well-organised and confident" for "objective and neutral." **Clear layout and an authoritative voice are style, not a guarantee.** Especially for value judgements, policy evaluations, and descriptions of groups, do not let one AI response set the frame; actively request the opposing side before deciding.
:::

:::example[📝 Example 1: Finding a one-sided view]
**Question**: Ana asks, "What impact does remote work have on companies?" AI replies, "Remote work lowers office costs and boosts flexibility and productivity; it is the inevitable trend for modern business." Identify the bias and write a follow-up that draws out multiple perspectives.

**Steps**:

1. Identify the stance: only benefits are listed and "inevitable trend" settles the conclusion—clearly pro-remote.
2. Fill in what was left out: collaboration overhead, onboarding junior staff, security and isolation, and roles unsuited to remote work.
3. Design the follow-up: request both pros and cons plus the conditions under which each applies.

**Answer**: The bias is presenting only the pro-remote view and dressing a value judgement up as an inevitable fact. Follow up with: "Now list three drawbacks or risks of remote work for companies, and explain in which industries or roles those drawbacks outweigh the benefits." That gives you the full picture.
:::

:::example[📝 Example 2: Rewriting a stereotyped statement]
**Question**: A draft reads, "Young people generally lack patience and are unsuited to projects requiring long-term commitment." Explain the problem and show how to ask AI to fix it.

**Steps**:

1. Name the issue: it draws a conclusion about an entire age group with a label; "generally" and "unsuited" have no evidence.
2. Turn it into something testable: replace group labels with concrete experience, habits, or process design.
3. Give the correction instruction: remove the group label and ask for neutral, specific, verifiable wording.

**Answer**: Instruct the AI: "Remove the generalised label about an age group and rewrite neutrally; if there is real supporting evidence, restate it as a concrete, checkable condition (e.g., 'team members lacking project-management experience') and cite the source." It might become: "Members new to a project who lack staged milestones and a mentor may lose rhythm on long-term tasks." Less discriminatory and more informative.
:::

:::quiz[🧠 Quiz 4-3]
**1. Why do AI answers tend to favour majority views?**
- [x] Frequently reposted mainstream claims make up a larger share of the training data
- [ ] AI is configured to suppress minority opinions
- [ ] Because the majority view is always more correct

> Explanation: This is a result of data distribution, not deliberate intent, and it does not mean the majority is right—so actively ask for opposing views.

**2. Does a confident, well-organised tone guarantee an objective, neutral answer?**
- [x] No; it is a writing style and says nothing about neutrality
- [ ] Yes; the more orderly, the more objective
- [ ] Yes, but only in English answers

> Explanation: Authority is a stylistic feature; even a contested single viewpoint can be stated very confidently. You must verify and compare independently.

**3. What is the most effective follow-up to avoid seeing only one viewpoint?**
- [x] Ask for at least two opposing views with their respective grounds
- [ ] Ask it to sound more certain
- [ ] Ask it to cut the length in half

> Explanation: Requesting a balanced comparison reveals the limits of an argument; more certainty or brevity only reinforces the single narrative.
:::

## 4-4 A Map of Common Error Types

Putting the first three sections together, AI errors fall into five types, forming a handy "error map" for quick reference. Recognising each type tells you which action will catch it, instead of vaguely feeling that "something seems off."

Type one is **fabricated facts**: people, events, books, or regulations that do not exist, written as though they do. Type two is **wrong numbers**: figures, years, percentages, or amounts miscalculated or attached to the wrong subject—sometimes the number is real but applied to the wrong thing. Type three is **fake citations**: nonexistent papers, links, or article numbers, or a real citation attached to the wrong sentence. Type four is **outdated information**: once correct, now invalid, such as old rules, old specs, or former office-holders. Type five is **misunderstood intent**: the AI misreads your question, takes a negation for an affirmation, confuses two similar terms, or simply answers something else.

| Error type | Typical appearance | One concrete checking action |
| --- | --- | --- |
| Fabricated fact | Specific names, events, or titles that cannot be found | Search the key proper noun in a primary source or search engine to confirm existence |
| Wrong number | Precise percentages, amounts, or years that do not match | Compare each figure against the source data and recalculate it yourself |
| Fake citation | A paper, URL, or article number that looks legitimate but won't open | Open or look up the citation and verify author, title, and source |
| Outdated information | Old-year rules answering a "currently" question | Check the date and consult the latest official announcement |
| Misunderstood intent | Fluent answer that doesn't address the actual question | Rephrase and re-ask, or have it restate your question first |

These types are not mutually exclusive; one ordinary-looking paragraph can contain several at once. "According to a 2020 report, the company's market share reached 42%" may simultaneously be a **fake citation** (the report doesn't exist), a **wrong number** (the figure was invented), and **outdated information** (even if real, it is long stale). So do not check only one thing: first confirm it exists, then confirm the number, then confirm the date.

One guiding principle to take away: **the more specific, consequential, and hard to verify a claim is, the more effort it deserves.** A bit of wording polish or a summary of a concept you already know carries far less risk. Directing your attention where it actually matters is efficient verification, not indiscriminate suspicion.

:::tip[💡 Tip]
After getting an answer, run a quick "three looks": look for specific facts and numbers, look for citations and dates, and look for whether it actually answered your question. If any item looks doubtful, pick a matching action from the table above—no need to re-check every word from scratch.
:::

:::warning[⚠️ Common mistakes]
Letting "the whole thing reads smoothly" be your release valve is verification's biggest enemy. The opposite extreme is over-tensing over every sentence and re-checking even a bit of light editing, which wastes time. **Effective verification is proportionate to risk**—neither blanket trust nor blanket distrust.
:::

:::example[📝 Example 1: Pairing each error type with a checking action]
**Question**: Assign one concrete, executable checking action to each of the five types: fabricated facts, wrong numbers, fake citations, outdated information, and misunderstood intent.

**Steps**:

1. Fabricated facts: pull out proper nouns (names, places, titles, events) and confirm they exist in a credible source.
2. Wrong numbers: circle every figure, compare against the source data item by item, and recompute.
3. Fake citations: actually open or search each citation and check that author, title, and source match.
4. Outdated information: check whether dates align with words like "current" or "this year," and consult the latest official notice.
5. Misunderstood intent: ask the AI to restate your question in one sentence, or rephrase and re-ask to see if the answer still fits.

**Answer**: As above. The point is "one error type, one executable action": verify existence, check numbers, validate citations, inspect dates, restate intent. Compared with a vague once-over, working through the map is both harder to botch and faster.
:::

:::example[📝 Example 2: Identifying multiple errors in one answer]
**Question**: You ask, "What is the cap on this year's training subsidy at our company?" It replies, "Under Article 8 of the 2020 *Employee Training Policy*, each employee receives up to NT$30,000 per year; see the company intranet." Identify every error type this answer may involve and give the matching action for each.

**Steps**:

1. Check the date: the question asks "this year," the answer cites "2020" → outdated information; consult the current policy.
2. Check the citation: "Article 8" and "company intranet" cannot be verified → risk of fake citation; confirm with HR whether the provision exists.
3. Check the number: "NT$30,000" is precise but has no recent basis → risk of wrong number; compare with the latest announced amount.
4. Check intent: the question asks for a "cap" and the answer does address a cap, so misunderstood intent is less likely, but confirm that "each employee" and "per year" match current definitions.

**Answer**: It mainly hits three types—outdated information, fake citation, and wrong number—while intent roughly matches. The matching actions are: request the current training policy from HR, verify whether Article 8 really exists, and confirm the latest subsidy amount. This confirms that a single passage can commit several errors at once, so check item by item against the map.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which is an example of "misunderstood intent" rather than a fabricated fact?**
- [x] You ask about "non-cancellable items" and it lists "cancellable items"
- [ ] It invents a scholar who never existed
- [ ] It attaches a dead fake link

> Explanation: Misunderstood intent is misreading the question (e.g., dropping "non-"); the text may be fluent but answers the wrong thing. The other two are fabricated fact and fake citation.

**2. "A rule that was once correct but is now invalid" belongs to which error type?**
- [x] Outdated information
- [ ] Fabricated fact
- [ ] Misunderstood intent

> Explanation: It really existed but no longer applies, so it is outdated information. Because it was once true, it is especially easy to trust.

**3. For an answer containing a year, an article number, and a percentage, what is the most efficient checking order?**
- [x] First confirm the source exists, then check the number, then confirm the date is still valid
- [ ] Just judge whether the sentences flow
- [ ] Rewrite the wording first, then check the number

> Explanation: Confirming "does this exist?" before "is the number right?" and "does it still apply?" removes errors from the root up, avoiding wasted effort verifying things that were never real.
:::

:::try[🧪 Try it]
Take a passage you recently got from AI—ideally one with names, numbers, dates, or citations—and scan it against the five-type error map in 4-4: circle every concrete fact and number, write down "where I would check this" for each, then actually verify one or two to see whether anything fails to match.
:::

:::challenge[🔥 Challenge]
Deliberately design a question likely to trigger a hallucination—for example, ask for a bibliography, regulation, or dataset that does not exist or is unfamiliar—without providing any material, and record what the AI fills in. Then paste in real material and ask it to "answer only from this material and flag uncertainty." Compare the two results and note the three clearest hallmarks of hallucination you observed.
:::

:::key[🔑 Key terms]
**Hallucination**: AI confidently producing information that does not exist or is wrong, arising from fluent completion rather than deliberate lying. **Fluent completion**: predicting the most plausible next token from what came before, optimising for smoothness rather than truth. **Knowledge cutoff**: the upper time limit of the training data, beyond which events may be unknown. **Outdated information**: information that was once true but is no longer valid. **Bias**: skews in the training data and an authoritative tone that push answers toward mainstream or single viewpoints. **Error map**: a reference table of five types—fabricated facts, wrong numbers, fake citations, outdated information, and misunderstood intent.
:::

:::exam[🏆 Chapter 4 exam]
**1. What is the most fundamental reason AI hallucinates?**
- [x] It excels at fluent completion but has no built-in mechanism guaranteeing that a fact exists
- [ ] It deliberately invents stories to please the user
- [ ] Its network connection is unstable

> Explanation: Generation predicts the most plausible next token, prioritising smoothness over truth. When faced with unfamiliar details it keeps completing instead of stopping to admit ignorance.

**2. Which sentence is most likely a hallucination?**
- [x] "Under Article 73-2 of the Urban Renewal Act, the subsidy ratio is 43.7%, see Appendix III"
- [ ] "Inflation refers to a sustained rise in the general price level"
- [ ] "This passage has three paragraphs"

> Explanation: Overly specific article numbers, exact percentages, and an appendix with no verifiable source are the classic fingerprint of hallucination; the others are a stable concept and a self-checkable description.

**3. Can a very confident tone serve as evidence that an answer is correct?**
- [x] No; confidence is a matter of tone and says nothing about accuracy
- [ ] Yes; the more confident, the more reliable
- [ ] Yes, but only when numbers are involved

> Explanation: AI can state right and wrong answers in the same smooth, assured voice, so tone cannot establish truth—you must verify.

**4. What does it mean if the same model answers the same question identically three times?**
- [x] It may simply be reproducing the same error three times; this is not verification
- [ ] It has passed cross-checking
- [ ] Its data has been updated to the latest version

> Explanation: Consistency comes from identical generation logic, not accuracy. Genuine verification needs independent sources.

**5. What is a "knowledge cutoff"?**
- [x] The upper time limit of the data the model was trained on
- [ ] The moment the chat window closes
- [ ] The expiry date of a subscription

> Explanation: News, policies, and products after the cutoff are usually outside the model's knowledge unless the tool searches the web or you supply the data.

**6. Which question most needs a live check?**
- [x] New traffic-violation penalties that took effect this month
- [ ] What "opportunity cost" means
- [ ] The life of a nineteenth-century composer

> Explanation: Newly effective penalties are post-cutoff, changeable regulations requiring the official latest notice; the others are stable knowledge.

**7. AI uses an old-year rule to answer a question about "current rules." Which error type is this?**
- [x] Outdated information
- [ ] Fabricated fact
- [ ] Misunderstood intent

> Explanation: The information once existed but is no longer valid, so it is outdated information. Because it looks plausible, it is harder to catch than an obvious fabrication.

**8. Why do AI answers tend to present a single mainstream viewpoint?**
- [x] Mainstream claims have a larger share of the training data, and the authoritative tone makes them look like settled fact
- [ ] AI is set to return only one answer
- [ ] Because minority views are always wrong

> Explanation: Data distribution combined with unhedged delivery can turn "most frequently mentioned" into "most correct"; actively request opposing views.

**9. Which is a checking action for a "fake citation"?**
- [x] Actually open or look up the citation and verify author, title, and source match
- [ ] Make the sentence smoother
- [ ] Ask AI to rewrite it more assertively

> Explanation: Checking whether a citation truly exists and matches its content is the direct way to catch fakes; polishing or strengthening tone does not help verify.

**10. For an answer containing a year, an article number, and a percentage, what is the most reasonable verification attitude?**
- [x] Work through the error map checking existence, numbers, and recency, allocating effort by risk
- [ ] Release it as long as it reads smoothly
- [ ] Distrust every single word and re-check everything

> Explanation: Risk varies across content, so focus effort on specific, consequential, hard-to-verify information—neither blind trust nor excessive alarm.
:::
