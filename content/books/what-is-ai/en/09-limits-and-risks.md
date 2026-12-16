---
title: 'AI''s Limits, Bias and Safety'
order: 9
level: 1
minutes: 18
summary: 'AI is not all-powerful: it carries the prejudices in its data, can say something wrong with a straight face (hallucination), and may infringe privacy and copyright. This chapter looks at where these risks come from, and which safety principles to hold to when using AI.'
---

:::note[📌 Chapter overview]
So far you have learned how AI works; this chapter is about “how it can go wrong”. You will see that bias is not the computer being malicious but a problem with the data; that “hallucination” is not deliberate deception but the model chaining words; and privacy, copyright and safety rules — the self-protection knowledge you most need when using AI.
:::

## 9-1 Bias: whatever is in the data, the model learns

If prejudice is hidden in the training data, the model will learn that prejudice. This is called **data bias**, and it has several common sources:

| Source of bias | Example |
| --- | --- |
| The data itself is incomplete | Images were only collected from one group of people, so the model is not familiar with other groups |
| Historical data reflects past unfairness | In the past a certain kind of job was mostly held by one gender, so the model learns “this kind of person is more suited” |
| The annotator's subjective judgement | The annotator feels a certain accent is “unprofessional” |
| Sampling is skewed | Only data from the internet is used, so people who are not online are not represented |

Let's look at a few well-known real situations (described in a simplified way):

- **Recruitment system**: A company trained a screening model on the past ten years of résumés. Because most people hired in the past were men, the model learned “men are more suitable” and lowered the scores of women's résumés.
- **Face recognition**: If most training images are of light-skinned people, the model more easily mistakes people with dark skin.
- **Speech recognition**: If one accent appears rarely in the data, the error rate when recognising that accent is markedly higher.

Note this: **bias is not always visible.** A model with 95% overall accuracy may have only 60% for some small group; if you do not check separately, you would never know.

And bias can be “amplified”: the model learns “this person looks more like an engineer”, so it recommends more engineering jobs to them, and over time this reinforces the data, making an originally small bias bigger and bigger.

:::tip[💡 Tip]
When using AI's results, ask one more question: “Whose data was this model trained on? Is my situation like those people's?” This question can help you avoid many misjudgements caused by bias.
:::

:::warning[⚠️ Common mistakes]
“Computers are objective” is a common misunderstanding. A computer has no opinions of its own, but the data it learns from comes from people, and the unfairness in that data is learned exactly as it is; so “whatever the model says is neutral” does not hold.
:::

:::example[📝 Example 1: Where does the bias come from?]
**Task**: A company trains an AI to screen résumés on “the records of employees hired over the past ten years”, and women applicants end up with lower scores. Where might the problem be?

**Steps**:

1. The hiring results of the past ten years may themselves contain gender bias (most people hired then were men).
2. The model treats “what the people hired in the past looked like” as “what a good employee looks like”.
3. So women's résumés lose points for “not looking like the people hired in the past”.

**Answer**: The bias comes from “the historical data itself being unfair”; the model just learned it.
:::

:::example[📝 Example 2: Overall accuracy hides bias]
**Task**: A face recognition system has 96% overall accuracy, but for one group of people the accuracy is only 70%. Is this a problem?

**Steps**:

1. 96% overall looks good.
2. But one group only gets 70%, which means it is very unfair to them and error-prone.
3. If you look only at the overall average, this problem is hidden.

**Answer**: Yes, there is a problem. You have to check performance separately for different groups, not just look at overall accuracy.
:::

:::quiz[🧠 Quiz 9-1]
**1. Where does AI's bias most often come from?**
- [x] The training data itself contains prejudice or is incomplete
- [ ] Because computers have emotions
- [ ] Because the code uses too many spaces

> Explanation: The model learns from the data; bias or gaps in the data get learned and become systematic bias.

**2. Why might “96% overall accuracy” hide a problem?**
- [x] Some groups may perform very poorly, hidden by the average
- [ ] Because 96% is unreasonably high
- [ ] Because accuracy cannot be used

> Explanation: Looking only at the overall average ignores differences; you have to check group by group to know who the model is unfair to.

**3. Why is “computers are objective” not correct?**
- [x] The data the model learns from comes from people, and unfairness in it gets learned
- [ ] Because computers tell lies
- [ ] Because computers are bought with money

> Explanation: A computer has no position of its own, but the data and annotations come from people, so prejudice can be brought into the model.
:::

## 9-2 Hallucination and false information

Chat AI has a very famous problem: **it states wrong content with a completely straight face**, including book titles that do not exist, fabricated citations, and made-up regulations. This is called **hallucination**.

Why does this happen? Go back to Chapter 8: a language model's job is to “guess the next word”. Its goal is to write text that **looks plausible**, and “plausible” does not mean “correct”. When it doesn't know the answer, it does not say “I don't know”; it writes an answer that “sounds right”.

Common forms of hallucination:

| Form | Example |
| --- | --- |
| Fabricated facts | Stating a legal provision or historical event that does not exist |
| Fabricated citations | Citing a study that cannot be found, or an author who does not exist |
| Miscalculated numbers | Calculating in an apparently careful way, but getting it wrong |
| Mixing things up | Putting A's affair onto B |
| Outdated information | Answering today's question with data from years ago (if it is not connected to the internet) |

There is a more serious related risk called **deepfake**: using generative AI to make realistic fake videos or fake voices. Someone can make a video of a celebrity “saying something they never said”. This can be used for scams, spreading rumours and damaging people's reputations.

| Risk | Everyday example | How to guard against it |
| --- | --- | --- |
| Hallucination | The source AI gives cannot be found | Search again with a search engine and find the original source |
| Fake video / fake voice | A “celebrity” tells you to transfer money | Don't rely on the video alone; confirm with the person or an official channel |
| Fake news | Content written by AI is shared widely | Check whether the publisher is a trustworthy source; cross-check |
| AI impersonating a relative | Someone posing as your grandchild calls for money | Call back to confirm; ask something only you would know |

The quickest saying for fighting false information is: **“If you can't find the source, don't believe it.”** Ask AI for its sources, then actually check whether the source exists and whether it says that.

:::tip[💡 Tip]
When AI gives you a citation or a number, actually look it up with a search engine. If you cannot find it, or find something different, you know it may have hallucinated.
:::

:::warning[⚠️ Common mistakes]
The attitude “AI is right most of the time, so an occasional mistake doesn't matter” is dangerous. In important matters like medicine, law and finance, a single error can cause great loss; important decisions must be checked against reliable sources.
:::

:::example[📝 Example 1: Is this a hallucination?]
**Task**: Xiaoming asks AI: “Which book talks about this method?” AI replies with a book title and an author. Xiaoming cannot find the book in bookshops or online. What is the problem?

**Steps**:

1. AI needs to give an answer that “looks plausible”.
2. It combines several common book titles and authors.
3. The book does not actually exist → this is a hallucination (a fabricated citation).

**Answer**: This is a hallucination. It made up a book that does not exist, so you must always verify before citing the material AI provides.
:::

:::example[📝 Example 2: Deepfake scam]
**Task**: Xiaomei's grandmother gets a video call showing her grandchild, who says he urgently needs money transferred. What is the safer thing for the grandmother to do?

**Steps**:

1. Today's AI can make realistic fake faces and fake voices.
2. Phone the grandchild himself or another family member to confirm.
3. Ask a question only family members know.

**Answer**: Hang up first, then call the grandchild or family using a number you know to confirm; don't transfer money based only on the video call.
:::

:::quiz[🧠 Quiz 9-2]
**1. What is a “hallucination”?**
- [x] AI stating incorrect content with a completely straight face
- [ ] The computer screen flickering
- [ ] A program error that needs a restart

> Explanation: A hallucination is AI producing content that looks plausible but is wrong or even fabricated, such as citations that do not exist.

**2. Why do language models hallucinate?**
- [x] Their job is to write plausible text, not to state facts
- [ ] Because they deliberately want to deceive
- [ ] Because they cannot see the screen clearly

> Explanation: The core of a language model is “chaining words”; when it does not know the answer, it still writes an answer that sounds right.

**3. What is a “deepfake”?**
- [x] A realistic fake video or fake voice made with AI
- [ ] A new kind of screen
- [ ] A kind of password protection

> Explanation: Deepfakes are a risk created by generative AI; they can make fake videos of celebrities or impersonate relatives' voices.
:::

## 9-3 Privacy, copyright and environmental considerations

Besides bias and hallucination, there are a few other things to watch when using AI.

**1. Privacy: what data have you fed to AI?**

Many free AI services use your conversations to improve the model. That means:

- Don't enter sensitive data such as ID numbers, bank account numbers, passwords or home addresses.
- Don't upload other people's photos or documents that you have no right to share.
- Before using it at work or school, check the rules: some organisations forbid pasting internal data into external AI.

Also be clear about the difference between “training data” and “your conversation”: if a service says “your input will not be used for training”, that is a safer practice, but it is still not something to be completely relaxed about.

**2. Copyright and originality**

- What AI learned comes from the huge amount of work on the internet, so its output may be very similar to someone else's work.
- Some image generation tools produce pictures “very much in the style of a certain painter”, which may be controversial.
- When you use AI-generated content as homework or a piece of work, follow your school's or the organiser's rules on labelling; some places forbid using it.

**3. Data and electricity: AI has a cost too**

Training a large model takes a long time and uses a lot of electricity and water (for cooling); every conversation uses computing power. This does not mean you can't use it — it is worth being conscious of: don't ask a thousand times about small things, and try to state your question clearly and get it right in one go.

| Consideration | What you should do |
| --- | --- |
| Privacy | Don't paste confidential information, personal data or passwords into AI |
| Copyright | Don't ask AI to imitate the style of a particular living artist; mark citations |
| School rules | Read the rules before use, and state the extent of use in your homework |
| Environmental resources | State your question clearly once; avoid needless repeated use |

:::tip[💡 Tip]
Treat the AI chat box like a “public noticeboard”: anything you write in it should first be assumed possibly visible to others. Thinking this way stops a lot of data from being posted by accident.
:::

:::warning[⚠️ Common mistakes]
“I only sent my own data, so it's fine, right?” — If what you paste is a patient's medical record, a client's personal data, or a company's unreleased plans, that is other people's privacy and confidential information too, and not something you can decide on your own.
:::

:::example[📝 Example 1: Can I paste this first?]
**Task**: Xiaohua wants to paste a “client list” into AI and ask it to organise it into a table. Is that OK?

**Steps**:

1. The client list contains other people's names, phone numbers and other personal data.
2. This data is not yours; you have no right to paste it into an external service.
3. The right approach is to remove personal data first (for example use code names), or use a tool the company allows.

**Answer**: No. Remove personal data first or use a tool the company allows; you cannot paste client data directly into a public AI service.
:::

:::example[📝 Example 2: AI's electricity cost]
**Task**: Someone says “every answer from AI uses a lot of electricity”. How does this relate to our habits when using AI?

**Steps**:

1. The bigger the model and the more complex the question, the more computing power is needed.
2. If every time you use a very long conversation to ask a tiny question, there is a lot of waste.
3. Stating what you need clearly and getting to the point in one go reduces unnecessary use.

**Answer**: Using AI has an energy cost, so stating questions clearly and avoiding needless repeated use is the more responsible approach.
:::

:::quiz[🧠 Quiz 9-3]
**1. Which of the following data is least suited to pasting into a chat AI?**
- [x] A client's ID number and phone number
- [ ] A publicly available news report
- [ ] A story you wrote yourself

> Explanation: Personal data is other people's privacy and confidential information and cannot be pasted into external AI services at will; public content and your own original writing are less of a problem.

**2. Why should you check your school's or company's rules before using AI?**
- [x] The rules may forbid pasting internal data into external services, or require you to state the extent of use
- [ ] Because the rules are always strict
- [ ] Because the rules have nothing to do with AI

> Explanation: Different settings have different boundaries for AI use; following the rules avoids leaks and disputes.

**3. What does “treat the AI chat box like a public noticeboard” mean?**
- [x] Assume data you paste in may be seen by others, so think it through first
- [ ] You should post adverts on it
- [ ] You can paste anything you like

> Explanation: This is a metaphor reminding you to protect your privacy: sensitive data should not be pasted into external AI services.
:::

## 9-4 Safety rules for using AI

Let's gather this chapter's key points into a set of rules you can carry with you. Run through them in your head before each use of AI:

| Rule | In plain words | Common mistake |
| --- | --- | --- |
| **1. Verify facts** | For important matters, always check the source; don't rely on what AI says alone | Believing the citations and numbers AI gives directly |
| **2. Protect privacy** | Don't upload personal data, passwords or confidential information | Pasting a client list and still feeling safe |
| **3. Watch for bias** | Think about whether the result is fair to different groups | Assuming a computer is always objective |
| **4. Stay sceptical** | Ask “how does it know”, not just “what does it say” | Believing something because the tone is confident |
| **5. A person makes the final decision** | AI gives advice; the decision and the responsibility are with people | Letting AI directly decide who gets hired |
| **6. Respect the boundaries** | Use it according to school, company and legal rules | Pasting the whole assignment into AI and handing it in |

The last rule, “a person makes the final decision”, is especially important. AI is not a subject of legal responsibility: when something goes wrong, money is lost or someone is hurt, a person has to answer for it. So:

- Medical judgements must in the end go to a doctor.
- Whether a loan is approved must in the end be decided by someone responsible.
- Whether content is published or something is said is your responsibility.

Use a metaphor: AI is like a very enthusiastic consultant — you ask for their opinion and a draft, but the person who signs and stamps is you. **“AI said so” is not an excuse.**

:::tip[💡 Tip]
Keep “what AI helped me think of” and “what I have verified” separate. In a report you can write “the first draft was produced with the help of AI; the content has been separately verified” — that kind of honesty makes people trust you more.
:::

:::warning[⚠️ Common mistakes]
Don't treat AI's advice as a substitute for professional advice. For important matters such as medicine, law and investment, find a licensed professional; AI can only help you organise information and prepare questions.
:::

:::example[📝 Example 1: Should she follow it?]
**Task**: AI tells Xiaofang: “This symptom may be a certain disease; you should take a certain medicine.” What should Xiaofang do?

**Steps**:

1. Medical advice must never rely on AI alone.
2. She can ask AI to help organise “what the possible causes are and which questions to ask the doctor”.
3. The actual diagnosis and medication must come from a doctor.

**Answer**: Don't take the medicine based on that. She can ask AI to help organise information and questions, then go to a doctor to confirm.
:::

:::example[📝 Example 2: Who is responsible?]
**Task**: A company uses AI to screen out an applicant, and later it is found to be because of gender bias. How should responsibility be viewed?

**Steps**:

1. If the company adopts this system, it has to answer for the system's decisions.
2. If the system is biased, the company should check it, fix it and provide a channel for complaints.
3. You cannot say “AI decided, not us” to shift responsibility.

**Answer**: The responsibility lies with the organisation and people using AI; they should answer for the bias, fix the system and protect the applicant's rights.
:::

:::quiz[🧠 Quiz 9-4]
**1. Which of the following is a correct rule for using AI?**
- [x] Verify the source of important facts yourself
- [ ] Do whatever AI says
- [ ] Paste your password into AI and ask it to remember it

> Explanation: Verification is the most important self-protection habit for users; AI's content may be wrong, and confidential information should not be handed to it to keep either.

**2. Can “AI said so” be used as an excuse to shift responsibility?**
- [x] No — the final decision and the responsibility are with people
- [ ] Yes, because AI decided
- [ ] It depends on the weather

> Explanation: AI cannot bear responsibility; whether to adopt its advice is decided by a person, so the responsibility falls on people.

**3. What role is AI suited to in professional matters such as medicine and law?**
- [x] Helping organise information and prepare questions, with the final judgement made by a professional
- [ ] Replacing doctors and judges
- [ ] Not allowed to touch them at all

> Explanation: AI can help organise information and draft questions, but judgement and decisions must be made by someone with professional qualifications.
:::

:::try[🧪 Try it]
Think of an AI service you have used recently and write down “what data it might have collected about you”: what you typed, what you uploaded, whether you pressed voice input. Then think about whether there is anything you should not have entered.
:::

:::challenge[🔥 Challenge]
Imagine a piece of fake information made with AI (for example “a celebrity claims something”), and write a three-step verification checklist saying how you would judge whether it is true or false.
:::

:::key[🔑 Key terms]
**Data bias**: incompleteness or unfairness in the training data, learned by the model as prejudice. **Hallucination**: AI producing content that looks plausible but is wrong or fabricated. **Deepfake**: a realistic fake video or fake voice made with generative AI. **Privacy**: protecting your own and other people's personal data from misuse. **Human in the loop**: keeping a person to do the final confirmation and take responsibility. **Responsible AI use**: verify, protect privacy, respect copyright, and let a person be responsible.
:::

:::exam[🏆 Chapter 9 exam]
**1. Where does AI's bias most often come from?**
- [x] The training data itself is biased or incomplete
- [ ] Computers have emotions
- [ ] The program is set by default to like certain people

> Explanation: The model learns from the data, and the data's bias is learned as the model's prejudice.

**2. Why is reporting only “95% overall accuracy” not enough?**
- [x] You need to look group by group to know who it is unfair to
- [ ] Because 95% is too high
- [ ] Because accuracy is meaningless

> Explanation: The overall number may hide the fact that some groups perform very poorly, so they have to be checked separately.

**3. What is a “hallucination”?**
- [x] AI producing content that looks plausible but is wrong or fabricated
- [ ] Screen flickering
- [ ] The model not getting enough sleep

> Explanation: A hallucination is AI producing wrong content with a straight face, including invented entities and citations.

**4. Why do language models hallucinate?**
- [x] Their goal is to write plausible text, not to state facts
- [ ] They intend to deceive
- [ ] They have read too little data

> Explanation: What the model does is “chain words”; when it does not know the answer it may still write content that sounds plausible.

**5. What is a “deepfake”?**
- [x] A realistic fake video or fake voice generated with AI
- [ ] A kind of screen technology
- [ ] A kind of gaming equipment

> Explanation: Deepfakes are a risk from the misuse of generative AI, and can be used to spread rumours and commit fraud.

**6. What is the safest thing to do when you get a “video call from your grandchild asking for money”?**
- [x] Hang up, then call the grandchild or family to confirm
- [ ] Transfer the money immediately
- [ ] Give the account and password to the caller

> Explanation: Video and voice can be faked by AI; confirm through your own channels and don't transfer money based only on the video.

**7. Which of the following data must not be pasted into an external AI service?**
- [x] A client's ID number and phone number
- [ ] A piece of public news
- [ ] A public formula

> Explanation: Personal data is other people's privacy and confidential information and cannot be pasted into external services on your own.

**8. In important decisions such as medicine and law, what role should AI play?**
- [x] Helping organise information and prepare questions, with the final judgement by a professional
- [ ] Directly replacing doctors and judges
- [ ] Nothing to do with the profession at all

> Explanation: AI can help organise information and raise questions, but professional judgement and responsibility must be handled by professionals.

**9. What does “human in the loop” mean?**
- [x] Keeping a person to do the final confirmation and take responsibility
- [ ] Putting the computer in the middle of people
- [ ] People standing in a circle

> Explanation: Human in the loop means keeping a person's final confirmation in the system, with a person taking responsibility and avoiding full automation.

**10. Which of the following is correct?**
- [x] AI can give advice, but the final conclusion and the responsibility are with people
- [ ] AI has a sense of responsibility and can answer for people
- [ ] If you hand the responsibility to AI, you are no longer wrong

> Explanation: AI cannot bear responsibility; the people using it must judge and take responsibility.
:::
