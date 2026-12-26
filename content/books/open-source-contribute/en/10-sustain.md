---
title: 'From Contributor to Regular'
order: 10
level: 2
minutes: 22
summary: 'Turn your first Pull Request into long-term participation: build a sustainable cadence, earn trust and reputation through reliable records, move from small fixes to design and triage responsibilities, and map out your own open-source journey from bystander to regular contributor.'
---

:::note[📌 Chapter Overview]
Chapters 1–9 walked you from finding an issue to submitting your first Pull Request, but one merge is a starting point, not a finish line. This chapter is about turning scattered contributions into sustained, trusted involvement: establishing a cadence you can keep, building reputation through predictable and verifiable behaviour, taking on more complex and coordination-heavy tasks, and finally drawing an open-source map balancing depth with sustainability. By the end, "I sent a PR" becomes "I am a trusted regular contributor to this project".
:::

## 10-1 Building a Sustainable Cadence

Your first Pull Request (PR) is often fuelled by a burst of enthusiasm: a weekend to set up the environment, fix the issue, submit and iterate until merged. Enthusiasm is wonderful, but it cannot serve as a long-term engine. What turns a "one-time contributor" into a "regular" is not how many hours you log in one heroic week, but a **cadence that shows up reliably every week**.

Cadence matters because open source is maintained by people. Maintainers need to expect "will this person finish what they claimed?" and plan review time accordingly. Someone who sends one or two small PRs every week is far easier to work with and remember than someone who vanishes for a month and then drops a dozen-file change. For yourself, a steady rhythm has another benefit: reading code, running tests and writing commit messages become muscle memory, lowering the cost of every contribution.

| Contribution style | Typical pattern | Review burden | Maintainer impression | Sustainability |
| --- | --- | --- | --- | --- |
| Burst | Disappears, then occasionally spends 10+ hours at once | Single PR too large to review line by line | Talented but unpredictable | Low, burns out easily |
| Steady | Fixed weekly slots, small batches | Each PR small and easy to verify | Reliable, easy to coordinate | High, compounds over time |
| Sporadic | Shows up when inspired, disappears when not | Discontinuous progress, frequent re-explanation | Vague impression, hard to entrust | Medium, depends on motivation |

A good starting point is to **put the cadence on your calendar** rather than rely on willpower. Instead of promising "one hour every day" — easy to break — commit to "one hour on Tuesdays and Thursdays" or "at least one small PR a week". Reserve those slots like appointments and use a weekly template: scan issues, implement, add tests and docs, submit a PR and respond to review. Spend a few minutes each week syncing upstream too, so your local branch does not fall far behind and create needless conflicts.

```bash
# Keep your fork in sync with upstream once a week
git remote add upstream https://github.com/<org>/<repo>.git
git fetch upstream
git checkout main
git merge --ff-only upstream/main
git push origin main

# One focused branch per issue
git checkout -b fix/issue-123
```

Cadence also covers **how you handle gaps**. A sudden busy period at work, exams or moving house can pause you — that is normal. The key is not to let a claimed issue silently stall. If you cannot continue for a while, leaving "I don't have time this week, releasing the claim" or stating when you expect to return is far better than vanishing. Silence is one of the most expensive costs in open-source collaboration: it makes maintainers hesitant to hand you the next task.

:::tip[💡 Tip]
Commit to your "minimum sustainable cadence", not your "maximum burst output". Put fixed weekly slots on your calendar with reminders, keep it up for four weeks until it becomes a habit, then gradually increase. Consistency matters far more than starting intense.
:::

:::warning[⚠️ Common mistakes]
The classic trap is claiming three or four issues at once, or hoarding several weeks of edits into one giant PR. The first stalls every issue; the second exhausts reviewers before they finish reading. Follow "one thing at a time, claim the next after finishing", and make sure you actually have time to answer review comments before submitting.
:::

:::example[📝 Example 1: Turning a burst pattern into a steady cadence]
**Question**: Ana used to write for ten hours every weekend, often got interrupted by weekend plans, and ended up with only one merged PR a month while feeling exhausted. Design a sustainable six-hour-per-week rhythm for her.

**Steps**:

1. Split into fixed short slots: one hour Tuesday, one hour Thursday, two hours Saturday (four hours of implementation), plus two hours of buffer.
2. Allocate work: Tuesday scan `good first issue` and claim one small issue; Thursday create a branch and read relevant code; Saturday implement, add tests and submit a PR.
3. Add a response slot: half an hour Sunday to answer review comments so PRs do not stall.
4. Set a limit: claim only one issue at a time; claim the next only after merging.

**Answer**: Replace "ten hours on the weekend" with "fixed slots on Tue/Thu/Sat plus Sunday replies", roughly six focused hours a week with PRs kept to a few dozen lines. Short, fixed slots mean a single busy week does not halt everything; after four weeks the rhythm sticks and merged PRs become more consistent than with bursts.
:::

:::example[📝 Example 2: Handling a claimed issue when work gets busy]
**Question**: Hua claimed two issues and has already submitted a PR for one, awaiting review. A major work deadline leaves him almost no time for the next two weeks. How should he handle it without harming his reputation?

**Steps**:

1. Inventory immediately: distinguish the "PR already in review" from the "claimed but not started" issue; they need different handling.
2. For the submitted PR: comment that replies will be slower for two weeks and give an expected date, so reviewers know he has not abandoned it.
3. For the unstarted claim: proactively release it in the issue with a brief reason so someone else can take it.
4. Schedule a return date on the calendar, and warm up with one recent, small issue when back.

**Answer**: Leave a short, clear note on both issues: "Due to work, I'm releasing this claim / PR replies will resume on <date>." This preserves credibility and keeps project progress from being blocked by his absence; proactive communication is part of a steady cadence.
:::

:::quiz[🧠 Quiz 10-1]
**1. Which contribution style best supports becoming a long-term regular?**
- [x] Steady weekly slots with small batches
- [ ] Disappearing normally, then occasionally logging ten-plus hours at once
- [ ] Never claiming issues and only waiting to be assigned

> Explanation: Maintainers value predictability; small, regular deliveries are easier to review and coordinate and build trust better than occasional large drops.

**2. What is the most appropriate action when you temporarily cannot continue a claimed issue?**
- [x] Comment early to release the claim or state when you expect to return
- [ ] Stay silent for two weeks and speak up only when free
- [ ] Leave the claim open, assuming nobody will chase you

> Explanation: Silence stalls issues and erodes maintainer trust; telling them early and releasing the claim lets someone else step in — responsible collaboration.

**3. Which best establishes a "minimum sustainable cadence"?**
- [x] Put two fixed weekly slots on the calendar and limit yourself to one claimed issue at a time
- [ ] Vow to contribute three hours every day without fail
- [ ] Claim five issues at once to force yourself to hurry

> Explanation: A rhythm you can sustain beats intense promises; fixed slots plus limited claims produce steady output without burnout.
:::

## 10-2 Earning Trust and Reputation

If cadence makes people "see you", trust decides whether they "hand you something more important". Trust in open source is not directly converted from PR counts; it accumulates through a series of verifiable interactions. It has three dimensions: **technical reliability** (correct changes, tests, style and scope), **communication reliability** (clear, timely replies that state assumptions) and **commitment reliability** (doing what you said, or giving early notice when you cannot). If any one is missing, others must worry on your behalf, and trust is discounted.

The carrier of reputation is your public record in the project: commit messages, PR descriptions, issue replies, review discussions, docs and examples. These records speak not only to maintainers but also when you apply for jobs, collaborate or recommend others. Conversely, one unprofessional interaction — nagging for a merge, emotional rebuttals, low-quality PRs churned out for volume — can erase several clean contributions in the short term.

| Trust dimension | Behaviours that add | Signals that subtract |
| --- | --- | --- |
| Technical reliability | Small scope, tests attached, local and CI green | Bloated changes, untested edits, inconsistent style |
| Communication reliability | Timely replies, clear trade-offs and open questions | Leaving messages unanswered, replying only "done" |
| Commitment reliability | Delivering as promised, flagging delays early | Vanishing after claiming, no progress and no word |

The clearest turning point in reputation is moving from "being reviewed" to "being invited to review". You do not need a title to start helping: begin with the easiest-to-verify parts of others' PRs — are reproduction steps clear, do tests cover the new scenario, are docs updated in sync, are there obvious typos or broken links? When commenting, replace "I think this is off" with concrete, actionable suggestions and distinguish "must change" from "worth considering", so the author knows the priority. One friendly, accurate review comment often makes maintainers remember you more than another PR.

| Milestone | Typical evidence | Trust earned |
| --- | --- | --- |
| First PR merged | Completed environment, test and review flow | Basic workflow competence recognised |
| Independent issue claims | Locate problems and deliver on your own | Technical judgement trusted |
| Tagged as reviewer | Invited to review others' PRs | Quality standards and communication trusted |
| Invited to triage or join the team | Handle issues, guidelines, newcomers | Project judgement and governance trusted |

:::tip[💡 Tip]
Make every PR "easy to review" — the fastest trust accelerator: keep it single-purpose, include reproduction and verification steps, and proactively flag anything you are unsure about. The less effort reviewers spend, the more willing they are to hand you the next task.
:::

:::warning[⚠️ Common mistakes]
Do not nag maintainers in issues or PRs with "why hasn't this been merged yet", and do not rush to argue when a change is rejected. Maintainers are mostly volunteers with day jobs; delays are rarely personal. Set emotion aside and bring the conversation back to collaboration with "is there anything else you need me to add?" so the relationship stays intact.
:::

:::example[📝 Example 1: Judging who gets invited to review from their records]
**Question**: A and B both merged five PRs in the same project. A's PRs average 300 lines with the description "fix bug", and review comments often wait three days; B's PRs average 40 lines with tests and reproduction steps, replies explain trade-offs concretely, and B often adds reproduction details to others' issues. Who is more likely to be invited as a reviewer, and why?

**Steps**:

1. Compare technical reliability: B's small, tested changes are easier to verify than A's large edits.
2. Compare communication reliability: B explains reproduction and trade-offs; A's "fix bug" forces reviewers to guess.
3. Compare commitment and collaboration: B replies concretely and proactively helps others; A is slow and passive.
4. Across all three dimensions, B offers stronger predictability.

**Answer**: B is clearly more likely. Five merged PRs is only equal quantity; trust comes from "making others' work easier": B makes review, reproduction and future maintenance lighter, demonstrating through action an understanding of the project's quality bar — exactly what a reviewer needs.
:::

:::example[📝 Example 2: Rebuilding a reputation for slow replies]
**Question**: Mei is technically strong but often takes two or three days to answer review comments, and maintainers have gradually stopped assigning her issues. What concrete actions can rebuild her communication reliability?

**Steps**:

1. Make an outward commitment: e.g. "always reply within 24 hours on workdays", even if the fix is not finished.
2. Separate "acknowledged" from "done": reply "received, I'll update this by Wednesday" instead of waiting until everything is fixed.
3. Explain clearly when genuinely blocked: ask a specific question rather than going silent.
4. After two or three on-time cycles, volunteer for a small review so others see the new pattern.

**Answer**: Mei redefines "reply" as "letting the other person know the status" rather than "delivering final code", and commits to a response within 24 hours. Even if the change takes two days, maintainers no longer have to guess whether she vanished; keeping that promise a few times restores trust in the communication dimension.
:::

:::quiz[🧠 Quiz 10-2]
**1. What mainly builds trust in open source?**
- [x] Predictable, verifiable, collaborative interactions over time
- [ ] The line count of one enormous PR
- [ ] Follower count on social platforms

> Explanation: Trust is built gradually through reliable behaviour across technical, communication and commitment dimensions, not redeemed at once by PR counts or lines.

**2. What is the best first step towards being invited to review others' PRs?**
- [x] Leave friendly, concrete feedback on reproducibility, test coverage and doc sync
- [ ] Directly ask maintainers for reviewer permission
- [ ] Wait until you have fifty merged PRs

> Explanation: Review ability can be demonstrated in small, verifiable ways; accurate actionable feedback makes maintainers see you meet the standard.

**3. Which response to a rejected change best serves long-term reputation?**
- [x] Clarify concerns and bring the discussion back to collaboration with "what else do you need me to add?"
- [ ] Repeatedly nag: "this is obviously fine, just merge it"
- [ ] Stop replying and start another project

> Explanation: Treating rejection as shared quality control rather than a personal attack leaves a mature, cooperative impression; nagging or vanishing both subtract trust.
:::

## 10-3 Taking on Larger Tasks

Once maintainers comfortably hand you issues, the next challenge is **larger tasks**. Here "large" means not just more lines of code but **higher uncertainty and coordination cost**: requirements may not be settled, several modules are affected, consensus across parties is needed, and backward compatibility or migration must be considered. Typical examples include adding a feature, refactoring a core module, writing a design proposal (RFC), restructuring documentation, or helping triage issues and welcome newcomers.

The first step in a large task is not coding but **breaking it down**. Confirm acceptance criteria with maintainers: "what counts as done? Which scenarios must be covered? Is there behaviour we must not break?" Then slice the big issue into small PRs that can be reviewed independently and merged in sequence — first the data model and tests, then parsing logic, finally docs and examples. This makes progress visible and lets direction be corrected early instead of having a huge change overturned weeks later.

| Task level | Uncertainty | Recommended approach | Common trap |
| --- | --- | --- | --- |
| Small fix | Low | Claim directly, attach tests and a brief note | Fixing too many unrelated files along the way |
| New feature | Medium | Confirm acceptance criteria first, split into a PR sequence | Coding in isolation without aligning design |
| Refactor & design | High | Present an RFC / one-page memo for consensus first | Making breaking changes without discussion |
| Triage & guidance | Medium | Mark duplicates, reproduce, reply to newcomers | Closing others' issues without authorisation |

Beyond coding, **triage and review** are often what a project needs most and what best demonstrates ownership: verifying whether reports reproduce, requesting missing environment details, labelling duplicates, and turning vague complaints into clear action items. Such work needs no thousand-line patch yet greatly lightens maintainers' load and gives you a fuller picture of the project's context. To find it, start with `help wanted` or `good first issue` lists and comment with your plan before diving in.

```bash
# Find issues waiting for an owner
gh issue list --repo <org>/<repo> --label "help wanted" --state open --limit 20

# Open a PR that closes the issue and request a review
gh pr create --repo <org>/<repo> --base main --head fix/issue-123 \
  --title "Fix parser edge case (#123)" --body "Closes #123" \
  --reviewer <maintainer>
```

Large tasks also require **progress transparency**. Posting a short update on the issue every few days and flagging blockers early ("there are two readings of this spec, I'd like to confirm first") is far safer than reporting everything only at the end. Working in public on a half-finished change gives maintainers a chance to steer while it is still cheap to change — one of the clearest differences between senior contributors and newcomers.

:::tip[💡 Tip]
Before starting, post a "one-page design memo" in the issue: goal, files expected to change, backward-compatibility considerations and how to test. Getting maintainers to nod on direction first often saves hours of rework.
:::

:::warning[⚠️ Common mistakes]
Do not wrap a large task into a single huge PR, and do not change a public API or data format without discussion. The first makes review and debugging extremely hard; the second can break downstream users without warning. Consensus first, incremental delivery, tests at every stage — that is how larger responsibilities are handled.
:::

:::example[📝 Example 1: Splitting a large issue into a mergeable PR sequence]
**Question**: A CLI project wants to "support config files", spanning config loading, argument merging, error messages and documentation. Split this into progressively mergeable small PRs and explain the order.

**Steps**:

1. PR 1 (data model & validation): define the config format, defaults and parsing validation, with unit tests; do not wire it into the main flow yet — lowest risk.
2. PR 2 (loading & merging): make the CLI read the config at startup and define precedence between CLI flags and config file, with integration tests.
3. PR 3 (error messages & hints): provide clear errors and fix suggestions for malformed formats or unknown fields.
4. PR 4 (docs & examples): update README, add a sample config and migration notes.

**Answer**: Four PRs each with a single purpose, independently verifiable and rising in risk. PR 1 establishes consensus and a test foundation; if the format needs adjustment, it can change before the main flow depends on it. Main stays usable after every merge, far easier to review and revert than one all-at-once change.
:::

:::example[📝 Example 2: Designing your first week of triage]
**Question**: Hua has been invited to help triage a project but has never done it. Plan his first week's actions and reporting without overstepping.

**Steps**:

1. Read CONTRIBUTING and existing label docs to understand categorisation rules and permission boundaries.
2. Start with the least controversial work: ask for missing reproduction steps, label obvious duplicates, confirm environment details.
3. Each day summarise handled issues in a short list, including "unsure whether to close" cases to confirm with maintainers.
4. In week one, do not close issues in unfamiliar areas on his own; accumulate judgement criteria first.

**Answer**: In week one Hua sticks to three low-risk actions — asking for details, adding information, marking duplicates — and consolidates uncertain cases for maintainer confirmation. This genuinely reduces workload without causing disputes over mistaken closures; after a few weeks of context he can gradually take on closing and assigning.
:::

:::quiz[🧠 Quiz 10-3]
**1. What does a "larger task" add compared with a small fix?**
- [x] Higher requirement uncertainty and coordination cost
- [ ] Necessarily longer variable names
- [ ] No need to discuss with anyone

> Explanation: Large tasks are hard because requirements are unsettled, impact spans modules and consensus is needed — not merely because the line count grows.

**2. What is the safest way to take on a new feature?**
- [x] Confirm acceptance criteria first, then split into PRs that can merge in sequence
- [ ] Build everything behind closed doors and send one huge PR
- [ ] Change a public API first and document it afterwards

> Explanation: Aligning early and delivering incrementally lets direction be corrected cheaply and keeps every stage reviewable and revertible.

**3. What is the best tool for building consensus before a large task?**
- [x] A one-page design memo or RFC posted on the issue
- [ ] Merging straight to main and then notifying everyone
- [ ] Only a private verbal agreement

> Explanation: A public written proposal lets maintainers and the community give input while changes are cheap, and leaves a decision record for later.
:::

## 10-4 Mapping Your Own Open-Source Journey

Looking back across this book: from mindset and finding your first issue, through Fork and environment setup, reading code, making a fix, passing tests and CI, writing a clear PR, responding to review, contributing docs and non-code work, we arrive at sustainable participation. Every stage builds on the last — you can take on larger tasks because each earlier small PR banked credibility. Now it is time to extend that path into your own **open-source map**, so the years ahead have direction without burning out.

A useful map answers at least three questions: **where** (pick 1–2 main projects to go deep on, while leaving room for occasional scattered contributions to keep perspective), **why** (sharpen skills, build a portfolio, connect with a community, or give back to tools you use daily), and **in what forms** (code, docs, translation, triage, review, Q&A and community support). Many people watch only code and overlook that maintainers value docs, translation and triage just as much; laying out the forms makes it easier to find where your strengths meet real project needs.

| Stage | Core goal | Main investment | Concrete milestones |
| --- | --- | --- | --- |
| Exploration | Find a cadence and learn the flow | Broad attempts, small fixes and docs | First PR merged; fixed weekly slot |
| Established | Build trust and predictability | Steady delivery to one project | Independent claims; tagged as reviewer |
| Deepening | Take on design and coordination | 1–2 main projects, large-task breakdown | Lead a feature; join RFCs and triage |
| Passing it on | Amplify impact, bring others along | Review, mentoring, governance | Invited onto the team; write guides or hand over |

A recommended allocation is **"one deep, one shallow"**: put roughly 80% of your energy into one or two projects you genuinely use and want to stay with, and the remaining 20% into tools you happen to meet and can help. Chasing only huge popular projects can mean repeated frustration at slow replies; staying with only one project leaves you scrambling if maintenance stops or direction changes. One deep plus one shallow balances depth with resilience.

Also remember to **organise your contributions into visible results**: summarise your work in your profile, write up the technical decisions and trade-offs behind representative PRs, and review quarterly goals. This is not only a résumé — it is your own record of "how I grew". Set boundaries too: open source is passion and giving back, not unpaid overtime. When burnout looms, pausing openly and telling the community is more responsible than pushing until you disappear. Once you are trusted to review, triage and guide newcomers, you are already standing at the maintainer's door — the next stage, told in *Maintaining Open Source: Community, Releases and Governance*, picks up that story.

:::tip[💡 Tip]
Set yourself a "one deep, one shallow" rule and review it each quarter: are you still using the main project, still learning from it, and is the effort still sustainable? A map is not carved in stone; it can move with the seasons of your life.
:::

:::warning[⚠️ Common mistakes]
Do not treat PR count as the only goal, and do not spread across too many projects just to "look active". Counts tempt you to send low-quality changes, while over-dispersal keeps every project at a surface level. Choose fewer, stay longer, and let depth and cadence speak for you.
:::

:::example[📝 Example 1: Setting a three-month open-source map]
**Question**: Ana has merged three docs and small-fix PRs and wants to move from "exploration" to "established" over the next three months. Draft a map with main project, contribution forms and milestones.

**Steps**:

1. Choose a main project: from tools she uses daily, pick one with active replies and a welcoming community; invest 80% there.
2. Set forms: continue docs and testing strengths, gradually add small feature fixes, and leave one review comment per week.
3. Set cadence: keep fixed Tuesday/Thursday slots and claim only one issue at a time.
4. Set milestones: month 1 — independently complete two small features; month 2 — begin answering newcomer issues; month 3 — ask maintainers whether she can help with reviews.

**Answer**: Ana's map has "one main project + docs and small features together + fixed cadence" as its backbone, with milestones progressing from delivery to Q&A to review. After three months she has not just PRs but a verifiable record of trust, transitioning naturally into the established stage.
:::

:::example[📝 Example 2: Connecting the book's trajectory into one growth path]
**Question**: Looking back over the whole book, describe Mei's key turning points from "never contributed" to "invited to help triage", and name the capability each step relied on.

**Steps**:

1. Chapters 1–3: set realistic expectations, find a `good first issue`, set up Fork and environment — preparation and orientation.
2. Chapters 4–6: read conventions, make a small fix, add tests and pass CI — technical fundamentals and verification discipline.
3. Chapters 7–8: write a clear PR, respond warmly to review — communication and collaboration.
4. Chapter 9: contribute docs and answer questions — a spirit of giving back to the community.
5. Chapter 10: steady cadence, accumulated trust, larger tasks and triage — predictability and ownership.

**Answer**: The key is not one dramatic code change but that each step "makes the next stage easier": clean PRs earn trust, trust earns larger tasks, larger tasks earn governance and mentoring opportunities. Sustainable participation is not an endpoint — it is how growth becomes a positive loop.
:::

:::quiz[🧠 Quiz 10-4]
**1. Which project allocation is recommended when planning an open-source map?**
- [x] One deep, one shallow: ~80% on 1–2 main projects, the rest on scattered contributions
- [ ] Spreading evenly across ten-plus projects at once
- [ ] Chasing only the trending project each week, stability irrelevant

> Explanation: One deep plus one shallow balances accumulated depth with resilience; over-dispersal or trend-chasing leaves you superficial or repeatedly frustrated.

**2. Which is a valued non-code contribution form?**
- [x] Documentation, translation, issue triage and answering questions
- [ ] Only adding functions counts as contribution
- [ ] Pressing star means you have not participated

> Explanation: Maintainers equally need docs, translation, triage and community support; all are vital to a project's long-term health.

**3. What is the most reasonable way to avoid burning out on open source?**
- [x] Set boundaries, pause openly and tell the community when needed, and review goals regularly
- [ ] Work without limits until you can no longer move
- [ ] Never review goals; rely only on initial enthusiasm

> Explanation: Sustainability beats short sprints; clear boundaries and regular reviews keep participation long-lived, and communicating when tired is more responsible than vanishing.
:::

:::try[🧪 Try It]
Write yourself a "long-term participation card": list your fixed weekly contribution slots, one main project, one secondary project, and one milestone for this quarter. Then this week do one small trust-building act — leave a concrete, friendly, actionable comment on someone else's PR or issue — and record their response.
:::

:::challenge[🔥 Challenge]
Design a "90-day regular plan" for the open-source project you use most, in four parts: ① weekly cadence and claim limits; ② three verifiable trust-building actions (including a reply-time commitment); ③ pick one larger task and split it into a mergeable PR sequence; ④ a one-deep-one-shallow project allocation and quarterly review method. Set checkable milestones for each part and state how you will notify the community during gaps.
:::

:::key[🔑 Key Terms]
**Cadence**: a sustainable, regular frequency of contribution emphasising rhythm and small batches over bursts. **Minimum sustainable cadence**: the lowest commitment you can keep without strain. **Three dimensions of trust**: technical reliability, communication reliability, commitment reliability. **Reviewability**: how easily a PR can be understood and verified. **RFC / design memo**: a written proposal posted publicly to build consensus before work starts. **Triage**: categorising, confirming, reproducing and organising issues. **Regular**: a contributor who participates steadily, is trusted by maintainers and takes on more responsibility. **Open-source map**: a personal long-term plan across projects, forms and goals. **One deep, one shallow**: deep investment in main projects plus light scattered contributions. **Burnout**: exhaustion of motivation and energy from prolonged overcommitment.
:::

:::exam[🏆 Exam: Chapter 10]
**1. What is the most critical factor in becoming a regular instead of a one-time contributor?**
- [x] A steady, predictable cadence of participation
- [ ] A record number of hours in a single week
- [ ] Never communicating with maintainers and just coding

> Explanation: Maintainers value predictability; regular, small-batch delivery builds long-term trust better than short bursts.

**2. Which claiming behaviour best supports a healthy cadence?**
- [x] Work on one issue at a time; claim the next only after finishing
- [ ] Claim five at once and use deadlines to force efficiency
- [ ] Claim everything first, then pick what you feel like doing

> Explanation: Limited claims avoid multiple stalled issues and broken promises, ensuring each delivery actually completes.

**3. If you cannot answer review comments for two weeks, what is the most graceful response?**
- [x] Comment early about the gap and expected return date, releasing the claim if necessary
- [ ] Say nothing and reply all at once when free
- [ ] Close your own PR and drop out

> Explanation: Proactive notice removes guesswork and lets work be planned; silence is the most reputation-damaging behaviour in collaboration.

**4. Which is NOT one of the three dimensions of trust?**
- [x] Number of days since account registration
- [ ] Technical reliability
- [ ] Communication reliability
- [ ] Commitment reliability

> Explanation: Trust accumulates from reliable behaviour in technical, communication and commitment dimensions, not account age.

**5. What most effectively makes a PR "easy to review"?**
- [x] Single purpose, tests attached, reproduction and verification steps explained
- [ ] Bundling many unrelated fixes to reduce PR count
- [ ] Leaving reviewers to infer all details themselves

> Explanation: Tight scope and complete information lower review cost; making others' work easier is the fastest way to earn trust.

**6. What mindset best serves reputation when facing a constructive rejection?**
- [x] Treat it as shared quality control; clarify concerns and ask what else is needed
- [ ] Take it personally and demand the comment be withdrawn
- [ ] Never contribute again

> Explanation: Treating feedback as collaboration rather than criticism leaves a mature, cooperative impression and lifts quality together.

**7. How can you start moving from "being reviewed" to "being invited to review"?**
- [x] Offer friendly, concrete feedback on reproduction, tests and docs in others' PRs
- [ ] Demand maintainer permissions outright
- [ ] Wait for a fixed PR count to grant it automatically

> Explanation: Review competence can be shown in small ways; accurate, friendly comments show maintainers you understand project standards.

**8. What is the main challenge of a "larger task"?**
- [x] Rising requirement uncertainty and cross-party coordination cost
- [ ] Having to use longer variable names
- [ ] No longer needing tests

> Explanation: Larger tasks are hard because requirements are unsettled, impact is broad and consensus is needed, making breakdown and transparency essential.

**9. What is the safest preparation before taking on a new feature?**
- [x] Confirm acceptance criteria, build consensus with a one-page design memo, then split into small PRs
- [ ] Change a public API immediately and explain afterwards
- [ ] Build the whole feature privately and submit once

> Explanation: Aligning before coding and delivering incrementally corrects drift while cheap and keeps every stage verifiable and revertible.

**10. Which best describes a sustainable open-source map?**
- [x] One-deep-one-shallow allocation, clear boundaries, and regular review of goals and contribution forms
- [ ] Judging success solely by PR count, the higher the better
- [ ] Spreading evenly across a dozen projects to maximise visibility

> Explanation: Depth and boundaries make participation last; chasing counts and over-dispersal sacrifice quality and invite burnout.
:::
