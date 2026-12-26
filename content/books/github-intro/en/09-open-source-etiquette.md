---
title: 'Open Source Etiquette, Licences, and Disclosing AI Use'
order: 9
level: 2
minutes: 24
summary: 'Understand the differences between common open source licences, learn to read the rules before joining a project, disclose AI use honestly, and collaborate in a way that respects maintainers and their time.'
---

:::note[📌 Chapter overview]
Putting code publicly on GitHub does not mean anyone may use it however they like; each project's licence and participation rules are the starting point for collaboration. This chapter first distinguishes common licences such as MIT, Apache-2.0, and GPL, then explains how to read the README, CONTRIBUTING, and code of conduct, how to disclose the use of AI tools honestly, and how to respect maintainers, their time, and their decisions. These seemingly "soft" points of etiquette often decide whether a contribution is taken seriously.
:::

## 9-1 An introduction to open source licences: public does not mean free to use however you like

When people see a public repository on GitHub, their first reaction is often "I can download it, so it is free for me to use however I want". This is a common misunderstanding. **Public only means you can see the code; whether you may copy it, modify it, redistribute it, or use it in a commercial product depends on the licence the project uses.**

A licence is a permission the author has written in advance: it explains the conditions under which users may use the work. If there is a `LICENSE` file on the right side of a GitHub repository or in its file list, that is usually the full text of the project's licence. The following three are the most common code licences:

| Licence | Type | Main obligations for users | In one sentence |
| --- | --- | --- | --- |
| MIT | Permissive | Keep the copyright notice and the licence text | You may use it almost however you like, including commercially, but you must keep the attribution notice |
| Apache-2.0 | Permissive | Keep the copyright and licence notices; if there is a `NOTICE` file, keep that too; mark files you have modified | Similar to MIT, but with more complete terms and a patent grant |
| GPL (for example GPL-3.0) | Copyleft | When distributing derivative works, release the source code under the same licence | You may use it, but when you distribute a modified version, others must be able to get the source code too |

A few important ideas:

- **"Free" does not mean "no conditions"**: both MIT and Apache-2.0 allow commercial use, but "keeping the copyright notice" is a condition that must be obeyed, not an optional courtesy.
- **The focus of GPL is distribution**: modifying GPL code privately for your own use is usually unaffected; but when you distribute the modified version to others (for example by releasing a product), you must provide the source code under GPL and keep the same licence.
- **Apache-2.0 adds patent terms**: contributors also grant the right to use related patents; if a user brings patent litigation against the project, the licence may terminate. This is one reason large company projects prefer Apache-2.0.
- **Documentation and assets often use a different kind of licence**: text, images, and teaching materials commonly use Creative Commons (CC) licences, such as CC BY (usable with attribution) and CC BY-SA (attribution required, and derivative works must be shared in the same way). Code should use a code licence; do not mix them up.

**Projects with no licence**: if a repository has no `LICENSE` file, the default is that **the author reserves all rights**. You may browse it on GitHub and use the fork feature GitHub itself provides, but that does not mean you may copy the code into your own project, rename it and publish it, or sell it. If you want to use it, contact the author for permission first, or choose an alternative with a clear licence instead.

When choosing a licence for your own repository, you can think about it like this:

1. You want as many people as possible to use it, with the simplest conditions → MIT.
2. The project may involve patents and you want complete terms → Apache-2.0.
3. You want derivative works to stay open source forever → GPL-3.0.
4. You have not decided yet → do not distribute it publicly for now, or explain in the README that it is currently unlicensed.

GitHub provides licence templates when you create a repository, and generates a `LICENSE` file automatically once you choose one; afterwards, you can also click the licence name on the repository page to see the summary of rights and conditions that GitHub has put together. The summary is only an aid, however: **the authoritative source is always the full licence text**. This section is an introductory overview and does not constitute legal advice; for commercial products or important decisions, consult a professional.

:::tip[💡 Tip]
Before reusing someone else's code, open their `LICENSE` first to confirm the conditions, and keep the original author's copyright notice in your own project; if they have a `NOTICE` file, keep that too. These two small actions avoid most licence problems.
:::

:::warning[⚠️ Common mistakes]
"This repository is public, so I can copy the whole codebase into my project and publish it" — that is wrong. Having no licence file means the author reserves their rights; having a licence means you must obey its conditions. Public only means visible; it does not mean free to use however you like.
:::

:::example[📝 Example 1: Choosing a licence for a new project]
**Question**: Xiaoan has written a small tool and hopes anyone can use it freely, including companies using it in commercial products, asking only that his name notice be kept. Which licence should he choose?

**Steps**:

1. His requirement is "use it almost unconditionally, plus keep the notice", which is a permissive licence.
2. MIT is exactly that kind of licence: it allows use, copying, modification, and commercial use, on condition that the copyright and licence notices are kept.
3. GPL would require the source code of derivative works to be released when they are distributed, which does not match his "almost unconditional" idea.

**Answer**: Choose MIT, and add a `LICENSE` file and a copyright notice to the repository.
:::

:::example[📝 Example 2: A repository with no licence]
**Question**: Xiaomei finds a repository on GitHub with no `LICENSE` file, and the code in it happens to fit her needs exactly. Can she copy it directly into her own public project?

**Steps**:

1. Having no licence file means the author reserves all rights.
2. Being publicly visible only means it can be browsed; it does not mean it can be copied, modified, or redistributed.
3. She should contact the author to ask for permission first, or look for an alternative with a clear licence.

**Answer**: She cannot copy it directly. She should obtain the author's permission first, or use a licensed project instead.
:::

:::quiz[🧠 Quiz 9-1]
**1. What does it mean when a public repository has no `LICENSE` file?**
- [ ] The code is in the public domain and anyone may use it however they like
- [x] The author reserves all rights, and you cannot assume you may copy or redistribute it
- [ ] The MIT licence applies automatically

> Explanation: No licence does not mean no restrictions; the default is that the author reserves all rights, and you should obtain permission before using it.

**2. What is the main condition of the MIT licence?**
- [ ] Derivative works must release their source code
- [ ] It may not be used in commercial products
- [x] Keep the original author's copyright notice and the licence text

> Explanation: MIT is a permissive licence that allows commercial use; its core condition is keeping the copyright and licence notices.

**3. What is the biggest difference between GPL and MIT?**
- [x] GPL requires derivative works to release their source code under the same licence when distributed, while MIT has no such requirement
- [ ] GPL completely prohibits commercial use
- [ ] MIT only applies to documentation, not to code

> Explanation: GPL is a copyleft licence, and its focus is the source code obligation when distributing derivative works; it does not prohibit commercial use.

**4. Compared with MIT, what important content does Apache-2.0 add?**
- [ ] It prohibits modifying the code
- [x] It includes patent grant terms, and requires keeping the `NOTICE` file if there is one
- [ ] It requires users to pay

> Explanation: Apache-2.0 has more complete terms, including a patent grant and the requirement to keep notice files.
:::

## 9-2 Read the rules before joining in: README, CONTRIBUTING, and the code of conduct

Every open source project is like a small community, with its own habits and rules. **Reading the rules before raising an Issue or a Pull Request** is the most basic point of open source etiquette, and the one that saves both sides the most time. Maintainers handle large volumes of messages every day, and a contribution that clearly has not read the documentation is easily closed straight away.

Before joining in, it is a good idea to read the following documents in order (they are usually in the repository root or the `.github` folder):

| Document | What it tells you | Why it matters |
| --- | --- | --- |
| `README.md` | What the project is, how to install and use it, and its current status | Confirms the project is still maintained and whether your idea fits its direction |
| `CONTRIBUTING.md` | How to report problems, submission formats, testing requirements, and whether you need to open an Issue first | This is the instruction manual for participating, and most projects require you to follow it |
| `CODE_OF_CONDUCT.md` | The code of conduct: the interaction the community expects and how violations are handled | Protects all participants; violations may lead to being blocked |
| `SECURITY.md` | How to report security vulnerabilities privately | Security problems should not be raised in a public Issue; use the designated channel |
| Issue / PR templates | The format automatically filled in when you open an Issue or PR | Following the template lets maintainers understand you quickly |

When reading, pay particular attention to these things:

1. **Whether you must open an Issue for discussion first**: some projects require new features to be discussed in an Issue and agreed on before a PR is accepted. Sending a large change straight in may be rejected because the direction does not fit, wasting your effort.
2. **Submission formats and testing requirements**: for example, commit message formats, code style, a requirement to include tests, or keeping documentation updated in step. Following the rules makes review go much more smoothly.
3. **Whether you need to sign a CLA or DCO**: a CLA (Contributor License Agreement) is a legal document that gives the project the right to use your contribution, and some projects use a bot to check whether you have signed it; a DCO (Developer Certificate of Origin) usually means adding a `Signed-off-by` line to your commit message, stating that you have the right to submit this contribution. When you meet requirements like these, read the contents carefully before deciding whether to sign, and ask politely if you do not understand.
4. **The AI use policy**: more and more projects explain in CONTRIBUTING whether they accept AI-assisted contributions and whether disclosure is required (covered in detail in the next section). This is part of the rules and must be obeyed.
5. **Search existing discussions first**: before opening a new Issue or PR, search to see whether someone has already raised the same problem or is making the same change. Duplicate Issues add to the maintainers' organising work, and may make two people's efforts conflict with each other.

The code of conduct deserves a separate mention: it governs "how to treat people", such as respecting differing opinions, not making personal attacks, not harassing others, and welcoming questions from newcomers. However good your code is, violating the code of conduct may get you removed from the community. Discussing the problem itself rather than the person is the most basic principle.

If the documentation does not make something clear, do not guess. You can open a short Issue or ask politely in the Discussions area: "I would like to work on this problem; is there anything about the process I should watch out for?" Asking one question first is often far better than discovering the direction was wrong after finishing the work.

:::tip[💡 Tip]
The first time you join a project, look for Issues labelled `good first issue` or `help wanted`. These labels mean the maintainers have already assessed them: the difficulty is moderate, the scope is clear, and help is genuinely needed.
:::

:::warning[⚠️ Common mistakes]
Sending a large PR without reading CONTRIBUTING, or submitting a new feature directly to a project that requires "open an Issue for discussion first". Such PRs are often closed for not following the process or direction — not because the code is bad, but because there was no communication first.
:::

:::example[📝 Example 1: The project requires discussion first]
**Question**: Xiaohua wants to add a feature to a project. He reads CONTRIBUTING and finds the rule "for new features, please open an Issue for discussion first, and submit a PR after obtaining the maintainers' agreement". What should he do?

**Steps**:

1. The rules require discussion first, so he should not write the code and send a PR straight away.
2. He first opens an Issue explaining the problem he wants to solve, his planned approach, and the scope of impact.
3. Only after the maintainers reply in agreement, or suggest adjustments to the direction, does he start implementing and submit a PR.

**Answer**: First open an Issue to explain the idea and reach agreement, then start implementing, to avoid being rejected after finishing the work.
:::

:::example[📝 Example 2: A bot asks for a CLA signature on a PR]
**Question**: After Xiaoan submits a PR, a bot comment appears on the page asking him to sign a CLA before things can proceed. He does not understand what a CLA is. Should he just click agree?

**Steps**:

1. A CLA is a legal document whose content is licensing the project to use his contribution, and it should not be signed casually without understanding it.
2. He first opens the link and reads the full text, confirming he has the right to license this contribution (for example, the code is his own work, not a company's or someone else's work).
3. Only after understanding and agreeing does he sign; if he has questions, he asks the maintainers politely in the PR.

**Answer**: First understand the CLA and confirm you have the right to license your contribution, then decide whether to sign; do not click agree blindly.
:::

:::try[🧪 Try it]
Choose a public project that interests you (do not submit anything yet) and complete the following checklist:

1. Read the README and write one sentence explaining what the project does and whether it has been updated recently.
2. Find the `LICENSE`, and note which licence it uses and the main conditions for using it.
3. Read CONTRIBUTING (if there is one) and note: whether you must open an Issue first, the submission format requirements, whether a CLA or DCO is required, and whether there is an AI use policy.
4. Look for `CODE_OF_CONDUCT.md` and `SECURITY.md`, and write one sentence on the purpose of each.
5. Search the Issue list to see whether there are tasks labelled `good first issue`.
:::

:::quiz[🧠 Quiz 9-2]
**1. Before joining a new project, what should you do first?**
- [ ] Send a large PR straight away to show your ability
- [x] Read the README, CONTRIBUTING, and code of conduct to understand the project's rules
- [ ] Message the maintainers privately asking them to assign you a task

> Explanation: Reading the rules first avoids wrong directions and format mismatches, and is basic etiquette that saves both sides time.

**2. What is the main purpose of `CONTRIBUTING.md`?**
- [ ] Recording the project's version history
- [ ] Listing all the contributors
- [x] Explaining how to report problems and the format and process requirements for submitting contributions

> Explanation: CONTRIBUTING is the participation manual, covering process, format, testing, and other requirements.

**3. If you discover a security vulnerability in a project, what is the right thing to do?**
- [x] Report it privately following the instructions in `SECURITY.md`, and do not open a public Issue
- [ ] Immediately open a public Issue to warn everyone
- [ ] Publish the vulnerability details on social media

> Explanation: Publishing vulnerability details lets attackers exploit them first; report privately according to the project's security policy.

**4. Why should you search existing discussions before opening a new Issue?**
- [ ] To increase your own exposure
- [x] To avoid raising the same problem again and reduce the maintainers' organising work
- [ ] GitHub requires a search before you can open an Issue

> Explanation: Duplicate Issues split the discussion and add organising costs; searching first is basic etiquette.
:::

## 9-3 Disclosing AI use: be honest, and verify it yourself

Many people now use AI tools to help write code, translate documentation, or draft explanations. The open source community does not have a single attitude to this: some projects welcome AI assistance, some require disclosure, and some explicitly prohibit certain forms of AI-generated content. Whichever it is, **the common bottom line is honesty: if you used it, say so according to the rules, and do not hide it**.

Why does disclosure matter?

- **Maintainers need to judge how to review**: AI-generated content may read fluently yet contain wrong function names, links that do not exist, or plausible-sounding but inaccurate translations. When maintainers know the source, they can check with an appropriate level of caution.
- **Responsibility is clear**: the person who submits the PR is the author and is responsible for the correctness and licensing of the content. An AI tool will not take responsibility for you; "the AI wrote it" is not an excuse when something goes wrong.
- **It is the basis of trust**: being found to have deliberately hidden AI use often damages your reputation more than errors in the content itself. Many projects close PRs not because AI was used, but because it was not disclosed honestly.

A good disclosure should contain three things: **what tool you used, what scope it was used for, and how you verified it**. For example, in the PR description you might write:

```markdown
### AI use disclosure
The first draft of the documentation translation in this PR was produced with the help of an AI tool; I checked it sentence by sentence against the original and corrected the terminology and tone.
The code was written by me, and I ran the project tests locally and they all passed.
```

Note that the disclosure should be specific. A vague statement such as "some content was assisted by AI" leaves maintainers unable to judge which parts need particular checking. On the other hand, there is no need to list every single query in exhaustive detail; the point is to let reviewers know which output was AI-generated and what checks you performed.

**Verifying AI output yourself** is an obligation just as important as disclosure. Before submitting, at least do the following:

1. **Read the diff line by line**: you should be able to explain what every line you submit does. Do not submit code you do not understand.
2. **Actually run and test it**: run the project tests and confirm the feature really works, rather than just taking the AI's word for "it should work".
3. **Check the facts**: whether links are valid, whether functions or parameters really exist, and whether translations are accurate and natural all need checking against the source. AI is especially prone to generating content that "looks reasonable but does not exist".
4. **Check licensing and privacy**: do not paste other people's proprietary code, internal company data, passwords, or keys into AI tools; and if AI output has clearly copied copyrighted content, it should not be submitted either.
5. **Obey the project's format rules**: some projects prohibit adding an AI tool's co-author trailer to commit messages, while others require marking it. Follow what CONTRIBUTING says, and do not add or remove such marks on your own to disguise the source.

There is one more situation to be especially careful about: **do not let AI communicate with maintainers on your behalf without you knowing what it says**. When replying to review comments, you should understand the problem and decide yourself how to make changes; you may ask AI to help organise the wording, but the content must be something you genuinely understand and agree with. A maintainer asking you "why did you write it this way?" and you being unable to answer is the fastest way to lose trust.

:::tip[💡 Tip]
Write your disclosure as a fixed paragraph at the end of the PR description, containing the three elements "tool, scope, and verification method". The more specific it is, the easier it is for maintainers to trust your checks, and the faster the review will be.
:::

:::warning[⚠️ Common mistakes]
Submitting AI-generated translations or code directly without checking them sentence by sentence, resulting in terminology errors, dead links, or functions that do not exist. Worse still is only admitting AI was used when asked — concealment plus errors is the combination maintainers dislike most.
:::

:::example[📝 Example 1: Rewriting a vague disclosure]
**Question**: Xiaomei's PR description contains only one sentence: "This PR used AI." A maintainer replies asking her to add more detail. What should she add?

**Steps**:

1. The original sentence does not say where the tool was used, so the maintainers do not know what to check most carefully.
2. Add the scope: for example, "the first draft of the documentation translation was produced by AI, and the code was written by me".
3. Add the verification method: for example, "the translation has been checked and corrected sentence by sentence against the original, and the tests were run locally and passed".

**Answer**: Add "what scope it was used for" and "how it was verified", so the disclosure is specific and checkable rather than a vague statement.
:::

:::example[📝 Example 2: AI output that looks fine]
**Question**: Xiaohua asks AI to help write a piece of code. The AI replies "tested and passing", and the code looks very reasonable. Can he submit a PR directly?

**Steps**:

1. The AI saying "tested" does not mean it was really run in this project's environment.
2. He should first read and understand the code line by line, confirming that every function and parameter really exists.
3. He should actually run the project tests locally and confirm the feature is correct, then submit and disclose the scope of AI use in the PR.

**Answer**: He cannot submit it directly. He must understand it himself and verify it by actually testing before sending it out as the author.
:::

:::challenge[🔥 Challenge]
1. Find three projects that interest you and compare their rules on AI use in CONTRIBUTING or the README: do they welcome it, require disclosure, or prohibit it? Record each set of rules in one sentence.
2. Write a complete AI use disclosure for an imaginary translation PR, including the tool, the scope, and the verification method, and think about it: after reading it, what else would a maintainer want to know?
3. Check one of your own past works (or a class exercise): if you were to submit it to a public project today, could you explain every part line by line? Which parts need more understanding or testing first?
:::

:::quiz[🧠 Quiz 9-3]
**1. Why do many projects require disclosure of AI use?**
- [ ] To punish people who use AI
- [x] So maintainers know which parts need particular attention during review, and to build trust
- [ ] The GitHub platform forces every PR to disclose it

> Explanation: Disclosure helps maintainers judge how to check the work, and is a basis for honesty and trust; rules differ between projects, so follow each project's rules.

**2. What should a good AI use disclosure contain?**
- [x] The tool used, what scope it was used for, and how you verified it yourself
- [ ] Just the words "AI was used"
- [ ] Your entire conversation with the AI pasted in

> Explanation: Explaining the scope and verification method specifically lets maintainers judge how trustworthy the content is.

**3. Before submitting code produced with AI assistance, what is the author's responsibility?**
- [ ] There is no responsibility; errors are the AI's problem
- [ ] It is enough that the code runs
- [x] Read and understand it line by line, actually test it, and take responsibility for the correctness of the content

> Explanation: The submitter is the author, and must verify the output and take responsibility rather than shifting it onto the tool.

**4. When a project prohibits adding an AI co-author trailer to commit messages, what should you do?**
- [x] Obey the project rules, do not add the trailer, and disclose in the way the rules specify
- [ ] Add it secretly, since nobody checks anyway
- [ ] Therefore do not mention AI use at all

> Explanation: The method of disclosure follows the project rules; obeying format rules and disclosing honestly do not conflict.
:::

## 9-4 Respecting maintainers: limited time, and accepting rejection

Most open source maintainers are volunteers using their spare time. A popular project may face hundreds of Issues and PRs at once, while the maintainers also have to write code, answer questions, and handle security reports. Understanding this helps you understand where much open source etiquette comes from: **your contribution is asking someone else to spend time reviewing it, so your attitude should be one of requesting, not demanding.**

In practice, this includes:

- **Do not pester**: a few days without a reply after submitting a PR is normal; the maintainers may be in a different time zone, dealing with other things, or need time to think. If CONTRIBUTING states an expected response time, wait accordingly; if it does not, usually wait at least one to two weeks, then leave one polite reminder comment. Commenting every day with "is it ready yet?" only creates pressure, and may get the PR closed outright.
- **Do not tag a crowd of people at once**: using `@` to tag unrelated people and demand a review disturbs many people. Only tag the people specified in the documentation or template.
- **Reply to review comments completely**: when maintainers suggest changes, deal with each item and reply explaining what you did; if you disagree, you may politely give your reasons and evidence, but do not argue to the point of personal attacks. Discuss the code, not the person.
- **Accept rejection**: a PR being closed does not mean you did a bad job. Common reasons include: the direction does not fit the project plans, someone else has already implemented it, the maintainers have no time to maintain a new feature, or the timing is not right. Thanking them politely and understanding the reason is the best response. Do not immediately reopen an identical PR in the same project, and do not complain about the maintainers elsewhere.
- **Do not farm volume**: to accumulate contribution counts, sending large numbers of low-quality PRs to many projects at once (for example, changing a single space or mechanically adjusting formatting) consumes a great deal of maintainer review time, and the community generally regards it as unwelcome behaviour. A few good contributions are far more valuable than many sloppy ones.
- **Tidy up your own PRs proactively**: if you discover your PR has been superseded by another change, or its direction is wrong, commenting to explain and closing it yourself is a considerate thing to do. Not replying to review comments for a long time and leaving a PR hanging also occupies the maintainers' attention.

If your PR has had no response for a long time, a polite follow-up comment might look like this:

```markdown
Hello, I would like to follow up on the status of this PR. If you do not have time to review it at the moment, that is completely fine;
if the direction needs adjusting, please let me know, and I can make changes or close it first. Thank you for maintaining this project.
```

The point of this comment is: show that you care, give the other side an easy way out, and offer the options of "change it or close it", rather than applying pressure.

Finally, remember that maintainers are people too. A sincere thank-you, a clear explanation, and patient waiting — these seemingly small things add up to your reputation in the open source community. Once that reputation is established, future contributions will be trusted and accepted more easily.

:::tip[💡 Tip]
Before submitting a PR, act as your own reviewer first: read through the diff and make sure the description clearly explains "what changed, why, and how it was verified". Every minute you save the maintainers turns into a good impression of you.
:::

:::warning[⚠️ Common mistakes]
Commenting repeatedly to hurry things along and tagging multiple maintainers when a PR has had no reply for three days, or reopening the same PR immediately after it is closed. These behaviours consume the maintainers' time and patience, and are the fastest way to be shut out by the community.
:::

:::example[📝 Example 1: No reply to a PR for three days]
**Question**: Xiaoan's PR has been submitted for three days with no reply at all. He really wants to comment asking "when can this be merged?" What should he do?

**Steps**:

1. Three days is a very short time in an open source project; the maintainers may be volunteers who have not got to the review yet.
2. First check whether CONTRIBUTING states an expected response time, and wait according to the rules.
3. If there is still no response after one to two weeks, leave one polite follow-up comment, making clear that he can make changes or close it.

**Answer**: Wait patiently first; when a follow-up is needed, comment only once, politely and without applying pressure.
:::

:::example[📝 Example 2: A PR is closed]
**Question**: Xiaomei's PR is closed by a maintainer with the reason "this feature is not within the current planning direction; thank you for your contribution". She feels disappointed. How should she respond?

**Steps**:

1. The reason for rejection is a mismatch of direction, not a problem with her ability.
2. She can reply politely with thanks, and ask whether there are other directions suitable for her to join in.
3. She should not immediately reopen the same PR or complain publicly about the maintainers; instead, record the experience, and next time open an Issue first to confirm the direction.

**Answer**: Thank them and accept the decision, ask about other opportunities to participate, and discuss the direction first before implementing next time.
:::

:::key[🔑 Key terms]
**Licence**: a permission written in advance by the author, explaining the conditions under which a work may be used. **MIT / Apache-2.0**: permissive licences; keep the notices and you may use the work, and Apache-2.0 also includes patent terms. **GPL**: a copyleft licence; when distributing derivative works, you must release the source code under the same licence. **All rights reserved**: the default state when there is no licence file; you cannot assume you may use the work however you like. **CONTRIBUTING**: the document explaining how to participate in a project. **Code of conduct**: the rules for interaction in the community. **CLA**: a Contributor License Agreement, licensing the project to use your contribution. **DCO**: a Developer Certificate of Origin, usually shown with `Signed-off-by` to state you have the right to submit. **AI use disclosure**: honestly explaining the scope of AI tool use and your own verification method. **Maintainer**: the person responsible for reviewing contributions and deciding the project's direction, usually a volunteer.
:::

:::quiz[🧠 Quiz 9-4]
**1. If a PR has had no reply for a few days, what is the appropriate thing to do?**
- [ ] Comment every day to hurry them along until someone replies
- [x] Wait patiently, and if necessary follow up politely once after one to two weeks
- [ ] Tag all the maintainers and demand an immediate review

> Explanation: Maintainers are mostly volunteers and review takes time; a polite and restrained follow-up is the right approach.

**2. When a PR is closed by a maintainer because "the direction does not fit", how should you respond?**
- [x] Thank them and accept the decision; you may ask about other directions to join in
- [ ] Immediately reopen an identical PR
- [ ] Complain publicly that the maintainers are unfair

> Explanation: Rejection is often about direction or resources, not ability; accepting the decision protects your reputation.

**3. Which of the following counts as unwelcome "volume farming"?**
- [ ] Carefully completing one documentation fix PR
- [ ] Replying to review comments and changing the code
- [x] Sending large numbers of low-quality PRs, such as changing only spaces, to many projects to accumulate counts

> Explanation: Large numbers of low-quality PRs consume maintainer review time; a few good contributions are more valuable.

**4. When you receive review comments, what is the right attitude?**
- [x] Deal with each item and reply; if you disagree, politely give your reasons
- [ ] Do not reply at all and wait for the maintainers to merge it themselves
- [ ] Attack the maintainers' competence

> Explanation: Replying completely and discussing the code itself are basic collaboration etiquette.
:::

:::exam[🏆 Final exam: Chapter 9]
**1. When a public repository has no `LICENSE` file, what is the correct understanding?**
- [ ] It can be copied and used freely
- [x] The author reserves all rights, and you cannot assume you may redistribute it
- [ ] GPL applies automatically

> Explanation: No licence means rights are reserved; being publicly visible does not mean free to use however you like.

**2. If you want as many people as possible to use your tool freely, including for commercial purposes, asking only that the notice be kept, which licence is suitable?**
- [x] MIT
- [ ] GPL-3.0
- [ ] No licence at all

> Explanation: MIT is a permissive licence that fits the need for "free use plus keeping the notice".

**3. What is the core requirement of the GPL licence?**
- [ ] Commercial use is prohibited
- [ ] You must pay for the licence
- [x] When distributing derivative works, release the source code under the same licence

> Explanation: The copyleft spirit of GPL is reflected in the source code obligation when distributing derivative works.

**4. What is the main purpose of reading CONTRIBUTING before joining a new project?**
- [x] To understand the process, format, testing, and other rules, and avoid direction or format errors
- [ ] To find the maintainers' private contact details
- [ ] To confirm how many stars the project has

> Explanation: Reading the rules first is a basic step that saves both sides time and improves the chance a contribution is accepted.

**5. A project requires new features to be discussed in an Issue first. When you want to add a feature, what should you do?**
- [ ] Write the code and send a PR directly
- [x] First open an Issue explaining the idea, and implement it after reaching agreement
- [ ] Message the maintainers privately asking for an exception

> Explanation: Follow the project process: discuss the direction first, then invest in implementation.

**6. When you discover a security vulnerability, what is the right thing to do?**
- [ ] Open a public Issue publishing the details
- [ ] Warn everyone on social media
- [x] Report it privately following `SECURITY.md`

> Explanation: Reporting privately prevents attackers from exploiting the vulnerability before it is fixed.

**7. What three elements does a complete AI use disclosure contain?**
- [x] The tool, the scope of use, and your own verification method
- [ ] The price of the tool, the number of uses, and the full conversation
- [ ] Just naming the tool is enough

> Explanation: The three elements let maintainers judge which parts need particular checking.

**8. When submitting content produced with AI assistance, who is responsible for its correctness?**
- [ ] The company that developed the AI tool
- [x] The author who submits the PR
- [ ] The maintainer who reviews it

> Explanation: The submitter is the author, and must verify the content and take responsibility for it.

**9. A PR has had no reply for a week. Which of the following is most appropriate?**
- [ ] Comment repeatedly to hurry them along and tag many people
- [ ] Close it and reopen the same PR
- [x] Wait a while longer, then follow up politely once

> Explanation: Maintainers are mostly volunteers; patience and a polite follow-up are most appropriate.

**10. Which of the following best builds your reputation in the open source community?**
- [x] Clear explanations, obeying the rules, honest disclosure, and patient communication
- [ ] The more contributions the better, regardless of quality
- [ ] Always asking maintainers to prioritise your PR

> Explanation: Reputation comes from quality and attitude, not from quantity or pestering.
:::
