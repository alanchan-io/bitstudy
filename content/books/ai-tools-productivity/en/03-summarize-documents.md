---
title: 'Summarising and Reading Long Documents'
order: 3
level: 1
minutes: 18
summary: 'Hand documents to AI to read: paste the text or attach files, write good summaries (one sentence, key points, action items), ask follow-up questions and compare two versions, and rewrite, translate and adjust the tone.'
---

:::note[📌 Chapter overview]
Handing a document to AI is not a matter of pressing one button and being done. You first need to confirm that it really read the document, and tell it who the summary is for and why they need it — only then will you get a useful summary out of it. This chapter takes you from “handing the document over” all the way to “asking for details, comparing versions, rewriting and translating”, step by step, until you have something you can show your manager and colleagues.
:::

## 3-1 Giving a document to AI: copy and paste, or upload an attachment

There are three common ways to let AI read a document. They look similar, but how much AI actually gets to read can differ a great deal.

| How you give it | What to do | What to watch for |
| --- | --- | --- |
| Copy and paste | Select the document text and paste it into the chat box | The most reliable, but very long text may be cut off; tables may get scrambled |
| Upload an attachment | Drag a PDF, Word file, spreadsheet or image into the chat box | The easiest, but a scanned file only works if the text is legible |
| Give a URL | Paste a link and ask AI to read that page | It depends on whether the tool can browse the web; if not, it will make things up from memory |

Many people assume that “if I paste the URL, AI will go and look at it”. Not necessarily. Some versions of AI assistants can go online and open a web page; others can only guess from what they learned during training. **The safest approach is to ask: “What is the title of this page?”** Only if it can tell you does it mean it really read the page.

:::tip[💡 Tip]
After you hand over a document, first ask it to say in one sentence what the document is about. That one sentence works like a receipt: if it matches, go ahead and summarise; if not, change the way you gave it the document or upload it again.
:::

Very long documents need handling too. If you upload a report of a hundred-odd pages in one go, AI may only read the first and last few sections. **The safer approach is to give it in parts**: ask it to read chapter 1 first, then chapter 2 when that is done; or ask it to pull out the table of contents first so you can hand over the one section that matters most.

Another thing to watch is **sensitive data**. Pasting a customer list straight into the chat box is like handing other people's names and phone numbers to a system you are not sure how will look after them. Before uploading, spend two minutes masking things: change names to “Customer A”, black out phone numbers and email addresses, replace company names with codes. The cost of doing this is small, but it saves you from awkward explanations later.

If it is a **screenshot or a scanned file**, AI has to “see the words” before it can read them. Text that is too small, slanted, or handwritten over may be misread. When a document contains big numbers or dates, go back and check them against the original yourself.

:::warning[⚠️ Common mistakes]
Assuming AI has read a page just because you pasted the link, or pasting a customer's real name and phone number as they are. The first gets you a summary invented out of thin air; the second may break your company's rules. Before pasting, ask yourself: would it be OK for this to appear in a public chat box?
:::

:::example[📝 Example 1: How to hand over a 50-page meeting pack]
**Question**: Xiaofang has a 50-page PDF meeting pack and wants to pull out the key points before lunch. How should she hand the material to AI?

**Steps**:

1. First check whether the PDF is a text file or a scan. If it is a scan, confirm that AI can recognise the text after you upload it.
2. After uploading, first ask: “Tell me in one sentence what this document is about.”
3. If the topic matches, go through it in parts by the table of contents; for example, ask it to read the first three chapters, then the rest.
4. If the document contains customer names and phone numbers, mask them before uploading.

**Answer**: Upload first to confirm it can be read, then go through it in parts by the table of contents; mask sensitive data first. Do not throw all 50 pages in at once and expect it to read every word.
:::

:::example[📝 Example 2: Did it actually read that URL?]
**Question**: Xiaowei pasted the URL of a company announcement into AI and asked for a summary. The reply reads smoothly, but the content has nothing to do with the announcement. What went wrong?

**Steps**:

1. First ask AI: “What is the title of this page?” If it cannot answer, it probably never opened the page.
2. Think about the tool's settings: does this version have a “browse the web” feature?
3. If it did not read the page, copy the announcement text and paste it, or save it as a file and upload it.
4. If it still sounds very convincing, do not use it — that content is most likely guessed.

**Answer**: AI never actually read the URL; it just made something up from memory. Copying and pasting, or uploading an attachment, is more reliable.
:::

:::quiz[🧠 Quiz 3-1]
**1. Which of the following ways of handing over a document is the most reliable for making sure AI has actually read the content?**
- [x] Copy and paste the document text, or upload an attachment
- [ ] Give only a URL and ask AI to look it up
- [ ] Tell AI the name of the document and let it find it

> Explanation: Copying and pasting, or uploading an attachment, makes sure the content reaches AI; a URL depends on whether the tool supports web reading, and giving only the name is even less reliable.

**2. Before uploading a document that contains customer names and phone numbers, what is the right thing to do?**
- [x] Mask them or replace them with codes before uploading
- [ ] Upload as is — it is only you using it anyway
- [ ] Enlarge the phone numbers so AI can see them clearly

> Explanation: Once personal data enters the chat box it has been handed over; mask it or replace it with codes first, which also fits company data rules better.

**3. Xiaofang uploaded a scanned contract and wants AI to extract the amounts. What should she watch for most?**
- [x] Text recognition on a scanned file may misread things; check the amounts against the original yourself
- [ ] Scans are always more accurate than text files, so no checking is needed
- [ ] Just ask AI to read it out loud and everything will be fine

> Explanation: A scanned file depends on text recognition, and small or slanted text may be misread; figures such as amounts and dates must be confirmed against the original.
:::

## 3-2 Three kinds of summary: one sentence, key points, action items

A summary does not come in only one length. For the same document, **what your manager needs** and **what your colleagues need** are completely different things.

| Reader | What they want to know | A suitable summary |
| --- | --- | --- |
| A manager with no time | Does the conclusion hold up? Should I approve? | One-sentence conclusion plus three supporting points |
| A colleague who has to act next | What should I do? When is it due? | A list of action items (who, what, when) |
| You, keeping it on file | How does this document differ from the last one | Key points plus a note on what changed |

So when you write the prompt, **say first who it is for and why they are reading**. For example: “Use this text to write for a manager who is not familiar with this project; he only wants to decide whether to approve, about 150 words.” That works much better than “summarise this for me”.

A handy **three-part request** is to ask first for “one sentence”, then for “five key points”, and finally for a “to-do list”. The one sentence carries the conclusion, the five points carry the context, and the to-do list makes sure someone acts. Ask for all three together and you will usually get a usable version in one go.

One more thing matters a great deal: **a summary will always leave something out**. So ask it to add one line on “what this document does not mention” — for example, “the document does not mention where the budget comes from” — and you will know where you have to fill things in yourself. Also, **ask it to keep the numbers and dates exactly as written in the original**, rather than rephrasing them in its own words; AI is very good at turning “5 December” into “early next month”.

:::tip[💡 Tip]
If the document is long, first ask AI for a “one-sentence summary” only, then for “five key points”, and only then for the details. Going from short to long lets you spot at every step whether it has picked up the wrong end of the stick.
:::

:::warning[⚠️ Common mistakes]
Typing just “summarise this for me” and then handing over a whole paragraph that reads smoothly. If the summary has no specified reader or length, AI can only guess; the result is often too long, too polite, and has all the important points in the first bullet. And do not forget to check: have the numbers, dates and names in the summary been altered along the way?
:::

:::example[📝 Example 1: One document, summarised for a manager and for colleagues]
**Question**: A 6-page procurement plan is about to go out. The manager only wants to decide whether to approve it; colleagues have to contact vendors according to it. How should you ask AI to write the two versions?

**Steps**:

1. For the manager: “Write about 150 words for a supervisor who only needs to decide whether to approve. Start with the conclusion, then list three reasons.”
2. For colleagues: “Turn the same document into a to-do list; for each item give the person responsible, the task and the deadline.”
3. Check that the numbers in both summaries match the original.
4. Add one line to each: “What the document does not mention”, to remind readers what information is still missing.

**Answer**: For the manager, “a conclusion plus three reasons”; for colleagues, “who does what, and when”; in both cases keep the original numbers and flag what is missing.
:::

:::example[📝 Example 2: Something was left out of the summary]
**Question**: Xiaomei asked AI to summarise an event proposal. The five points looked complete, so she sent them straight to her manager. The manager replied: “So is the venue booked?” Only then did Xiaomei realise the proposal never said.

**Steps**:

1. The problem is not that AI missed anything — the proposal itself never mentioned the venue.
2. If she had asked one more thing at the time — “what does this document not mention?” — she would have spotted the gap immediately.
3. From then on, she could always add a final line “Information missing” to the summary.

**Answer**: Beyond the summary, asking “what does the document not mention?” catches gaps early and saves your manager an unnecessary question.
:::

:::quiz[🧠 Quiz 3-2]
**1. For a manager who “only wants to decide whether to approve”, which way of writing the summary fits best?**
- [x] A one-sentence conclusion plus three supporting reasons
- [ ] Explaining page by page from the first page to the last
- [ ] Listing only all the specialist terms

> Explanation: What a manager needs is a conclusion and reasons enough to make a decision, not the full text; leading with the conclusion and then the key points works best.

**2. What are the three parts of a “three-part summary”?**
- [x] One sentence, five key points, a to-do list
- [ ] Table of contents, body text, appendix
- [ ] The first paragraph, the second paragraph and the third paragraph of the original

> Explanation: The one sentence is the conclusion, the five points are the context, and the to-do list gets someone to act — each part does its own job.

**3. After getting a summary, Xiaomei wants to check whether anything is missing. What should she ask?**
- [x] “What does this document not mention?”
- [ ] “Could you make it a bit longer?”
- [ ] “Do you think this document is well written?”

> Explanation: Asking “what does it not mention” uncovers gaps in the information; asking for more length or a quality review will not fill in facts that were never there.
:::

## 3-3 Asking about details, finding the source, and comparing versions

A summary is only the entry point. What is really useful is **following up**: “Which sentence are you basing that on?”

A good habit is to ask AI to **point to the paragraph or quote the original text**. For example: “Quote the third point you just made in the original words, and say which paragraph it is in.” This has two benefits. First, you will not be led along by a summary that reads smoothly but has no basis; second, when you go back to the original, you will know where to look.

Be careful, though: **the page or paragraph number AI gives you is not necessarily accurate**. It may miscount paragraphs, or mix up content from the same document. So asking it to quote the original is fine, but signposts such as “page 3” need checking by you.

**Comparing two versions** is another common use. The contract is now in its second version, or the proposal has been revised for the third time, and you want to find “what changed”. You can ask like this:

> “Below are two versions. Please list the differences in a table with the columns: item, what the old version says, what the new version says, and what this change might affect. List only the places that actually changed.”

Mark the two pieces of text as “old version” and “new version” in the chat box and paste them both clearly. If an item has been deleted in the new version, ask it to point that out too — **what has been deleted is often more important than what has been added**.

If the document really does not say something, ask it to say plainly “the document does not mention it”, rather than politely adding a plausible-sounding guess.

:::tip[💡 Tip]
To stop it from making things up, you can add a line at the end of the prompt: “If the answer cannot be found in the document, say ‘the document does not mention it’ and do not speculate.” That one sentence can save you a lot of time checking back.
:::

:::warning[⚠️ Common mistakes]
Taking AI's “page 4, paragraph 2” as gospel. It may remember the location wrongly, or mix the two versions up. Quoting the original is fine, but you have to turn to that page and paragraph yourself; important numbers should be checked against the original too.
:::

:::example[📝 Example 1: What is the difference between the two versions of the contract?]
**Question**: Xiaochen has received the second version of a contract and wants to know quickly how it differs from the first, but he only has two text files. How should he ask AI?

**Steps**:

1. Paste the two texts separately, labelled “old version” and “new version” at the top.
2. Ask it to list in a table: item, old version, new version, possible impact.
3. Add one more line: “Also list what has been deleted.”
4. Pick the two or three differences with the biggest impact and check them against the documents yourself. When you email the table to your manager, add the note “I suggest legal confirm this as well”.

**Answer**: Compare item by item in a table and ask it to flag deletions; treat AI's write-up as a draft — important clauses still need a person to confirm.
:::

:::example[📝 Example 2: Did the document say it, or did AI guess?]
**Question**: Xiaohua asked AI “What is the penalty for breaking this contract?”, and AI replied “The penalty is 10% of the total price.” How can Xiaohua judge whether this answer is trustworthy?

**Steps**:

1. Follow up: “Please quote the original sentence in the document that states the penalty.”
2. If it can quote the text, turn to the original and confirm that sentence really exists.
3. If it says “the document does not mention it”, then do not use that 10%.
4. Also check whether it has mixed up two documents.

**Answer**: See whether it can quote the original; if it cannot, or the document does not say so, do not use the answer. Rather go back to the original than trust a number supplied from memory.
:::

:::quiz[🧠 Quiz 3-3]
**1. To check whether AI's summary is grounded in the document, what is the most direct thing to do?**
- [x] Ask it to quote the relevant sentences from the original and say roughly which paragraph they are in
- [ ] Ask it to write several more versions
- [ ] Translate the summary into English and read it again

> Explanation: Asking for a quote from the original lets you check against the document; more versions or a translation add no grounding.

**2. AI says “this sentence is on page 12”. What should you do most?**
- [x] Turn to that page and check yourself, because the page number may be wrong
- [ ] Trust it completely, because it has read the document
- [ ] Change the page number to page 1 to be safe

> Explanation: AI often gets page or paragraph numbers wrong; quoted text is useful, but the location it points to needs checking by you.

**3. When comparing the old and new versions of a document, why specifically ask AI to list “what has been deleted”?**
- [x] Deleted clauses are often more important than added ones
- [ ] Because deleted content is easier to read
- [ ] Because AI cannot see what was added

> Explanation: A deletion may mean a responsibility, limit or right has been removed, which often has the biggest impact; without this instruction, AI often lists only the additions.
:::

## 3-4 Rewriting, translating and adjusting the tone

Once the document has been understood, the next step is often to “put it another way”. The same content needs **different wording for different readers**, and **a different language** means a different set of terms.

When rewriting, first make three things clear: **who it is for, how long it should be, and what tone**. For example: “Rewrite the technical description below for a first-time buyer, without jargon, about 120 words, friendly but not casual.” If you only want to change the length, say “please shorten it by half and keep the conclusion and the numbers”; if you only want to change the tone, say “same content, give me a formal version and a friendly version”.

There are a few tips for translation too:

- **Specify the variety**: for example, “please use Taiwanese usage”, to avoid problems such as “影片” turning into “视频”.
- **Keep proper nouns**: company names, product names and people's names are usually not translated; you can say “keep proper nouns in the original, adding a Chinese explanation after them where necessary”.
- **Translate long documents in parts**: translating a whole long document in one go tends to make the wording inconsistent between sections; split it into several parts and ask for one final consistency check.
- **Proofread after translating**: ask it to “check the proper nouns, numbers and dates against the original”, and then scan it once yourself.

AI is very good at “writing beautifully”, but that may not be the flavour you want. If the rewrite does not sound like you, you can say: “Please keep my original wording and tone, fix only what reads awkwardly, and do not swap my words for others.”

:::tip[💡 Tip]
For the same content, ask for two versions at once — a “formal version” and a “friendly version”: one letter for external clients and one for internal colleagues. Picking sentences from the two versions side by side is much faster than writing from scratch.
:::

:::warning[⚠️ Common mistakes]
Sending a translation off after one glance. AI sometimes “translates” a proper noun into a different word, or turns “March 2026” into some other form; company names, people's names, dates and amounts must be checked one by one.
:::

:::example[📝 Example 1: Rewriting a technical description for customers]
**Question**: An engineer wrote: “This product uses a new-generation chip, which greatly improves computing performance and reduces power consumption.” To paste this for ordinary customers with no technical background, how should you ask AI to rewrite it?

**Steps**:

1. State the audience: “Rewrite this for a first-time buyer who does not understand technical terms.”
2. Specify what to keep: “Keep the two ideas ‘faster’ and ‘more power-efficient’, and do not change the numbers.”
3. Specify length and tone: “About 80 words, friendly tone, you may add a comparison.”
4. When you get the rewrite, check that the original meaning has not been exaggerated.

**Answer**: Make clear “who it is for, what to keep, how long, what tone”, then check whether the rewrite has added anything that was not there.
:::

:::example[📝 Example 2: Translating an English email]
**Question**: A customer sent this English email: “We will ship the order next Monday. Please confirm the delivery address by Friday.” To translate it into Traditional Chinese, what should you specify so it is not mistranslated?

**Steps**:

1. Paste the original first and note the tone: “This is an email from a customer; please translate into natural, polite Traditional Chinese.”
2. Add the wording requirement: “Please use Taiwanese usage; keep people's names and company names in the original.”
3. After translating, ask: “Check against the English original that the dates and proper nouns match.”
4. Read it once yourself and confirm the day of the week and the date have not been swapped.

**Answer**: Specify the reader, the tone and Taiwanese usage, then ask for a check against the original. Dates and names are where mistakes happen most easily.

Reference translation: 本公司將於下週一寄出您的訂單，請於週五前確認收貨地址。
:::

:::quiz[🧠 Quiz 3-4]
**1. When asking AI to rewrite a passage, which of the following least needs to be stated in advance?**
- [x] AI's version number
- [ ] Who it is for
- [ ] How long, and in what tone

> Explanation: What decides the direction of a rewrite is the reader, the length and the tone; AI's version number has nothing to do with the content.

**2. When translating an English email, to avoid inconsistent regional wording, how should you phrase it?**
- [x] “Please use Taiwanese usage and keep proper nouns and names in the original”
- [ ] “Translate it however, as long as the meaning is roughly there”
- [ ] “Please translate everything into phonetic symbols”

> Explanation: Specifying usage and keeping proper nouns reduces the loss of flavour; without it, terms from different regions easily get mixed.

**3. Xiaochen sent a long document to AI in one go and found the wording inconsistent from start to finish. What is the better approach?**
- [x] Translate it in parts, then ask for one final consistency check
- [ ] Just switch to another AI and translate again
- [ ] Delete the document and start over

> Explanation: Long text translated in one go easily ends up with inconsistent wording; translating in parts and then checking as a whole keeps it consistent.
:::

:::try[🧪 Try it]
Find a document you received recently (mask names and phone numbers first). Ask AI to say in one sentence what its topic is; then ask for “one sentence + five key points + a to-do list”; finally ask it to say “what this document does not mention”. Put the three answers side by side and see which part helps you most.
:::

:::challenge[🔥 Challenge]
Using the same document, ask AI for three versions: first, a 150-word conclusion version for your manager; second, a to-do list version for colleagues; third, an English translation. When they are done, pick one number or date and check it against the original. If one version clearly drifts from the original, write down what one sentence you would add to the prompt — and next time you will get a better result.
:::

:::key[🔑 Key terms]
**Prompt**: The instruction you give AI; the clearer it is, the more usable the result. **Summary**: Compressing a long document into key points — let the reader decide the length and the angle. **Action item**: A to-do list pulled from the document of “who, does what, by when”. **Citation**: Asking AI to say which part of the original its statement is based on. **Hallucination**: Content that AI states confidently but without any basis. **Rewrite**: Keeping the meaning and expressing it again for a different reader or tone. **Proper noun**: Words such as company names, product names and people's names that are usually not translated.
:::

:::exam[🏆 Chapter 3 exam]
**1. Which of the following ways of giving a document to AI makes it most likely that AI gets the complete content?**
- [x] Copying and pasting, or uploading an attachment
- [ ] Saying only the name of the document
- [ ] Pasting a link and not checking again

> Explanation: Copying and pasting, or uploading an attachment, delivers the content directly; giving only the name or only a link may make AI answer from memory.

**2. Before uploading a document that contains personal data, what should you do first?**
- [x] Mask names, phone numbers and the like, or replace them with codes
- [ ] Just rename the file
- [ ] Upload it several times so it remembers

> Explanation: Once sent, the data has been handed over; masking or replacing with codes protects personal data and also fits company rules.

**3. For a manager who “only wants to decide whether to approve”, what is the best opening for a summary?**
- [x] Start with a one-sentence conclusion
- [ ] Start with the full background history of the document
- [ ] Start by listing all attachment names

> Explanation: A manager needs to make a decision quickly; conclusion first, then reasons, is what makes it easy for them to judge.

**4. To get AI to write a summary that reads more like it is “for colleagues”, what should you add to the prompt?**
- [x] Who it is for, how long, and what the key points are
- [ ] Ask it to write as long as possible
- [ ] Tell it to freestyle

> Explanation: Without a specified reader and length, AI can only guess; state the audience and the key points clearly so the output is usable.

**5. What is the right attitude toward the page or paragraph location AI gives you?**
- [x] It can give a pointer, but you should turn back to the original and check
- [ ] It is always correct, no need to check
- [ ] If it speaks confidently, believe it

> Explanation: AI easily gets page numbers wrong or mixes up two versions; quoted text is useful as a reference, but the location should be checked by you.

**6. To find the differences between the old and new versions of a contract, which way of asking is the most practical?**
- [x] “Please list the differences in a table and flag what has been deleted”
- [ ] “Please rewrite the new version once”
- [ ] “Please guess whether the client will agree”

> Explanation: Comparing item by item and flagging deletions is the only way not to miss a high-impact change; rewriting or guessing will not help.

**7. When translating an English email, which requirement reduces mistakes most?**
- [x] Specify the usage, keep proper nouns, and check against the original after translating
- [ ] Tell it to translate as fast as possible
- [ ] Translate only the keywords

> Explanation: Specifying regional usage and how to handle proper nouns, plus proofreading, greatly reduces lost flavour and mistranslated terms.

**8. You want a “formal version” and a “friendly version” of the same content. What is the best way?**
- [x] Describe the audience and tone in the prompt and ask for both versions at once
- [ ] Send the same draft to everyone directly
- [ ] Let AI guess which one you want

> Explanation: State the audience and tone clearly and you get two ready-to-adapt versions in one go.

**9. AI's summary looks polished, but one sentence cannot be found in the original at all. What is the most likely cause?**
- [x] AI added a sentence of its own that sounds plausible
- [ ] Words were lost when the document was sent
- [ ] The reader misread it

> Explanation: AI sometimes presents unfounded content as if it were true; that is why asking for quotes and asking it to say “the document does not mention it” matters.

**10. After the summary is done, what is the one question most worth asking AI next?**
- [x] “What does this document not mention?”
- [ ] “Do you think this document is well written?”
- [ ] “Could you repeat that a few more times?”

> Explanation: Asking “what does it not mention” finds the gaps in the information for you, so you are not caught out the moment your manager or a colleague asks.
:::
