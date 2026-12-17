---
title: 'Research, Comparison and Fact-Checking'
order: 9
level: 1
minutes: 20
summary: 'Using AI to help you look things up: first tell “found it” apart from “guessed it well”, understand why hallucination happens, trace sources with a three-step verification method, and put together comparison tables and citations.'
---

:::note[📌 Chapter overview]
This chapter is about looking things up: how to ask AI to help you find and organise information, and how to tell whether what it says is true or merely sounds true. You will learn three things: how to tell “found it” apart from “guessed it well”, why AI makes things up, and a three-step verification method for tracing important information back to its original source.
:::

## 9-1 Using AI to find and organise information

In earlier chapters you learned about summarising and writing. In this chapter, AI takes on a new role: a helper for looking things up. That role is useful, but it is also the easiest one to slip up on, because AI is very good at writing something that looks like an answer — even if it never looked anything up at all.

First, get one thing straight: **an AI that can answer a question has not necessarily looked anything up.** Depending on how a tool is built, there are roughly three cases:

| Case | What it is doing when it answers | How you should use it |
| --- | --- | --- |
| A traditional search engine | Finds web pages and puts them in a list for you; the sentences were written by someone else | Read the title and snippet, then click through to the original page |
| An AI that can search the web | Uses search to find a few pages, reads them, then organises them into an answer | Always check the source links it attaches |
| An AI answering from its training memory | “Recalls” what it learned before and carries on writing | Treat the answer as a draft and a clue, not as evidence |

All three cases can appear inside the same app on your phone (some tools decide on their own whether to go online; others need you to switch it on), so every time you should check: **did it actually look at any material this time?**

### One thing to do before you start: put the question clearly

Many people get stuck looking things up not because they cannot find anything, but because they do not know what to ask. Rather than telling AI “look into topic X for me”, it is better to break the question down yourself first:

1. **Write down the one sentence you want to answer first**: for example, “How many national holidays does Taiwan have this year?” is much clearer than “look up holidays”.
2. **Break a big question into smaller ones**: for example, “the days off”, “the make-up workdays”, “how it differs from last year”.
3. **Ask AI to help you list keywords**: for example, “Give me ten sets of search keywords related to this question, in Chinese and in English.”
4. **Organise what you already know, then mark what is missing**: for example, “Here is what I already know; please list what is still missing.”

A handy starter prompt is:

> I want to get to the bottom of “something”. Here is what I already know: … . Please do not answer yet; help me list the information that is still missing, and the search keywords you suggest.

That way, AI is helping you organise and plan, instead of conjuring an answer out of thin air for you.

:::tip[💡 Tip]
Treat AI as “an assistant that writes your notes”, not as “the source of information itself”. You can brief it like this: “Please organise what you found into three columns: key points, source, whether I still need to verify it.” It then becomes very useful, and is much less likely to turn “organising” into “making up”.
:::

:::warning[⚠️ Common mistakes]
Do not believe AI has looked something up just because what it says is long and fluent. Build a habit: **whenever a number, date, person's name or regulation appears in an answer, ask “What is the source for this? Please give me the link.”** If it cannot produce a source, that answer is only a draft.
:::

:::example[📝 Example 1: Breaking a big question into smaller ones and keywords]
**Question**: Xiaoli has to write a two-page report on “the benefits and drawbacks of remote work”. Help her design the first step of her research: which questions to ask and which keywords to use.

**Steps**:

1. First write down the one sentence to answer: what are the benefits and drawbacks of remote work for employees and for companies?
2. Break it into smaller questions: ① benefits for employees ② benefits for companies ③ common difficulties ④ are there any surveys or statistics?
3. List keywords: Chinese “遠距工作 優缺點 調查”; English “remote work benefits survey”.
4. Sort out the known and the unknown: you already know “saves commuting time”; what is missing is “surveys backed by data, and counterexamples”.

**Answer**: Break the big question into four smaller ones, list Chinese and English keywords for each, and mark what is known and what is not. That gives AI a direction when it helps you organise, and you know which claims need checking elsewhere.
:::

:::example[📝 Example 2: Is this answer “looked up” or “recalled”?]
**Question**: You ask AI “What is Taiwan's mobile internet penetration rate?” It replies with a long introduction and says “according to surveys, the penetration rate is about ninety percent”, but attaches no link. How should you follow up?

**Steps**:

1. Answers containing numbers carry the most risk. Ask first: “Which year's survey is this ninety-percent figure from? Where is it from? Please give me the link.”
2. Check whether it provides a clickable source, the name of the organisation, and the year.
3. If it only says “this is a common statistic”, that means it did not look anything up and is just recalling; in that case you need to find the original survey yourself.
4. If you cannot find the original source, look for official statistics you can check yourself instead.

**Answer**: Ask AI for the survey year, the publishing organisation and the link. If it can provide them, click through and check; if it cannot, treat the claim as “an unsupported guess” and look for the information elsewhere.
:::

:::quiz[🧠 Quiz 9-1]
**1. What is the biggest difference between an AI that searches the web and an AI that answers from training memory?**
- [x] The former goes looking for web pages and attaches sources; the latter answers only from what it learned before
- [ ] The former is smarter; the latter is dumber
- [ ] The former can only use English; the latter can only use Chinese

> Explanation: The difference is whether it actually looked at any material. One that goes online finds pages first and then organises them, so it can attach sources; one that relies on memory is recalling what it learned earlier.

**2. When you want AI to help you research something, what is the best first step?**
- [x] Write the question you want answered clearly, then break it into smaller questions and keywords
- [ ] Throw the whole topic at it and ask for a report
- [ ] Ask for the conclusion first, with no explanation

> Explanation: Break the question down clearly first; then AI knows what to organise, and you know which parts still need checking.

**3. AI gives you a number but no source. What is the best thing to do?**
- [x] Ask which year it is from and where it comes from, then find the original survey yourself
- [ ] The number looks reasonable, so use it as it is
- [ ] Ask AI the same question again and see if the answer is the same

> Explanation: Numbers need a source most of all. Ask about the year and the source and look at the original material to confirm; asking again will not make a number right.
:::

## 9-2 Hallucination: why AI makes things up

AI's answers sound natural and its sentences flow, so people intuitively feel it “knows”. But what a large language model actually does is, based on the material it has seen, **predict “the most likely next word”, one word at a time**. It is not looking up a book you could check; it is writing “the most plausible statement”.

This is a **hallucination**: AI says something that sounds very true but is in fact unsupported. It is not necessarily trying to deceive you; it may not even know it is making things up.

Which kinds of content are the most dangerous? This table is worth remembering:

| High-risk type | Why it goes wrong easily | Example |
| --- | --- | --- |
| Dates and years | Similar events get mixed together | “In which year was this regulation passed?” |
| Exact figures | It may “piece together” a plausible number | Statistics, market share, prices |
| Laws and articles | Both the name and the content of a provision are easy to write in a plausible-but-wrong way | “Article so-and-so requires that …” |
| People and job titles | It may stitch together different people's careers | “In which year was so-and-so the chairman?” |
| Academic papers and book titles | It will invent a paper or a book that sounds very real | “Please list three related studies” |
| URLs and links | It will assemble a correctly formatted URL that will not open | A list of references |

Two things to remember:

- **It does not necessarily know that it does not know.** If you tell it in advance “say you are not sure when you are not sure”, it will be a little more cautious; but if you do not ask, it will usually still answer in a very confident tone.
- **“A confident tone” does not mean correct.** Fluent, bulleted and well-structured prose is just its writing habit; it is not evidence.

In addition, hallucination is especially common in a few situations: the topic is obscure, the event happened just now, the question asks to “list all of them”, you ask it to “attach sources” but it is not online, or you ask it to compute a very large number.

:::tip[💡 Tip]
After you get an answer, ask yourself first: “If this were wrong, how would I find out?” If you cannot answer that, it means you have no way of verifying it yet. You can add a line at the end of your prompt: “Where you are not sure, please say so directly, and mark which parts need to be checked.”
:::

:::warning[⚠️ Common mistakes]
Do not verify by “asking it again”. Ask the same question twice and it may give you two different versions — both of which could be wrong. Verification depends on **external sources**, not on AI repeating itself.
:::

:::example[📝 Example 1: Spotting the dangerous numbers in an answer]
**Question**: AI tells you: “In 2019 Taiwan passed an amendment on personal data protection; 80% of companies completed an inventory within a year, and 120,000 people were affected.” Which parts of this statement need to be checked the most?

**Steps**:

1. Find the year and the name of the law: “2019” and “an amendment” — confirm the name and the year.
2. Find the numbers: “80% of companies” and “120,000 people” — statistics like these need a body that conducted the survey.
3. Find the claim: “completed an inventory within a year” — is there any news report or statistic backing it?
4. For each item you can ask AI for a source; if none is found, mark it “unverified”.

**Answer**: They are the year, the name of the law, 80%, 120,000 people, and “completed an inventory within a year”. The way to handle them is to demand a source for each one; if you cannot find one, delete it or change it to “according to a survey by such-and-such body …”, and never put it in the report as it stands.
:::

:::example[📝 Example 2: Be careful when asking AI to list studies]
**Question**: Xiaozhou asks AI to “list three studies on remote work and productivity”. AI immediately gives three titles, authors and journals, and it looks very complete. What should he do?

**Steps**:

1. Start by assuming these papers may not exist.
2. For each paper, search the author and title on a search engine once, to see whether the paper really exists.
3. Even if you find it, check whether the title matches word for word; AI sometimes changes a real paper's title into something similar.
4. If you cannot find it, move to the next step: look for someone else's literature review instead, or go directly to an academic search service that has a database.

**Answer**: Treat “ask it to list papers” as “ask it for directions”, not “ask it for a list”. Each paper has to be verified by you; delete any you cannot verify.
:::

:::quiz[🧠 Quiz 9-2]
**1. Why does AI produce content that “sounds reasonable but is actually wrong”?**
- [x] It is predicting the most likely next word, not verifying facts
- [ ] It deliberately wants to deceive people
- [ ] Because it only learned Simplified Chinese

> Explanation: A generative AI works by word-chaining: predicting the most likely next word. The most likely word is not necessarily a fact.

**2. Which of the following kinds of content needs checking the most?**
- [x] “Which article of this law requires notifying the person concerned”
- [ ] “Going to bed early is better for your health”
- [ ] “Taipei is a city in Taiwan”

> Explanation: Provisions, dates and numbers — anything that has to match exactly — need checking the most; general knowledge is much less likely to go wrong.

**3. Which of the following actually helps you check whether an answer is right?**
- [x] Ask AI for its source, then click through to the original material to check
- [ ] Ask AI to say the same answer again
- [ ] See how long its answer is

> Explanation: Verification depends on external sources; making AI repeat itself or looking at the length will not make an error go away.
:::

## 9-3 The three-step verification method

Knowing that AI makes things up is not enough; the point is how to check. The “three-step verification method” below can be used on anything you are going to publish, especially numbers, regulations and citations.

| Step | What to do | What to ask | Common trap |
| --- | --- | --- | --- |
| ① Find the source | Ask AI to explain its basis and give links | “Where does this claim come from? Please attach the link and the year.” | It only says “according to reports” with no link |
| ② Go back to the original source | Click through and see whether the original says this | “Does this match the source?” | The source is just a blog reposting, not the original report |
| ③ Find a second source | Find at least one other organisation and another author | “Who else says this? Is the date the same?” | Both sources copied the same article |

**Step one: find the source.** Do not ask “is it right?” — ask “based on what?” Ask it to write down the year, the publishing organisation and the link together. An even better question is: “Split your answer into two columns: those with a source, and those without.”

**Step two: go back to the original source.** Finding a link does not mean you can stop — click through and look. Often the original article says something else, or says it with conditions and qualifications. For numbers, look at the year and who was surveyed.

**Step three: a second independent source.** “Independent” means **a different organisation, a different method, a different author**. Two news stories that copy each other do not count as two sources. If you cannot find a second source, write in your report: “There is currently only one source; this remains to be confirmed.”

Finally, leaving yourself a way out is also important. You can ask AI: “If there is no verifiable material, just say you cannot find it, and tell me how uncertain you are.” That way it will be a little less inclined to make things up confidently, and your notes will genuinely reflect the situation.

:::tip[💡 Tip]
Treat verification as three small checklists: is there a source? Does the original say this? Does anyone else say so? Only when all three are “yes” do you put it in a formal document; if any one cannot be answered, mark it “to be checked”.
:::

:::warning[⚠️ Common mistakes]
Mistaking “there is a link” for “it has been verified”. Many people relax as soon as they see AI attach a link, but that link may not open at all, or may turn out to be about something else. **You have to actually click the link and look.**
:::

:::example[📝 Example 1: Designing verification steps for an AI answer]
**Question**: AI says: “Taking a certain vitamin can make a cold get better twice as fast; research confirms it.” Write out your three-step verification.

**Steps**:

1. Find the source: ask which study it is, where it was published, in which year, and who was studied.
2. Go back to the original source: if the study really exists, see whether it says “shorter by a day” or “better by half”, and whether there are side effects or limitations.
3. Find a second source: check whether other bodies give advice, such as a health authority or a medical society; if the two sources differ, note that.
4. If you cannot find anything, write “there is no reliable source at present”, and do not put the claim in your report.

**Answer**: ① Ask for the study's name, year and link; ② read the original to confirm the numbers and conditions; ③ look for what a second independent body says. If you cannot find it, say you cannot find it.
:::

:::example[📝 Example 2: Are these two sources independent?]
**Question**: Xiaokai finds two news stories that both say “a certain phone brand has a 35% market share”. He happily says “both sources say so”. Can he draw a conclusion from that?

**Steps**:

1. Look at where the two news stories got their data: if both say “according to a survey by a research firm”, then they are actually the same source.
2. Look at the publication dates: if they are the same day, it is very likely just copying each other.
3. You need to find another figure produced by a different organisation using a different method.
4. If only that one company's survey exists, note “single source” in your report.

**Answer**: No. If the two sources repost the same survey, they count as only one source; you need a survey done by an independent organisation to count.
:::

:::quiz[🧠 Quiz 9-3]
**1. What is the first step of the three-step verification method?**
- [x] Ask AI to state its basis and give source links
- [ ] Ask AI to write a bit more
- [ ] Believe it first and sort it out later

> Explanation: The first step is “find the source”: ask it for the source, the year and the link, so there is something to check against.

**2. About a “second independent source”, which statement is correct?**
- [x] It has to be a different organisation, a different method or a different author to count as independent
- [ ] Any two different articles count
- [ ] Reading the same article twice counts too

> Explanation: Independent means they do not copy each other and do not come from the same data source; reposting the same interview does not count as a second source.

**3. You ask AI to look something up and it says “I cannot find reliable material”. What does that mean?**
- [x] It is a useful answer: it means there is currently no reliable source for this
- [ ] It is being lazy and does not want to help
- [ ] It means this thing definitely does not exist

> Explanation: “Cannot find it” is also an important result: it means you cannot treat the claim as confirmed. You can try different keywords or another tool, but do not fill the gap with a claim of your own.
:::

## 9-4 Comparison tables and citations

Once you have found the material, there are usually two things to do: put what different sources say side by side and compare them, and write down where it came from. AI is good at both — provided you give it correct material and spot-check the result yourself at the end.

### Organising several sources in a table

When you ask AI to organise the material it found into a table, set the columns yourself first. A practical four-column design is:

| Column | What to write | Why it helps |
| --- | --- | --- |
| Claim | What this source says, in one sentence | See at a glance how the sources differ |
| Source | Organisation, author, title | Easy to go back and find |
| Date | The year the material was published or the survey was done | Judge whether it is new or out of date |
| Reliability | Original survey, official, news, blog … | Decide whether it can go into your report |

**The date on a piece of material is important.** The world changes: statistics are updated every year, regulations get amended, products get revised. Material without a date is like food without a date on it — you dare not use it.

### Writing a citation

Citing is not actually hard; you just need to make three things clear: **who said it, what they said, and when**. For example:

> An annual statistical report published by a certain government agency in 2025 stated that a certain figure was about so-and-so.

If it is an online source, adding the date you viewed it makes it even more complete. You can ask AI to organise a source list for you in this format, but you have to check every name, year and link yourself.

Finally, turn the material into “notes you could hand to someone else”. A common structure is: first write what the question is, then one sentence of conclusion; next list three to five key points, each with its source noted after it; and last leave “questions not yet settled” and a “source list”.

:::tip[💡 Tip]
After finishing the table, **spot-check two or three rows** yourself: pick a few cells at random and go back to see whether the original really says that. A spot-check takes a minute, but it catches most mistakes.
:::

:::warning[⚠️ Common mistakes]
Do not let AI “draw the conclusion for you”. It can help you lay out the table and write a first draft, but the judgement of “which of these two claims is right” should be made by you, and you should explain why. If you copy every conclusion AI gives you, you are simply passing the responsibility on.
:::

:::example[📝 Example 1: Designing a comparison table]
**Question**: You want to compare a certain mobile data plan from two telecoms operators. Design the comparison-table columns you can give to AI, and explain how to fill them in.

**Steps**:

1. Columns: Item, Operator A, Operator B, Source, Date checked.
2. One item per row: monthly fee, data cap, hotspot sharing, contract length, early termination fee.
3. Ask AI to list “which items to compare” first; fill them in after you confirm.
4. After filling in, spot-check one row, for example by clicking into the official site to see whether the monthly fee is correct.

**Answer**: Use the columns “Item, Operator A, Operator B, Source, Date”; fill in every row and then spot-check; plan details change, so the date must never be left out.
:::

:::example[📝 Example 2: Turning material into deliverable notes]
**Question**: Xiaomei looks up whether a certain city's buses run night routes and finds three web pages that say different things. How should she put them into notes she can give to a colleague?

**Steps**:

1. Write the question first: does the city have night buses? What time is the last one?
2. Use a table to list the claim, source, date and reliability of the three sources.
3. After comparing, write one sentence of conclusion, for example “the official timetable shows the last bus is at 1 a.m.; the other two are old information”.
4. In the source list, write the name of each page and the date you checked it, and leave a final item: “what still needs confirming”.

**Answer**: Organise it in the order “question → one-sentence conclusion → table → source list → items to confirm”; anyone who receives the notes can see where the evidence is.
:::

:::quiz[🧠 Quiz 9-4]
**1. In a comparison table of several sources, which column helps the reader most in judging whether the material is trustworthy?**
- [x] Source and date
- [ ] Font size
- [ ] Who wrote more

> Explanation: Only when the reader knows who the source is and when it was published can they judge whether the material is new or trustworthy.

**2. Why must online material always include a date?**
- [x] Because material goes out of date, and the reader needs to know at what point in time you looked it up
- [ ] Because you cannot link to it without a date
- [ ] Because the newer the date, the more correct it is

> Explanation: Statistics, regulations and plans all change; writing the date shows the reader how long the material is valid for, and whether to check again.

**3. After AI has produced the comparison table, what is the best finishing move?**
- [x] Spot-check two or three rows yourself, going back to the original material
- [ ] Send it straight to your manager
- [ ] Ask AI to write a longer version

> Explanation: Spot-checking is the last and most important line of defence; AI may copy or paste wrongly, and checking a few rows catches most of the errors.
:::

:::try[🧪 Try it]
Pick a question related to your work or your life. First ask AI to help you list keywords and smaller questions, then ask it to “answer with sources”. Next use the three-step verification method: open the links it gave you, find a second independent source, and note down the date. Write the whole process up as half a page of notes, and see which step takes the most time.
:::

:::challenge[🔥 Challenge]
Ask AI: “For a certain regulation or rule that concerns you, in which year was it most recently amended, and what changed?” Then do not look at its answer yet — go and check the official material yourself. Finally list what it got right and what it got wrong, and think: what would have happened if you had not checked this time?
:::

:::key[🔑 Key terms]
**Hallucination**: content that AI produces that sounds reasonable but is in fact unsupported. **Verification**: checking a claim against external sources. **Original source**: the organisation or document that first published this information. **Independent source**: a source from a different organisation, using a different method, by a different author. **Citation**: writing who said it, what they said, and when. **Comparison table**: putting several sources on one table to compare. **Date checked**: the day you looked this material up.
:::

:::exam[🏆 Chapter 9 exam]
**1. What is an AI “hallucination”?**
- [x] Producing content that sounds reasonable but is in fact unsupported
- [ ] AI misreading the screen
- [ ] AI refusing to answer a question

> Explanation: A hallucination is content that AI writes that looks true but has no basis.

**2. Which of the following is least suitable for believing AI's answer directly?**
- [x] What “Article so-and-so” of a certain regulation says
- [ ] How fluent a piece of text is
- [ ] A suggested title for an article

> Explanation: Provisions, dates and numbers have to match exactly and are the most error-prone, so they must be verified.

**3. You ask AI for a number; it gives an answer with no source. What should you do next?**
- [x] Ask it to state the year and the source, and look for the original material yourself
- [ ] Write it straight into the report
- [ ] Ask again in a different way and see if it is the same

> Explanation: A number without a source cannot be used; ask where it comes from and check it yourself.

**4. About “an AI that searches the web” and “an AI that relies on training memory”, which is correct?**
- [x] The one that goes online is more likely to attach sources you can check
- [ ] The one that relies on memory is less likely to be wrong
- [ ] The two are exactly the same

> Explanation: An AI that looks at web pages can attach sources; one that relies on memory can only recall, and is more likely to hallucinate.

**5. What is the third step of the three-step verification method?**
- [x] Find a second independent source
- [ ] Read AI's answer again
- [ ] Shorten the answer

> Explanation: The three steps are “find the source, go back to the original source, find a second independent source”.

**6. Which of the following does NOT count as a second independent source?**
- [x] Another news story that just reposts the same survey
- [ ] A survey done by another organisation itself
- [ ] Another author reaching the same conclusion with a different method

> Explanation: Independent sources must not depend on each other; reposting the same survey is just the same source.

**7. Why should a comparison table include a “date”?**
- [x] Because material changes over time, and the reader needs to know how old it is
- [ ] It makes the layout easier
- [ ] Because it looks more professional

> Explanation: Statistics, regulations and plans are all updated; only with a date can you judge whether the material is still accurate now.

**8. How can you phrase an instruction so that AI makes things up less confidently?**
- [x] Ask it to say “not sure” when it is not sure, and to mark which parts need checking
- [ ] Tell it to make the answer as long as possible
- [ ] Tell it it is fine as long as it reads smoothly

> Explanation: Explicitly asking it to mark uncertainty and items to check reduces the chance of it presenting guesses as facts.

**9. After AI has made the comparison table for you, what should you do last?**
- [x] Spot-check two or three rows, going back to the original sources
- [ ] Hand it in straight away
- [ ] Ask it to write a translation

> Explanation: Spot-checking is the last line of defence against errors.

**10. Which of the following is a more complete citation?**
- [x] A statistic published by a certain body in 2025 stated that a certain figure was about so-and-so
- [ ] “The internet says …”
- [ ] “Everyone knows …”

> Explanation: A citation should say who said it, what they said, and when; “the internet says” amounts to no source at all.
:::
