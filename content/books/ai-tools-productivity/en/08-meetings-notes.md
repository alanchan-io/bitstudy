---
title: 'Meeting Notes, Transcripts and Voice'
order: 8
level: 1
minutes: 18
summary: 'Put AI to work on meetings: get consent before recording, turn a transcript into meeting notes, correct speech-to-text output, and handle the agenda before and the follow-up after.'
---

:::note[📌 Chapter overview]
Meetings are one of the most common places people use an AI assistant — and one of the easiest places to cross a line. This chapter first asks "when may I record?", then shows how to turn a long transcript into a one-page set of meeting notes, explains how speech-to-text works and where it usually slips, and finally looks at how AI can help with the agenda before a meeting and the follow-up after it.
:::

## 8-1 Before you record: tell people, get consent, then press record

Many of us have been through this: a meeting ends, your notes are a few scattered words, and the next day you cannot remember "who was supposed to take care of that". Luckily, speech-to-text tools can now turn an entire meeting into a transcript, which you can hand to AI to turn into notes. But before you press the record button, think through three things: **the law, your company's rules, and how the people in the room feel**.

First, compare three ways of keeping a record:

| Approach | Do you need to ask others first? | Good for | What it costs you |
| --- | --- | --- | --- |
| Taking notes by hand or on your phone | No | Short meetings of three or four people; verbal hand-overs | Easy to miss things; takes time to tidy up |
| Recording it yourself, then using AI for a transcript | Yes — tell people and get their consent | Meetings where you need the full content | The audio has to be uploaded for processing |
| Built-in recording and transcript in meeting software | The software shows a recording notice, but you should still say so out loud | Online meetings | Check who has permission to record and where the files are stored |

### The law and company rules

Different places have different laws about recording other people's conversations: some require only one participant's consent, some require **every** participant's consent. We are not lawyers; the safest advice is one sentence: **say it clearly first, wait for everyone to nod, and if anyone objects, do not record.**

Check your company's rules too. Some companies forbid uploading meeting audio or transcripts to external cloud services; some allow only company-approved tools. Spending one minute before a meeting to ask "Does our company have a rule about recording?" can save a lot of trouble.

### What not to record

Even with everyone's consent, try not to leave audio or a transcript for the following:

- personal matters such as health, family problems or financial difficulties;
- salaries, performance reviews, personnel decisions;
- legal advice, complaints, cases under investigation;
- unpublished financial results, mergers and acquisitions, contract terms;
- personal data of customers or employees, such as phone numbers, addresses or ID numbers.

### Cloud transcription services upload your audio

Giving a recording to AI to turn into text usually means the audio is uploaded to that service's servers. Before you use it, check three things: **whether it will use your content to train models, how long it keeps it, and whether you can delete it**. Turn off training if you can; use the enterprise version if there is one; and if you are really unsure, go back to "just take notes on the key points".

One last reminder: **not every meeting needs a transcript.** For a short meeting of three or four people, a few key points plus action items are enough. Before you start, ask yourself: "Who will need to look back at the exact words later?"

:::tip[💡 Tip]
When recording starts, say one sentence out loud: "I'm starting the recording now so I can tidy up the notes afterwards — if anyone objects, please say so now." At the same time, write the date, time, attendees and place in your notes; when you check things later, that information is often more useful than the transcript.
:::

:::warning[⚠️ Common mistakes]
Do not think "only I will listen to it anyway" and record in secret. If a secretly recorded meeting is discovered, what gets damaged is trust among colleagues; in some places it may also break the law. **Ask first, record second** is the only safe order.
:::

:::example[📝 Example 1: Should this meeting be recorded?]
**Question**: Xiaoling is given three jobs: ① attend a five-person online project weekly meeting and write up the notes; ② sit in while her manager and a lawyer discuss how the company should handle a customer complaint; ③ organise two hours of paperwork and reports on her own. Which jobs are suitable for recording and which are not?

**Steps**:

1. The project weekly meeting: it needs decisions and action items on record, and the online meeting already has a recording feature → you may record, but tell people out loud and get their consent before you start.
2. Discussing the complaint with a lawyer: legal advice and a personal dispute are content that should not be kept as audio → do not record; take notes on the key points instead.
3. Organising paperwork and reports: this is not a meeting and there is no conversation to record → no recording needed.

**Answer**: ① Yes, after telling people and getting consent; ② not suitable — use notes instead; ③ no recording needed.
:::

:::example[📝 Example 2: Write the opening announcement]
**Question**: Xiaojie wants to announce the recording in one or two sentences at the start of the meeting. The announcement has to do three things at once: inform people, ask whether they agree, and explain the purpose and how the recording is kept.

**Steps**:

1. Inform: say that the meeting will be recorded and why.
2. Ask for consent: give people a chance to say no, and make clear that saying no will not affect the meeting.
3. Explain purpose and storage: for internal notes only, not shared outside.

**Answer**: "Everyone, I'd like to record this meeting so I can tidy up the notes afterwards. It's for internal use only, and I'll delete the original audio after the meeting. If anyone would rather not, we'll go back to taking notes on the key points — does everyone agree?"
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the safest way to record a meeting?**
- [x] Tell the attendees out loud before it starts and get everyone's consent
- [ ] Record quietly by yourself — after all, only you will hear it
- [ ] No need to ask anyone as long as the company called the meeting

> Explanation: Laws on recording vary from place to place; telling people first and getting their consent is the safest approach. A company meeting still deserves the same respect for the people in it.

**2. Which of the following is least suitable for recording in a meeting?**
- [x] Discussing a personal complaint case with a lawyer
- [ ] Discussing next week's project progress
- [ ] Setting next month's duty roster

> Explanation: Legal advice and personal disputes are private and sensitive, so they should not be kept as audio; project progress and the duty roster are ordinary meeting content.

**3. Before handing meeting audio to a cloud transcription service, what should you check first?**
- [x] Whether it trains models on your content, how long it keeps it, and whether you can delete it
- [ ] Whether the service's icon looks nice
- [ ] Whether the service supports emoji

> Explanation: The audio is uploaded to the service's servers, so you need to understand its data policy first; the look of the icon and emoji support have nothing to do with data safety.
:::

## 8-2 Turning a transcript into meeting notes

A **transcript** records word for word who said what and when; **meeting notes** are a short account of what was decided and who will do what. They serve different purposes and should not be mixed up:

| Item | Transcript | Meeting notes |
| --- | --- | --- |
| Content | Keeps the colloquial words, the repetition, the digressions | Keeps only decisions, action items and open items |
| Length | Very long — a one-hour meeting can run past ten thousand words | Usually one to two pages |
| Reader | Someone who needs to check the exact words | Attendees, managers, your future self at the next meeting |
| Who prepares it | A tool produces it | You and AI, together |

When you hand a transcript to AI, **tell it the format you want first**. The most practical meeting notes have three parts:

1. **Decisions**: what was decided at this meeting.
2. **Action items**: who does what, and by when.
3. **Open items**: things with no conclusion today that need to be picked up next time.

A prompt that works well looks like this:

> Below is the transcript of a meeting. Please split it into three parts: "Decisions", "Action items (owner, deadline)", "Open items". Keep each line to 30 words or fewer. If the transcript does not say who is responsible, write "to be confirmed". Do not add anything that is not in the transcript.

Notice the last sentence: **tell it not to fill in content of its own**. AI is very good at "rounding a sentence off", but the last thing you want in meeting notes is for it to turn "let's see" into "done next week".

:::tip[💡 Tip]
Ask it to **show its source**: have AI attach a timestamp (for example 00:14:32) or a quote to each decision. Then when you are unsure, you can go back and listen to that stretch instead of replaying the whole meeting.
:::

:::warning[⚠️ Common mistakes]
Do not send out AI-written notes exactly as they are. Names, numbers, dates and deadlines are where errors happen most; get it wrong once and the people in that meeting will be a little less sure about you for weeks.
:::

:::example[📝 Example 1: Turn a transcript excerpt into notes]
**Question**: Below is part of a meeting transcript: "Manager Wang asked: When is that poster due? Xiao Lin said: I can give you a draft before next Wednesday. Manager Wang said: Good, Thursday is the internal review, then. Xiao Lin said: Right, I'll take the lead on it. Oh, and the print shop's quote hasn't come in yet. Manager Wang said: Right, we'll look at that when the quote arrives. OK, let's talk about the venue next time." Please turn this into three-part notes.

**Steps**:

1. Find the decisions: Xiao Lin is responsible for the poster, the draft is due Wednesday, internal review on Thursday.
2. Find the action items: Xiao Lin, by Wednesday, submit the poster draft.
3. Find the open items: the print shop's quote has not arrived; the venue will be discussed next time.

**Answer**: Decisions: Xiao Lin is responsible for the poster; the draft is due Wednesday; internal review on Thursday. Action item: Xiao Lin, submit the poster draft by Wednesday. Open items: the print shop's quote has not arrived; the venue will be discussed next time.
:::

:::example[📝 Example 2: Spot what the notes added]
**Question**: The notes produced by AI say: "Manager Wang will notify the client next Tuesday and complete the signing by Friday." But what the transcript actually says is "please have Manager Wang contact the client sometime this week." What is wrong with these notes, and how should they be fixed?

**Steps**:

1. Compare with the transcript: the original words are "contact the client and see", with no mention of a date or a signing.
2. Notice that AI added a deadline and a commitment by itself — this is over-extrapolation.
3. Put the content back to what the transcript actually supports, and mark anything uncertain as "to be confirmed".

**Answer**: The notes sound more definite than the original words and could make people think a commitment was made. Change it to: "Manager Wang: contact the client this week (details to be confirmed)".
:::

:::quiz[🧠 Quiz 8-2]
**1. What are the usual three parts of meeting notes?**
- [x] Decisions, action items, open items
- [ ] Opening, middle, closing
- [ ] Strengths, weaknesses, suggestions

> Explanation: Meeting notes should let the reader see at a glance what was decided, who will do what, and what is still unresolved — hence decisions, action items and open items.

**2. Why add "do not add anything that is not in the transcript" when giving a transcript to AI?**
- [x] Because AI tends to turn uncertain remarks into definite conclusions
- [ ] Because the transcript is too long for AI to finish reading
- [ ] Because that makes the notes longer

> Explanation: AI tends to round sentences off and will add deadlines and commitments on its own; this instruction reduces that kind of invention.

**3. Which of these is least likely to appear in meeting notes?**
- [x] Filler such as "um", "yeah", "that thing", "you know what I mean"
- [ ] Who will finish what and by when
- [ ] Items on which this meeting reached no conclusion

> Explanation: Filler and digressions are dropped when the notes are written up; action items and open items are what the notes keep.
:::

## 8-3 Speech-to-text and transcribing by ear

**Speech-to-text** (also called speech recognition or transcription) works by slicing the sound into very small pieces, letting the computer guess which words each piece might match, and then smoothing the sentence with the rules of the language. It is impressive, but its job is really "guessing", so **something that sounds right is not necessarily written right**.

In practice, you can get the text in these ways:

| Source | How to use it | What to watch |
| --- | --- | --- |
| Recording on your phone or computer | Record the audio, then give the file to a transcription tool | Get consent first; keep the file safe |
| Built-in captions in meeting software | For example live captions and after-meeting transcripts in online meetings | Someone must turn it on and save it; set the permissions properly |
| A dedicated transcription tool | For example voice-memo and dictation apps | Read the data policy and the free-tier limits carefully |
| Transcribing by ear yourself | Type while you listen, or review afterwards | The most accurate, but the most time-consuming |

Names and features change over time; what matters is knowing that these kinds of options exist.

### The most common errors

| Type of error | Example | What to do |
| --- | --- | --- |
| Names of people and companies | "Chen Bojun" comes out as "Chen Bojun" with the wrong characters | Give AI a term list first |
| Technical terms | "PCIe" comes out as "P-C-I-E" spelled out wrongly | Provide a list of terms |
| Numbers and amounts | "One hundred and fifty thousand" heard as "five hundred thousand" | Go back to the audio for important numbers |
| Homophones | "approved" comes out as a similar-sounding word | Judge from the context |
| Accents and speaking speed | Speaking too fast, unclear pronunciation | Slow down, move closer to the microphone |
| Background noise | Keyboards, air conditioning, echo | Use noise reduction; move to a quiet room |
| Several people speaking at once | Talking over and interrupting each other | Speaker identification is limited; label by hand |

### How to correct it: give it a term list first

When transcription is done, the first thing is not to rush into tidying up — it is to **correct**. The most effective method is to put a "term list" into your prompt first:

> These are the attendees and proper nouns for this meeting: the attendees are Wang Mingde, Lin Yijun and Chen Bojun; the proper nouns are PCIe, the BI report, the North District warehouse and the autumn season. Please correct only the errors that this term list covers, and do not rewrite anything else.

There is also a practical limit to accept: **"who said it" is often misidentified**. In a meeting with several people, speaker identification is not always accurate, and the system may credit A's words to B. When you mark an "owner", replay the audio or check with the people in the meeting — do not trust the speaker labels completely.

:::tip[💡 Tip]
Before the meeting, put the attendees' names, company names, project codes and product names into a short "term list" and hand it to AI to correct the transcript as soon as it is ready. Five minutes of preparation beforehand can save an hour afterwards.
:::

:::warning[⚠️ Common mistakes]
A recording is company data just like a transcript. Do not, for convenience, upload a client meeting's audio to an unknown website, or process a confidential company meeting with your personal free account.
:::

:::example[📝 Example 1: Correct this transcript]
**Question**: The transcript of a meeting contains this passage: "This time the P-C-I-E card has to be looked at together with the B I report, and it has to reach the North District warehouse before the autumn season." Explain how you would correct it.

**Steps**:

1. Judge from the context: the meeting is about hardware purchasing and reports, so "P-C-I-E" should be "PCIe".
2. There is an extra space in "B I"; it should be written "BI".
3. Put the term list in the prompt and ask it to "correct only the errors, do not rewrite".

**Answer**: Attach the term list (PCIe, BI report, autumn season, North District warehouse) to the prompt and ask AI to fix only the matching errors, giving: "This time the PCIe card has to be looked at together with the BI report, and it has to reach the North District warehouse before the autumn season."
:::

:::example[📝 Example 2: How should this meeting be recorded?]
**Question**: Xiaomei has to keep a record of a 45-minute online meeting, but someone in it will talk about taking sick leave for feeling unwell. What should she do?

**Steps**:

1. Health is personal and private, so a full recording is not appropriate.
2. She can ask everyone to agree to record only the "topic discussion" part, or stop recording when private matters come up.
3. If recording in parts is not possible, fall back to taking notes herself: just write down the decisions and action items clearly.

**Answer**: Do not record the whole meeting; with everyone's consent, record only the part where the topic is discussed, or pause the recording when private matters come up; the simplest option is to switch to taking notes on the key points.
:::

:::quiz[🧠 Quiz 8-3]
**1. Which kind of content is speech-to-text most likely to get wrong?**
- [x] Names of people, proper nouns and numbers
- [ ] The word "yes" and the word "no" in ordinary speech
- [ ] Where full stops and commas go

> Explanation: Speech recognition guesses which words the sounds match; names, technical terms and numbers give it nothing to guess from, so they are where it slips most.

**2. After transcription, what is the most efficient order for correcting it?**
- [x] Give a term list so AI fixes only the errors, then have a person check the important numbers
- [ ] Send it out as is and ask the recipients to fix it
- [ ] Delete the whole transcript and record it again

> Explanation: A term list fixes most proper nouns quickly; numbers that carry responsibility still have to be checked by a person against the audio.

**3. In a meeting with several people, can you fully trust the "speaker" labels the system gives?**
- [x] Not necessarily — speaker identification is limited, so replay the audio to confirm anything important
- [ ] Yes — the system never mixes people up
- [ ] Yes — everyone's voice is different

> Explanation: Speaker identification is not 100 percent accurate, and it mislabels more easily when several people talk over each other; anything about "who is responsible" needs a human check.
:::

## 8-4 Before and after: agenda, tracking and follow-up

A meeting does not begin when someone says "let's start", nor does it end when people leave. AI can help at three points in time:

| Timing | What you can ask AI to do | What to watch |
| --- | --- | --- |
| Before | Draft the agenda, organise pre-reading, list questions to ask | You still decide the agenda and the priorities |
| During | Produce the transcript and live captions, record action items | Get consent first |
| After | Write up the meeting notes, draft a reminder email, build a tracking table, prepare the next agenda | Check names and dates yourself |

### Before: have an agenda first, then meet

A meeting with no agenda easily turns into "let's talk about whatever comes up". You can ask AI to draft one; the example below shows how:

> I am holding a 30-minute discussion on "new packaging design", with a designer, a marketing person and a purchasing person attending. Please draft an agenda for me in five time slots with the minute marks, with only one question in each slot, and leave the last 5 minutes to confirm action items.

After you get the draft, adjust it yourself: put the most important topic first, and think about "what materials should everyone read before the meeting".

### After: turn action items into things that actually get done

Sending out the notes is only the first step. What really makes a meeting effective is **tracking**:

1. Turn the action items into a tracking table: task, owner, deadline, status (not started / in progress / done).
2. Ask AI to turn the action items into a reminder email and send it to the people concerned.
3. Before the next meeting, ask AI to put last time's action items as the first agenda item: "Which action items from the last meeting are still not done?"

### A few handy prompt templates

- "Using these meeting notes, write a follow-up email to the attendees. The point is to remind them of three action items and their deadlines. Keep the tone polite and under 200 words."
- "Turn the open items in these meeting notes into a draft agenda for the next meeting."
- "This is the action-item list from my last meeting. Please put it into a table with the columns task, owner, deadline and status."

:::tip[💡 Tip]
In the last two minutes of a meeting, have everyone confirm the action-item list on the spot: read out the owner and deadline for each item once. Action items confirmed this way are far less likely to cause disputes when you send the reminder email, and AI is less likely to get them wrong when it writes them up.
:::

:::warning[⚠️ Common mistakes]
Do not let AI send meeting notes or reminder emails automatically. It might send an internal draft, a remark made in the heat of the moment, or wrong information to the wrong people. The "send" button should always be pressed by you.
:::

:::example[📝 Example 1: Draft a meeting agenda]
**Question**: Xiao'an is holding a 20-minute meeting on "website redesign progress", with one engineer and one designer attending. Please draft an agenda for him.

**Steps**:

1. Decide the purpose of the meeting: confirm progress, find what is stuck, and set the next deadline.
2. Split it into four slots: progress reports, what is stuck, deciding the next step, confirming action items.
3. Mark the minutes on each slot and write down the question to ask.

**Answer**: ① 0–5 minutes: each person reports current progress. ② 5–10 minutes: what is stuck right now, and who needs to help? ③ 10–17 minutes: decide next week's priorities. ④ 17–20 minutes: confirm action items and deadlines.
:::

:::example[📝 Example 2: Turn action items into a follow-up email]
**Question**: The meeting decided: Xiao Lin will submit the poster draft by Wednesday; Manager Wang will contact the client this week; the venue is to be confirmed. Write a follow-up email of under 150 words to the attendees.

**Steps**:

1. Start with the purpose of the email: thank everyone for meeting, and remind them of three things.
2. List the action items as bullets, with owner and deadline.
3. Add a line saying "if anything is wrong, please reply", so people can correct it.

**Answer**: "Hello everyone, thank you for today's meeting. The action items are as follows: 1. Xiao Lin will submit the poster draft by Wednesday; 2. Manager Wang will contact the client this week; 3. the venue is to be confirmed. If anything above is wrong, please reply today. Thank you."
:::

:::quiz[🧠 Quiz 8-4]
**1. Before a meeting begins, which job is AI best suited to help with?**
- [x] Drafting the agenda and a pre-reading list
- [ ] Deciding whether this meeting should be held at all
- [ ] Reporting to your manager on your behalf

> Explanation: AI can draft the agenda and pre-reading first and you decide on them; whether to meet and whom to report to are for people to decide.

**2. Why is it not advisable to let AI send meeting notes automatically?**
- [x] The notes may contain errors or things that should not leave the team, so a person must check before sending
- [ ] Because AI cannot write emails
- [ ] Because sending email costs money

> Explanation: What AI writes may be wrong, and internal drafts or sensitive information might leak; the "send" action must be confirmed by a person.

**3. Before the next meeting, what is the best thing to ask AI to do first?**
- [x] Turn the unfinished action items from last time into the first agenda item
- [ ] Reread last time's transcript from start to finish
- [ ] Delete the notes of the last meeting

> Explanation: Following up last time's action items is what makes a meeting effective; list them in the agenda first so they are not forgotten the moment the meeting ends.
:::

:::try[🧪 Try it]
Find a real meeting-notes document you already have (or write a short made-up transcript yourself) and follow this chapter's instructions to have AI produce the three-part format "decisions / action items / open items", with a timestamp or a quote after each line. When it is done, pick two lines and compare them against the original to see whether AI added anything or missed anything.
:::

:::challenge[🔥 Challenge]
Before your next meeting, prepare a "meeting pack": ① ask AI to draft an agenda from your goal; ② write a short statement saying whether the meeting will be recorded; ③ after the meeting, give the transcript to AI — attach a term list first to fix the errors, then produce the three-part notes; ④ turn the action items into a follow-up email. When you are done, compare: how much time did you spend? Compared with taking notes by hand before, which parts really got faster, and which parts still have to be done by you?
:::

:::key[🔑 Key terms]
**Transcript**: a word-for-word written record of who said what at a meeting. **Meeting notes**: a short document recording decisions, action items and open items. **Speech-to-text**: the technology that turns speech into text; also called speech recognition. **Term list**: a list of names, company names and technical terms prepared before a meeting, used to correct transcription errors. **Speaker identification**: working out who said a given sentence; in meetings with several people it often needs a human check. **Cloud transcription**: uploading audio to an online service to turn it into text; read the data policy before you use it.
:::

:::exam[🏆 Chapter 8 exam]
**1. What is the most appropriate first step when recording a meeting?**
- [x] Tell the attendees and get their consent first
- [ ] Send the recording to a friend to listen to first
- [ ] Send the meeting notes out first

> Explanation: Telling people and getting consent before recording is the safest approach both legally and in terms of relationships.

**2. What are the three most important parts of meeting notes?**
- [x] Decisions, action items, open items
- [ ] Opening, discussion, adjournment
- [ ] Strengths, weaknesses, conclusion

> Explanation: Meeting notes should let the reader quickly grasp what was decided, who will do what, and what is still unresolved.

**3. What is the difference between a transcript and meeting notes?**
- [x] A transcript keeps every spoken word; notes keep only decisions and action items
- [ ] The two are exactly the same
- [ ] A transcript is shorter than the notes

> Explanation: A transcript is the word-for-word spoken content; meeting notes are the condensed key points, usually much shorter.

**4. What kind of content does speech-to-text most often get wrong?**
- [x] Names of people, proper nouns and numbers
- [ ] Weather and dates
- [ ] How many punctuation marks there are

> Explanation: Speech recognition guesses which words the sounds match; names, technical terms and numbers give it nothing to guess from, so they have the highest error rate.

**5. What is the most effective way to correct transcription errors?**
- [x] Give a term list first and ask AI to fix only the matching errors
- [ ] Ask AI to rewrite the whole transcript
- [ ] Record the whole transcript again

> Explanation: A term list lets AI fix names and technical terms precisely without rewriting the rest of the content along the way.

**6. How should you treat the "speaker" labels the system gives in a meeting with several people?**
- [x] They are not necessarily accurate; where responsibility matters, replay the audio to confirm
- [ ] They are always accurate; no need to check
- [ ] Speaker labels are completely useless

> Explanation: Speaker identification is not 100 percent accurate, so a person should check the important parts — but it is still a useful reference when writing up notes.

**7. What is AI best suited to do before a meeting?**
- [x] Draft the agenda and a pre-reading list
- [ ] Decide for you whether the meeting should happen
- [ ] Attend the meeting for you

> Explanation: AI can draft the agenda and reading list first and you adjust them; whether to meet is still for people to decide.

**8. Before handing meeting audio to a cloud transcription service, what should you check above all?**
- [x] Whether it uses your content to train models, how long it keeps it, and whether you can delete it
- [ ] Whether the service's interface is in English
- [ ] Whether the service's colours look nice

> Explanation: The audio is uploaded to the service's servers, so you need to understand its data policy first — especially model training, retention period and deletion.

**9. What should you do when AI's meeting notes contain something that does not match the transcript?**
- [x] Go back, compare with the transcript and correct it; mark anything uncertain as "to be confirmed"
- [ ] Send it out anyway — the content is roughly the same
- [ ] Delete the transcript and keep only AI's version

> Explanation: Notes that sound more definite than the original words cause misunderstandings; correct them against the transcript and mark what is uncertain.

**10. Which of the following is least suitable for recording in a meeting?**
- [x] Salary reviews and legal advice
- [ ] Project progress reports
- [ ] Next month's event planning

> Explanation: Salary reviews and legal advice involve private and sensitive content and should not be kept as audio; progress reports and event planning are ordinary meeting content.
:::
