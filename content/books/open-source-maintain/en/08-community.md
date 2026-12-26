---
title: 'Community Stewardship & Communication'
order: 8
level: 3
minutes: 20
summary: 'Turn a code of conduct from a slogan into a workable reporting and enforcement process, give forums, chat rooms and Q&A clear roles and response rhythms, de-escalate conflict by the book, and build lasting belonging through specific, fair recognition.'
---

:::note[📌 Chapter Overview]
Code determines what a project can do; community determines how long it lasts. This chapter turns "a friendly community" from a slogan into daily operations: first give the code of conduct a clear intake channel and an enforcement ladder, then divide responsibilities among communication channels and set response expectations, then learn to cool down a heated argument instead of fanning it, and finally use specific, fair recognition to keep contributors coming back. By the end you will have a practical checklist you can put to work in your own project.
:::

## 8-1 Enforcing the Code of Conduct

Many projects paste the Contributor Covenant into `CODE_OF_CONDUCT.md` and consider the job done, but a document never stops harassment on its own. For a code of conduct to work, it must answer four questions: **who receives reports, how to report, how cases are handled, and whether a decision can be reviewed**. Miss any one of them and the code becomes decoration — worse, when an incident happens the maintainer has no procedure to follow and is left improvising under pressure.

The first step is to build the **enforcement layer**. An actionable code should specify its scope (issues, pull requests, chat rooms, events, private messages and affiliated spaces), the named enforcement team and its conflict-of-interest rules, a single private reporting channel, a response deadline, an enforcement ladder, and an appeals path. Just as important is **confidentiality**: a reporter's details are accessible only to the people who need them to investigate, and allegations are never litigated line by line in a public thread. Otherwise victims often give up on reporting for fear of being attacked in return.

| Layer | Concrete practice | Common gap |
| --- | --- | --- |
| Document | Start from a mature template and add the project's own reporting address, scope and enforcement team | Copied verbatim, with the author's personal or dead email still listed |
| Reporting | Offer a private form or inbox, surfaced repeatedly in README, CONTRIBUTING and pinned chat notices | Report channel buried deep, or requires publicly tagging the other party first |
| Enforcement | Define a ladder — reminder, warning, temporary suspension, permanent removal — with timelines | Only says "appropriate action will be taken", making outcomes unpredictable |
| Review | Keep minimal records, provide an appeals window, regularly check consistency of decisions | Decisions driven by momentary emotion, with leniency for insiders or core developers |

Below is a `CODE_OF_CONDUCT.md` adapted from the Contributor Covenant with enforcement details added. Notice that the "standards" and the "reporting path" are spelled out with equal clarity:

```md
# Contributor Covenant Code of Conduct

### Our Pledge
We pledge to make participation in our project and community a
harassment-free experience for everyone, regardless of age, body size,
visible or invisible disability, ethnicity, sex characteristics, gender
identity and expression, level of experience, education, socio-economic
status, nationality, personal appearance, race, religion, or sexual
identity and orientation.

### Our Standards
Examples of behavior that contributes to a positive environment:
- Demonstrating empathy and kindness toward other people
- Being respectful of differing opinions, viewpoints, and experiences
- Giving and gracefully accepting constructive feedback
- Accepting responsibility and apologizing to those affected by our mistakes

Examples of unacceptable behavior:
- The use of sexualized language or imagery, and unwelcome attention
- Trolling, insulting or derogatory comments, and personal or political attacks
- Public or private harassment
- Publishing others' private information without explicit permission

### Enforcement
Instances of abusive, harassing, or otherwise unacceptable behavior may be
reported to the project team at conduct@example.org. All complaints will be
reviewed and investigated promptly and fairly. The project team is obligated
to respect the privacy and security of the reporter of any incident.
```

The other key is **consistency**. A community's trust in its code comes from "the same rules for everyone": a veteran maintainer and a first-time PR author are held to the same standard, and technical skill is never an exemption. In public announcements, state that action was taken under the code and share the principle involved, without naming the individuals. This "predictable but unnamed" communication protects privacy while convincing potential victims that reporting actually leads somewhere.

:::tip[💡 Tip]
Put the reporting channel in README, CONTRIBUTING, every event agenda page and the pinned chat notice, and open the code with a one-line "How to report". Removing steps from the reporting path does more to prevent harm than adding three more pages of standards.
:::

:::warning[⚠️ Common mistakes]
Posting a template without naming an enforcer, an inbox and a response deadline tells everyone that nobody will act on a report. Another frequent mistake is debating the allegations point by point in a public thread: that turns a report into a public trial, and the second injury is often worse than the original incident.
:::

:::example[📝 Example 1: Completing an empty code of conduct]
**Question**: A project's `CODE_OF_CONDUCT.md` contains only one sentence: "We welcome friendly discussion and do not tolerate harassment." There is no enforcement information. List at least four items that must be added and explain what problem each solves.

**Steps**:

1. Add scope: explicitly cover issues, PRs, chat rooms, events and private messages, closing the loophole of "that wasn't a project space".
2. Add an enforcement team with recusal: name two or three enforcers and require anyone involved in a case to step aside, so no one judges their own dispute.
3. Add a private reporting channel and deadline: e.g. `conduct@example.org`, with an initial reply promised within three business days.
4. Add an enforcement ladder and appeals path: let everyone know the consequences and how to seek review.

**Answer**: Add at least five items — scope, enforcement team, private reporting channel with a deadline, enforcement ladder, and appeals mechanism. The first two settle jurisdiction and fairness; the third lowers the barrier to reporting and builds credibility; the fourth makes outcomes predictable; the fifth prevents a single flawed ruling from having no remedy. Only then has the code moved from a statement to a working institution.
:::

:::example[📝 Example 2: Choosing the right rung of the enforcement ladder]
**Question**: A maintainer receives three reports: (A) a newcomer writes impatiently in a PR review, "This code is awful"; (B) a contributor repeatedly makes offensive jokes about a specific member in chat and continues after a reminder; (C) someone posts another contributor's private email address in a public issue. Using the ladder "reminder → formal warning → temporary suspension → permanent removal", recommend a response for each and justify it.

**Steps**:

1. Judge severity along three axes: whether it targets a person, whether it repeats, and whether it violates privacy.
2. A is a single remark about code, with no repetition or personal attack — start with a private reminder and show how to rewrite the comment.
3. B continued after a reminder and constitutes sustained harassment — escalate to a formal warning plus a temporary chat suspension.
4. C publishes private data without consent, a clear boundary crossing with real potential harm — remove the content immediately, permanently remove the account, and consider reporting to the platform.

**Answer**: A → private reminder (plus coaching on constructive feedback); B → formal warning with a time-limited suspension and explicit conditions for reinstatement; C → take down the personal data at once, permanently remove the account and, if needed, report to the host platform. The criterion is never seniority, but the nature of the act, whether it repeats, the harm caused, and the response to a warning.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is most essential for a code of conduct to actually work?**
- [x] Named enforcers, a private reporting channel, and an enforcement process
- [ ] Making the text as long and formal as possible
- [ ] Quoting it only when a dispute breaks out

> Explanation: A code's force comes from an executable process and consistent enforcement, not length or wording; without intake and handling procedures, the text is decoration.

**2. Why should allegations never be verified point by point in a public thread?**
- [x] It creates a public trial and secondary harm, and discourages future reports
- [ ] Because public threads have a word limit
- [ ] Because maintainers are not allowed to write anything except code

> Explanation: Public verification exposes the reporter and invites retaliation, often causing more harm than the original incident. Investigate privately and share only the process and the conclusion.

**3. A core developer is reported for inappropriate language. What is the right response?**
- [x] Apply the same standard and process, with another enforcer handling the case if the maintainer is involved
- [ ] Let it pass with a verbal note because of their contributions
- [ ] Immediately post their name publicly as a warning to others

> Explanation: Consistency is the foundation of trust, and contribution volume is no exemption. To ensure fairness, anyone involved must recuse themselves, and personal details should not be published.
:::

## 8-2 Forums, Chat Rooms and Q&A

The same question can show up in issues, discussions, instant chat or a third-party Q&A site, but these venues serve different purposes. **Routing exists so that every remark lands somewhere future readers can find and track it.** Issues suit reproducible defects and concrete requests tied to code changes; Discussions suit open-ended questions, design ideas and usage notes; instant chat suits quick clarifications and social connection; recurring standard questions belong in docs or a curated FAQ.

Without routing rules, the same "it won't install" appears in all four venues at once, answers scatter, and three months later someone asks again. Write down for each channel what belongs there and what does not, and set a predictable first-response target (SLA) so askers know they will not be ignored and volunteers have a basis for rotation.

| Channel | Best for | Character | Suggested response rhythm | Where the knowledge goes |
| --- | --- | --- | --- | --- |
| Issue | Reproducible bugs, concrete feature requests | Trackable, linkable to PRs and releases | First reply within 48 hours | Attach version and conclusion on close |
| Discussions | Usage questions, design debate, show-and-tell | Open-ended, welcomes multiple viewpoints | Reply within 72 hours | Move selected answers into docs |
| Instant chat | Quick debugging, live coordination, newcomer greetings | Immediate but ephemeral, poor searchability | Within 8 hours during working hours | Fold consensus back into docs or Discussions |
| Docs / curated FAQ | Standard questions that recur | Stable, indexable by search engines | Update with each release | Link back to channels as the source of truth |

This division of labour can be recorded in a small config file so that bots and the volunteer rota follow the same rules:

```yaml
# .github/community-channels.yml
channels:
  - name: discussions
    purpose: "Design questions and long-form Q&A"
    response_sla_hours: 72
    moderation: maintainer + triage team
  - name: chat
    purpose: "Real-time help and quick coordination"
    response_sla_hours: 8
    moderation: rotating moderators
    rules_link: CODE_OF_CONDUCT.md
  - name: issue-tracker
    purpose: "Reproducible bugs and concrete feature requests"
    response_sla_hours: 48
    labels: [needs-triage, question, good first issue]
escalation:
  abuse_report: conduct@example.org
  security_report: security@example.org
  private_channel: maintainers-only
```

**Question quality** also needs guidance. Encourage askers to search first, include their version and OS, give a minimal reproducible example, and mark the answer once solved (or report what the actual cause was). Answerers should avoid a bare "read the docs" and instead offer a keyword or link plus a sentence of explanation. When a good answer appears in chat, the person on duty can fold it into a Discussions entry or a docs paragraph — this is **knowledge distillation**, and it is the only way to stop answering the same question forever.

:::tip[💡 Tip]
Publish fixed "office hours" and a rota, and pin a checklist in chat: "Before asking, include: version, environment, error output, what you already tried." Clear expectations raise question quality and lighten the maintainers' memory load.
:::

:::warning[⚠️ Common mistakes]
Leaving technical conclusions in private messages, arguments in chat, and nobody backfilling docs makes knowledge evaporate. Another common problem is funneling everything into issues, so the bug tracker drowns in "how do I install this" and real defects get missed.
:::

:::example[📝 Example 1: Routing and rewriting an unclear question]
**Question**: A user opens an Issue saying: "Won't install, help! Anyone?" Decide which channel it belongs in and rewrite it so it can actually be answered.

**Steps**:

1. Check whether it is a reproducible defect: with no version, error output or reproduction steps, it is not yet a valid bug report.
2. First guide them to Discussions or chat for quick clarification rather than opening an issue directly.
3. Ask for four pieces of information: version, OS and install method, full error output, and steps already tried.
4. If those reveal a genuine project defect, turn the result into a new issue with reproduction steps.

**Answer**: Reply and redirect to Discussions/chat with something like: "Please include the project version, install command, full error output and what you have tried so we can pinpoint it." A rewritten version might read: "On Windows 11 with v2.3.1, `pip install` succeeds but `import foo` raises `ModuleNotFoundError: bar`; reinstalling twice did not help." Only after confirming a real defect do you open an issue to track it — keeping the issue list clean and leaving a searchable answer behind.
:::

:::example[📝 Example 2: Distilling a good chat answer into docs]
**Question**: Someone in chat thoroughly explained "why `PYTHONIOENCODING=utf-8` is needed on Windows", and three weeks later two more people ask the same thing. Design a workflow that breaks the cycle.

**Steps**:

1. Have the person on duty condense the exchange into a Q&A and post it in Discussions with an `faq` label.
2. Add a section to the docs' FAQ page covering the scenario, the command and the reason, linking back to the Discussions thread.
3. Pin the docs link in chat and set a bot to auto-reply with that link when relevant keywords appear.
4. From then on, volunteers reply with the link alone and mark the answer as accepted once confirmed helpful.

**Answer**: "Chat answer → curated Discussions entry → docs section → pinned link and keyword auto-reply → link-only replies thereafter." The point is not writing more docs but turning a one-off answer into a reusable asset, with a designated rota responsible for distillation; without that, even enthusiastic answers get washed away by chat history.
:::

:::quiz[🧠 Quiz 8-2]
**1. Where does a reproducible crash with version, steps and error output belong?**
- [x] An Issue, since it needs tracking and links to PRs and releases
- [ ] Instant chat, because replies are fastest there
- [ ] A private email, to avoid public embarrassment

> Explanation: A reproducible defect needs a trackable record; neither chat nor private mail produces a searchable entry that can be linked later.

**2. What is the main purpose of a response SLA for each channel?**
- [x] Setting a predictable response rhythm so askers feel heard and volunteers can rotate
- [ ] Guaranteeing a reply within five minutes
- [ ] Replacing documentation and FAQs

> Explanation: An SLA is a reasonable, predictable target rather than an instant guarantee. It reduces the uncertainty of "someone saw it but didn't reply" and still needs knowledge distillation alongside it.

**3. A great troubleshooting answer just appeared in chat. What should the maintainer do next?**
- [x] Distill it into Discussions or docs and leave a link
- [ ] Do nothing, since chat history lasts forever
- [ ] Remove the asker so they won't ask again

> Explanation: Chat scrolls away; without distillation the same question will recur. Turning it into a searchable entry lets the answer keep paying off.
:::

## 8-3 Conflict Resolution and De-escalation

Conflict is inevitable in an open-source community; the difference is whether it is handled or left to fester. Maintainers must first **classify** it: a technical disagreement (which library to use, how an API should look) and a behavioral violation (personal attacks, sustained harassment, public shaming) are different problems. The former thrives on open debate converging through evidence and an RFC; the latter is unsuited to public debate and must be handled privately under the code of conduct. Suppressing a technical disagreement as misconduct kills discussion; tolerating harassment as "just a difference of opinion" drives members away.

When a thread heats up, a practical de-escalation flow is: **stop the bleeding, split the threads, reconstruct the facts, then announce the outcome**. Temporarily lock the thread or pause replies so the fire cannot spread along the public timeline; message each party privately to hear their account and separate "positions" from "facts"; reconstruct the timeline and decide on action against the code; finally publish only the necessary process and conclusion, without rehashing old grievances or naming and shaming. Locking is normally **a cooling measure, not a punishment** — say so explicitly, and say when the thread will reopen.

| Conflict type | Criteria | Action | Owner |
| --- | --- | --- | --- |
| Technical disagreement | Focuses on options, keeps an equal tone | Summarize trade-offs; open an RFC if needed | Module maintainer |
| Tone friction | A single sharp remark, no personal or repeat element | Private reminder with a model rewrite | On-duty maintainer |
| Sustained harassment | Repeats after a reminder, targets a specific person | Formal warning, temporary suspension, keep records | Code of conduct team |
| Privacy / security breach | Public personal data, threats, abuse of a vulnerability | Immediate takedown, restriction or removal; notify platform if needed | Enforcement team + security lead |

When needed, `gh` commands can stop the bleeding and leave an audit trail quickly. The example below shows "comment first with the reason, then lock, then record the decision privately", without erasing the technical context:

```bash
# De-escalate a heated discussion without erasing context
gh issue comment 412 --body "Locking this thread temporarily to let tempers cool. Please use the private report channel for personal matters; we will summarize the technical outcome here."

gh issue lock 412 --reason off-topic

# Move a sensitive report out of the public timeline
gh api repos/OWNER/REPO/issues/413/locks -f lock_reason=resolved

# Record the decision for later review
git checkout -b incident/2026-04-12
git add docs/incident-log.md
git commit -m "docs: record moderation decision for issue 412"
```

Language helps cool things down too: replace "You're completely wrong" with "My understanding of X is ..., am I missing a use case?"; replace "Stop bringing this up" with "We converged on this direction in #123; would you like to add your new idea there?" **State facts and impact first, then make a concrete request** — far easier for the other person to accept than a judgment on their character. And if you are the one at the peak of emotion, waiting six hours before replying usually preserves the relationship better than striking back on the spot.

:::tip[💡 Tip]
Keep public replies to "process and conclusion", for example: "Handled under our code of conduct; the thread is temporarily locked and we will summarize the technical outcome tomorrow." Leave the details to private messages and internal notes — that shows the maintainer is acting without giving onlookers material for a second round.
:::

:::warning[⚠️ Common mistakes]
Striking back publicly at the height of emotion, or going easy on a familiar contributor "to keep the peace", are the two errors most likely to turn a single spat into a crisis. The first escalates a technical argument into rival camps; the second convinces the community that the rules only protect insiders, and lost trust is very hard to win back.
:::

:::example[📝 Example 1: Rewriting a hostile review comment constructively]
**Question**: A reviewer writes on a PR: "This code is garbage, did you even think? Rewrite it!" Rewrite it to point out the problem without provoking a fight, and explain what changed.

**Steps**:

1. Remove the judgment of the person ("did you even think") and state facts about the code alone.
2. Name the concrete risk or violated project convention so the author knows *why* a change is needed.
3. Offer an actionable next step or example to lower the author's search cost.
4. Keep a polite, peer-to-peer tone, assuming good faith but different context.

**Answer**: "This block can write duplicate entries under concurrent requests (see `src/cache.ts:42`), which differs from the locking convention we agreed in CONTRIBUTING. Please acquire the lock before updating; I can share an example if helpful." The difference: behavior and risk replace a verdict on character, evidence is given, and help is offered. The same change request lands very differently.
:::

:::example[📝 Example 2: A full de-escalation flow for a heated thread]
**Question**: In one issue, two contributors have argued over "whether to drop the old API" for more than fifty replies, with remarks like "you don't understand design at all", and bystanders are taking sides. Write the maintainer's step-by-step response.

**Steps**:

1. Post immediately: "To prevent further escalation we are pausing replies and locking this for 24 hours," without judging who is right.
2. Message both parties privately to hear their concerns and determine whether it is purely technical or has turned personal.
3. Reconstruct the timeline: extract the "API keep/drop arguments" into a bulleted summary, and handle the "tone violation" separately under the code.
4. After 24 hours, reopen with only the technical summary and next step (e.g. an RFC to gather input), announcing that the lock was a cooling measure, not a punishment.
5. If either party continues personal attacks, escalate through the enforcement ladder and leave a note in the internal incident log.

**Answer**: The core is "separate technical from behavioral, and separate public from private". Technical matters converge through a summary and an RFC so discussion returns to evidence; behavioral matters get a private reminder and escalation if needed, without public mutual accusations. Closing with a reopening plan shows the community that the process is fair and the conversation can continue.
:::

:::quiz[🧠 Quiz 8-3]
**1. What should a maintainer do first when handling a community conflict?**
- [x] Distinguish a technical disagreement from a behavioral violation, then pick the matching process
- [ ] Publicly side with the contributor they know best
- [ ] Shut down discussion across the entire project

> Explanation: The two types call for opposite approaches — technical disagreements need open debate, behavioral violations need private enforcement. Classify first to avoid using the wrong method.

**2. What is the most appropriate framing for temporarily locking a heated thread?**
- [x] A cooling measure, with the reason and the conditions for reopening stated
- [ ] A permanent punishment for whoever disagreed
- [ ] Deleting all records so nothing looks ugly

> Explanation: Locking cuts off public escalation rather than punishing. Explaining the reason and reopening plan avoids the appearance of suppression, and technical context should be preserved.

**3. Which sentence best lowers tension during a PR review?**
- [x] "This block can write duplicates under concurrency; please add a lock — want an example?"
- [ ] "This is dumb, rewrite it."
- [ ] "Did you even read the docs?"

> Explanation: Stating a concrete risk, evidence and an actionable suggestion keeps the focus on the code; judging character only makes the other party defensive and does not solve the problem.
:::

## 8-4 Recognising Contributors and Building Belonging

If the code of conduct decides "who won't be driven away", recognition and belonging decide "who stays". People commit long-term to a project less for reward than for **being seen, remembered and trusted**. Specific, fair recognition turns a one-off commit into an ongoing relationship; conversely, when only defects get flagged and effort goes unmentioned, contributors quietly drift away.

Effective recognition has three qualities: **specific, timely and equitable**. Instead of "thanks to everyone who contributed", write "thanks to A for fixing the Windows encoding bug in v2.4, closing 12 reports; to B for adding the Japanese docs; and to C for answering newcomers in chat all month". Pay special attention to **invisible labour**: docs, translation, issue triage, Q&A, event hosting and looking after newcomers leave no clear diff in the code, yet they are the glue that keeps the community running. A recognition scheme that names only commits implicitly devalues every other contribution.

| Mechanism | Cost | Best for | Watch out for |
| --- | --- | --- | --- |
| Public thanks and release-note credit | Low | First-time and one-off contributors | Name the specific contribution and its impact; avoid boilerplate |
| Monthly contributor spotlight | Low–medium | Steady contributors and non-code work | Rotate across docs, translation and Q&A; ask permission before publicising |
| Contributor list and badges | Low | Long-term participants | Don't let the list become a leaderboard of core developers only |
| Labels, review or merge rights | Medium | Trusted regulars | Pair rights with a clear responsibility ladder, not just a title |
| Sponsorship, talks or partnership exposure | Medium–high | Key maintainers and community organisers | Keep it fair and transparent so it isn't read as buying influence |

Beyond recognition, people need a **predictable growth path**. Let newcomers see roughly what "fix a good first issue → join reviews → own a module → join the enforcement team" looks like, and they can imagine a long-term future in the project. This connects directly to the governance models in Chapter 9: belonging comes from being trusted, and trust must be cashed out as real authority. Do not underestimate ritual either — a congratulatory note on a first merge, a contribution map in a quarterly recap, a greeting at an online meetup cost almost nothing yet are often what brings someone back.

:::tip[💡 Tip]
Recognise with two sentences: "the specific action + the change it brought", e.g. "the install example you added cut newcomer questions in half." If you plan to publish someone's name, photo or profile link, ask privately first and respect the choice to stay private.
:::

:::warning[⚠️ Common mistakes]
Praising only a handful of star contributors, or assuming a "thank you" can replace real authority and a voice in decisions, creates hierarchy and burnout. Another trap is measuring contribution by lines of code, which quietly undervalues docs, translation and community care until the people holding the project together disappear.
:::

:::example[📝 Example 1: Rewriting boilerplate thanks into specific recognition]
**Question**: A release note says only "Thanks to all our contributors!" Rewrite it so contributors of different kinds all feel seen, and explain the principles behind the rewrite.

**Steps**:

1. List the actual contributions in this release, covering both code and non-code (fixes, docs, translation, Q&A, reports).
2. Add "what they did" and "what impact it had" to each item.
3. Present them side by side in an equitable tone, not ranked by title or closeness to the maintainer.
4. Invite people not yet named to keep participating, and point them to an entry point.

**Answer**: "v2.4 shipped thanks to @lin for fixing the Windows encoding bug (closing 12 reports), @chen for completing the Japanese and Simplified Chinese docs, @sato for helping thirty-plus newcomers install the project in chat, and everyone who filed reproduction steps or reviewed PRs. Want to help make the next release better? Start with CONTRIBUTING." The principles: be specific, include invisible labour, list equitably, and link recognition to the next act of participation.
:::

:::example[📝 Example 2: Designing a zero-budget one-month belonging plan]
**Question**: A brand-new project with no budget wants to strengthen contributors' sense of belonging in one month. Design four weeks of actions, at least one per week, serving both newcomers and long-term contributors.

**Steps**:

1. Week 1: audit past contributors, add a "welcome to your first contribution" template, and have a maintainer personally thank each first merge.
2. Week 2: publish a contributor list plus a "non-code contributions" note, explicitly affirming the value of docs, translation and Q&A.
3. Week 3: host a one-hour online "newcomer Q&A + release recap" where regulars share and newcomers ask, and keep a written record.
4. Week 4: publish the first contributor spotlight (rotating across roles) and invite two regulars into the next release's review rota.

**Answer**: The four weeks are "welcome and immediate thanks → make every kind of contribution visible → create interaction and ritual → grant trust and authority". It works with zero budget because belonging is not about spending money but about being seen and trusted; converting week four's praise into real authority avoids the frustration of being praised without a voice.
:::

:::quiz[🧠 Quiz 8-4]
**1. Which sentence best makes a contributor feel "seen"?**
- [x] "Thanks to A for fixing the Windows encoding bug, closing 12 reports; and to B for adding the Simplified Chinese docs"
- [ ] "Thanks everyone, great work!"
- [ ] "8 commits merged this week"

> Explanation: Naming "what was done and what impact it had", including non-code work, makes effort recognisable; boilerplate thanks and bare counts feel impersonal.

**2. What is "invisible labour"?**
- [x] Docs, translation, Q&A, triage and looking after newcomers — contributions with no obvious diff
- [ ] Code refactoring nobody wants to do
- [ ] Work performed by CI automation

> Explanation: This work holds the community together but leaves no clear change log like code does, so recognition schemes routinely miss it and need to surface it deliberately.

**3. Why should recognition be paired with real authority?**
- [x] So trusted members have a voice in decisions, avoiding "praised but powerless"
- [ ] Because praise itself is meaningless
- [ ] To reduce the number of code reviews

> Explanation: Belonging comes from being seen *and* being trusted. Without authority and responsibility to match ongoing verbal thanks, regular contributors still feel frustrated and leave.
:::

:::try[🧪 Try it]
For a project you contribute to or maintain, spend twenty minutes on two small tasks: first, add "reporting address, response deadline, enforcement ladder" to its code of conduct and check that it is visible at a glance in the README; second, pick someone from the recent release notes whose work is easy to overlook (docs, translation or Q&A) and write a thank-you post containing "the specific action + its impact".
:::

:::challenge[🔥 Challenge]
Design a 30-day "community health plan" covering: routing rules and response SLAs for each channel, role assignments and a dry run for de-escalating one conflict, and a recognition rhythm that serves both code and invisible labour. Then list three measurable indicators (e.g. median first-response time, share of duplicate questions, number of times non-code contributions are named) and explain how you would adjust your approach based on those numbers.
:::

:::key[🔑 Key terms]
**Code of Conduct**: a file stating community interaction standards and the enforcement process. **Enforcement team**: members who receive and rule on reports, with conflict-of-interest recusal. **Reporting channel**: a private, credible intake point with a response deadline. **Enforcement ladder**: a predictable progression from reminder to permanent removal. **Channel routing**: agreed roles and destinations for issues, discussions and chat. **Response SLA**: a reasonable commitment to a first-reply timeframe. **Knowledge distillation**: turning answers from chat or Q&A into searchable docs. **De-escalation**: the stop, split, reconstruct, announce flow for handling conflict. **Invisible labour**: docs, translation, Q&A and newcomer care that is easy to overlook. **Belonging**: the sense that leads members to stay because they are seen, remembered and trusted.
:::

:::exam[🏆 Chapter 8 exam]
**1. After pasting the Contributor Covenant template, what is still most needed to make it enforceable?**
- [x] Scope, an enforcement team, a private reporting channel, a response deadline and an enforcement ladder
- [ ] Fancier formatting and more emojis
- [ ] Requiring every member to check in daily

> Explanation: A template supplies the standards; enforceability comes from the enforcers, intake and handling procedures. Without them there is nothing to follow when an incident occurs.

**2. What is the right way to investigate a private report of inappropriate behaviour?**
- [x] Have a conflict-free enforcer investigate privately, protect the reporter's privacy, and publish only the process and conclusion
- [ ] Immediately paste the report into a public issue for everyone to judge
- [ ] First ask the accused whether they know the reporter, then decide whether to act

> Explanation: Private investigation and confidentiality prevent secondary harm; public debate of allegations becomes a public trial and stops people from reporting in future.

**3. What is the consequence of applying different behavioural standards to a senior core developer and a newcomer?**
- [x] It breaks consistency and shakes the community's trust in the code
- [ ] It effectively retains key developers and should be encouraged
- [ ] No impact, because people only care about code quality

> Explanation: Consistency is the basis of trust and contribution volume is no exemption; selective enforcement convinces members that the rules only protect insiders.

**4. Where does a question with a version number, reproduction steps and error output belong?**
- [x] An Issue, because it needs tracking and links to PRs and releases
- [ ] Instant chat, because it is livelier
- [ ] A private email, to avoid going public

> Explanation: A reproducible defect needs a trackable record; chat and private mail are hard to search and link to later.

**5. What is the main purpose of setting a response SLA for channels?**
- [x] Creating a predictable rhythm so askers feel reassured and volunteers can rotate
- [ ] Guaranteeing a reply within ten minutes
- [ ] Replacing documentation and FAQs

> Explanation: An SLA is a reasonable target, not an instant guarantee; it reduces uncertainty and still has to be paired with knowledge distillation.

**6. How do you stop a good chat answer from being asked again three months later?**
- [x] Distill it into Discussions or docs and pin the link in chat
- [ ] Regularly clear chat history
- [ ] Forbid newcomers from asking questions

> Explanation: Turning a one-off answer into a searchable, citable asset is what breaks the cycle of repeated questions.

**7. A heated thread mixes an "API design disagreement" with "you don't understand anything" personal jabs. How should the maintainer respond?**
- [x] Converge the technical side via a summary and RFC; handle the behavioural side privately under the code, keeping them separate
- [ ] Debate both sides publicly until one wins
- [ ] Delete everything and permanently close the issue

> Explanation: The two call for opposite methods. Debating them together in public only fans the flames and fails to converge the technical conclusion.

**8. What is the best way to communicate when temporarily locking a heated thread?**
- [x] Explain that it is a cooling measure, give a reopening time, and promise to summarise the technical conclusion
- [ ] Lock it without explanation and let people guess
- [ ] Name and criticise the two most heated participants before locking

> Explanation: Transparent reasoning and a reopening plan prevent the lock from being read as suppression and preserve confidence in the process.

**9. Which item is most often missed by recognition schemes yet vital to the community's survival?**
- [x] Invisible labour — docs, translation, Q&A and looking after newcomers
- [ ] The most-merged code commits
- [ ] Build logs produced by CI automation

> Explanation: Invisible labour leaves no obvious diff; if recognition looks only at commits, the people holding the community together gradually burn out and leave.

**10. Beyond public thanks, what helps turn recognition into genuine belonging?**
- [x] A clear contributor growth path and real authority, so members are trusted and can help decide
- [ ] A monthly raffle
- [ ] Praising only the top three by commit count to spur competition

> Explanation: Belonging comes from being seen *and* trusted. Linking praise to authority and responsibility is what keeps contributors around for the long run.
:::
