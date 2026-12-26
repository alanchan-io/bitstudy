---
title: 'The Maintainer''s Role & Responsibility'
order: 1
level: 3
minutes: 20
summary: 'What changes when you move from contributor to maintainer, what maintenance work actually looks like, how to prioritise a scarce calendar, and how to set a pace you can sustain for years.'
---

:::note[📌 Chapter Overview]
Becoming a maintainer is not just gaining a merge button — it means widening your responsibility from "the change I submitted" to "the whole project and everyone who depends on it." This chapter shows you what the job really entails, how to rank work with limited time, and how to build a pace that lasts for years instead of burning out in three months.
:::

## 1-1 From Contributor to Maintainer

Most maintainers did not start out running a project. They began by fixing a typo or opening a Pull Request (PR). On the surface, the gap between contributor and maintainer is a single merge button; in reality it is a difference in **who you are accountable to**. A contributor is responsible for the one change they submit. A maintainer is responsible for the entire project, for everyone who relies on it, and for the community that invests its time in it. That shift is often harder than learning a new technology, because it redraws the boundary of every decision you make.

A maintainer's permissions typically include merging code, managing labels and issues, cutting releases, changing repository settings, and sometimes adding or removing other maintainers. Think of those permissions as **the result of trust, not a goal in itself**: the community hands you power that affects other people's work, and in return expects someone to be there when things break. Having authority without responding or explaining is worse than having none, because users have nowhere else to turn.

Three questions can help you judge whether you are ready. First, can you accept having your own proposal turned down and put "what is best for the project" ahead of "winning the argument"? Second, are you willing to do the work nobody applauds — closing duplicate issues, politely declining an ill-fitting PR, filling in a gap in the docs for someone else? Third, do you know how many hours a week you can realistically give, and do you know what the founder or community expects of you? If the third answer is still unclear, settle it before accepting the role; discovering the gap afterwards is far more painful.

Maintainer permissions cover merging code, managing labels and issues, publishing releases, and adjusting repository settings, and sometimes include adding or removing other maintainers. Before touching anything in an existing project, get a read-only picture of its current state: who actually contributes, how many issues and PRs are waiting, and how labels and automation are set up. The commands below only read data and do not modify the repository:

```bash
# Inspect the project before accepting maintainer duties
git shortlog -sn --since="1 year ago" | head -20
git log --oneline -20
gh label list --limit 100
gh issue list --state open --limit 30
gh pr list --state open --limit 30
```

The key mindset shift is moving from "get my code merged" to "make this project safe for people to depend on." The table below sets out the concrete differences between the two roles:

| Dimension | Contributor | Maintainer |
| --- | --- | --- |
| Scope of concern | One change they submitted | The health and direction of the whole project |
| Core work | Writing code, adding tests, answering review | Triage, review, releases, docs, community |
| Decision role | Propose, accept or negotiate changes | Weigh trade-offs and own the outcome |
| When something breaks | Fix their own PR | Stop the bleeding, notify users, review afterwards |
| Definition of success | The change is merged | Users can rely on the project long term |
| Time commitment | Whenever inspiration and free time allow | A predictable pace with clear boundaries |

It also helps to turn vague expectations into written ones before taking over. Maintainers arrive in very different situations:

| How you take over | Common expectation | Clarify up front |
| --- | --- | --- |
| Founder of the project | Long-term stewardship of your own tool | Do you still have the energy, and can you recruit co-maintainers? |
| Assigned by an employer | Keep an internal dependency stable | Is the time counted in your workload, and how is it recognised? |
| Elected by the community | Carry the project forward | Who holds decision rights, and what are the release and conduct rules? |

:::tip[💡 Practical Tip]
Give yourself a probation period when you first take over. For the first two weeks, stick to triage, replies, and reviews — avoid large refactors, licence changes, or new releases. Learn the project's conventions and the community's temperament before proposing change, and the resistance will be much lower.
:::

:::warning[⚠️ Common Pitfall]
The most common mistake is treating merge rights as a badge of honour and accepting without asking "how much time do I have, and who shares the burden when something goes wrong?" The opposite extreme is interpreting maintenance as "answer everything, any hour of the day," promising more than you can deliver and then disappearing out of guilt a few weeks later.
:::

:::example[📝 Example 1: Three questions to ask before accepting]
**Problem**: Zhe has submitted five PRs to a long-standing open-source library. Its author now asks, "Would you like to be a maintainer too?" Zhe is excited but does not want to agree rashly. List the three most important things to confirm before accepting, and explain why.

**Steps**:

1. Confirm **time and resources**: how many hours per week can each of them give, and is there company or sponsor support? This determines whether any commitment is realistic.
2. Confirm **permissions and decisions**: who owns merging, cutting releases, repository settings, and the final call when maintainers disagree? This avoids a future where each assumes the other will handle it.
3. Confirm **current state and expectations**: how many issues are open, are there known security problems, and is the author retiring or simply looking for help? This tells you whether you are inheriting a healthy project or a cleanup job.

**Solution**: The three questions are "where does the time come from," "how are permissions divided," and "what is the current state and expectation?" Zhe should put these in writing and keep a record before deciding. If the author expects ten hours a week and Zhe can offer two, agreeing and then failing is worse than proposing co-maintenance with an explicit response cadence.
:::

:::example[📝 Example 2: Switching from sending PRs to reviewing them]
**Problem**: As a contributor, Zhe hated when maintainers demanded three or four rounds of changes. Now that he reviews others' PRs, he notices himself wanting to pile on comments too. How should he adjust his mindset and habits?

**Steps**:

1. Reframe the goal: a review is not a showcase of taste, but a way to land changes safely and maintainably.
2. Separate blockers from suggestions: only API breaks, missing tests, or security risks are mandatory; style preferences belong in "nit" comments or a linter.
3. Cap the number of rounds: put all related feedback in one pass and label which points are required and which are optional.
4. Remember he was once a contributor: write "I found this logic hard to follow; could we add a comment?" rather than "this is messy."

**Solution**: Bring the empathy of "don't put people through endless rounds" into reviewing — give complete, prioritised feedback in one pass and delegate mechanical checks to automation. That protects quality while preserving the contributor's willingness to come back, which is the essence of the maintainer's job: you are accountable for someone else's experience too.
:::

:::quiz[🧠 Quiz 1-1]
**1. What is the most fundamental difference between a contributor and a maintainer?**
- [x] Responsibility widens from a single change to the whole project and its users
- [ ] Maintainers no longer write any code
- [ ] Maintainers always know more programming languages than contributors

> Explanation: Permissions are only the surface. The real difference is being accountable for the project's overall health, releases, and community outcomes.

**2. What is the best first step when taking over an existing project?**
- [x] Use read-only commands to survey contributors, open issues, and existing labels before proposing changes
- [ ] Immediately refactor the architecture and change the licence
- [ ] Close every old issue at once so the counter reads zero

> Explanation: Understanding the current state and community conventions first leads to grounded decisions and avoids needless disruption.

**3. Which statement about merge permissions is accurate?**
- [x] They are the result of trust and bring a duty to respond and be accountable
- [ ] They are purely an honorary title with no obligations
- [ ] Having them means you must answer every message instantly

> Explanation: Authority comes from community trust and should be paired with predictable boundaries, not unlimited availability.
:::

## 1-2 What Maintenance Work Really Looks Like

Outsiders imagine open-source maintenance as writing code, merging PRs, and cutting releases. Open the logs of an active project, though, and you will find that writing code is often a small slice of the work. The real time sink is **the flow of people and information**: reading issues, asking for reproduction steps, deciding whether a report is a bug or a usage mistake, calming an anxious user, pointing duplicate questions to existing answers, reviewing contributions, updating docs, refreshing dependencies, publishing releases, and handling security reports. Almost none of this shows up in the commit history, yet it determines whether the project slowly grinds to a halt.

One category is especially easy to underestimate: **invisible work** — adding a reproduction example to a vague report, merging two duplicate issues, gently steering a heated thread back on topic, or telling a first-time contributor "thanks, you are on the right track." None of these adds lines of code or makes an architecture diagram prettier, but each lowers the barrier for the next person and is a reason the community stays. If you judge maintainers only by "PRs merged," you systematically erase this foundation.

There is also **emotional labour**. You must decline feature requests that do not fit, close issues that go in circles, stay neutral when a discussion turns heated, and sometimes publicly admit that you introduced a regression. None of these are technical problems, yet they can be more draining than solving a tricky algorithm. Naming this is not complaining — it is how you make room for it in your schedule and avoid accumulating burnout.

The table below lays out a typical week of maintenance activity and how visible each item tends to be:

| Activity | Typical tasks | Visibility | Cost if neglected for long |
| --- | --- | --- | --- |
| Triage | Read new issues, label, ask for repro steps, close duplicates | Low | Issues pile up; users switch to private messages or give up |
| Code review | Read PRs, leave feedback, run CI, merge | High | Contributors wait too long and stop coming back |
| Support and Q&A | Answer usage questions, point to docs | Low | The same question is asked repeatedly; the community tires |
| Docs and examples | Improve the README, update API docs, write migration guides | Medium | Onboarding gets harder and support costs rise |
| Dependencies and security | Update packages, handle vulnerability reports, ship patches | Low (until it breaks) | A security incident or a surprise build failure |
| Releases and communication | Write the changelog, tag, announce breaking changes | High | Users do not know whether to upgrade |
| Community governance | Enforce the code of conduct, defuse conflict, credit contributors | Low | The atmosphere sours and experienced members drift away |

Notice that not a single row says "build brand-new features." Maintainers can certainly write code, but if most of their time goes to new features while triage and review queue up, the project feels to users like "it keeps updating, but nobody fixes anything."

To track reality rather than rely on a hunch, periodically count unanswered issues, PRs waiting more than a week, and the ratio of merges to closes last month, then use those numbers to steer:

| Signal | Healthy | Needs attention |
| --- | --- | --- |
| First-response rate within 7 days | Most issues get a reply | Many issues have zero replies |
| Average age of open PRs | Progress within a few days | No movement for over two weeks |
| Duplicate-issue rate | Duplicates get routed to existing answers | The same problem keeps being reopened |
| Number of active maintainers | Two or more share the load | A single point of contact |

:::tip[💡 Practical Tip]
Count a one-line acknowledgement as real work. A brief "received, I will look on the weekend" reassures the reporter and stops them from opening a follow-up issue to nudge you. It is cheap, high value, and the single most useful habit against backlog.
:::

:::warning[⚠️ Common Pitfall]
Measuring your contribution by "PRs merged and lines written" and treating triage, support, and de-escalation as "not real work" that can wait. By the time issues and PRs reach the hundreds, the bottleneck was never coding — it was nobody keeping the front door tidy.
:::

:::example[📝 Example 1: Triaging a vague issue]
**Problem**: A new issue arrives saying only: "It crashes all the time, this is terrible, fix it already." Show step by step how a maintainer turns this into something actionable.

**Steps**:

1. De-escalate rather than argue: thank them for reporting and say you want to help.
2. Ask for the essentials: version number, OS, reproduction steps, and the error message or log.
3. Add labels and priority: mark `needs-info` for now; if others report the same crash, add `bug` and raise the priority.
4. Search for an existing issue: merge into it if one exists, otherwise keep it and queue it for the next triage pass.
5. Set an expectation: say "once you add those details, we will take another look within a few business days."

**Solution**: The point is to turn an emotional complaint into reproducible technical data while giving the reporter a clear next step. That keeps one vague issue from derailing your whole day without letting a genuine crash disappear. Triage exists to turn noise into sortable work.
:::

:::example[📝 Example 2: Recognising invisible work]
**Problem**: This week Lin merged one PR and wrote no code, yet spent five hours answering issues, closing three duplicate reports, and updating a FAQ page. She feels she "did nothing." Help her take a fresh inventory of what she actually contributed.

**Steps**:

1. List every action, not just commits: replies, duplicate closures, doc edits, and newcomer guidance all count.
2. Estimate the payoff: closing three duplicates saves three future rounds of the same conversation.
3. Compare with the "if nobody did it" scenario: new issues would be messier, and that PR might have stalled without a reply.
4. Write it into a weekly log or brief for co-maintainers so the invisible work becomes visible.

**Solution**: Lin actually maintained the project's front door, saving both the next maintainer and every user effort. Recording invisible work both corrects your own self-assessment and gives the team evidence when allocating hours or arguing for support.
:::

:::quiz[🧠 Quiz 1-2]
**1. According to this section, what consumes most of a maintainer's time?**
- [x] Triaging, replying, reviewing, and moving information and people along
- [ ] Writing brand-new feature modules from scratch
- [ ] Designing the logo and colour palette

> Explanation: Coding is often a small slice. Reading issues, asking for repro steps, reviewing, and answering questions are the daily bulk of the work.

**2. Which of the following is "invisible work"?**
- [x] Merging two duplicate issues and gently directing the reporter to an existing answer
- [ ] Tagging a release and writing the changelog
- [ ] Refactoring a core algorithm for speed

> Explanation: Invisible work rarely appears in commits or release notes, yet it steadily lowers the community's communication cost.

**3. What bias arises if you evaluate maintainers only by "PRs merged"?**
- [x] Under-valuing triage, support, and emotional labour that hold the project together
- [ ] Over-estimating documentation quality
- [ ] Making code reviews stricter

> Explanation: A single output metric misses front-door housekeeping and community care, so those essential tasks get neglected over time.
:::

## 1-3 Time Management and Priorities

Most open-source maintainers also have a day job, studies, or family. Maintenance is an "extra" thing. Scarce time is the normal condition, not an exception, so the core skill is not "finding more hours" but **putting work in a queue and publicly explaining why**. Without priorities, everything looks equally urgent, and in practice whoever shouts loudest — or whatever you most feel like doing — gets done first.

A useful ranking uses three dimensions: **impact** (how many users are affected), **urgency** (is damage happening now or worsening with time), and **reversibility** (can you roll back if you get it wrong?). A security hole or data loss is high-impact, urgent, and costly to delay, so it comes first. A broken core workflow on a supported version with a workaround comes next. Feature requests, cosmetic tweaks, and doc polish go at the back. Writing these definitions down publicly also lets contributors and users understand "why my issue has not moved," cutting down on repeated nudges.

| Priority | Criteria | First-response target | Handling rule |
| --- | --- | --- | --- |
| P0 | Security flaw, data loss, widespread outage | Within 24 hours | Stop the bleeding immediately; announce and patch if needed |
| P1 | Core workflow broken on a supported version, no easy workaround | Within 3 business days | Schedule this week; rally co-maintainers if needed |
| P2 | Ordinary bug or non-core issue with a workaround | Within 2 weeks | Batch process; invite community PRs |
| P3 | New features, doc polish, cosmetic suggestions | Best effort | Track on the roadmap; do not occupy urgent slots |

Beyond ranking, give different kinds of work **separate time compartments**. Notifications arrive all day; if you answer each one on the spot, an hour gets shredded into a dozen fragments and the focused review work never finishes. A steadier approach is to reserve fixed **triage blocks** and **review blocks** with notifications off the rest of the time, and handle genuine P0s through a separate channel such as a private security report.

| Time strategy | Best for | Concrete practice |
| --- | --- | --- |
| Batch processing | Triage, replies, label cleanup | 2–3 fixed slots per week, clearing a batch each time |
| Deep-work blocks | Complex reviews, releases, architecture changes | Reserve 90 uninterrupted minutes |
| Delegation | Docs, translations, beginner PRs | Give clear guidance and hand off to senior contributors |
| Explicitly not doing | Out-of-scope features, unreproducible reports | Decline politely and close to avoid an endless queue |

Turning your priorities and response targets into a config file that anyone can read in the repository is a good way to make promises visible. Below is a simple policy template you can adapt to your project's size:

```yaml
# Triage policy: priority labels and response targets
priorities:
  P0:
    description: "Security issue or data loss"
    first_response: "24h"
    owner: "maintainers"
  P1:
    description: "Broken core workflow on a supported version"
    first_response: "3 business days"
    owner: "maintainers"
  P2:
    description: "Bug with a workaround or non-core feature"
    first_response: "2 weeks"
    owner: "triage-team"
  P3:
    description: "Enhancement, docs, or cosmetic change"
    first_response: "best effort"
    owner: "community"
```

:::tip[💡 Practical Tip]
Put "30 minutes of triage" on your calendar as a recurring event and set GitHub notifications to "mark as read" rather than push alerts. The workload does not shrink, but interruptions drop sharply and you clear the backlog faster.
:::

:::warning[⚠️ Common Pitfall]
Treating every issue as P0 and rushing to answer every message immediately, so important problems drown in noise. The opposite extreme is "only build the features I feel like," leaving security reports and blocked PRs queued indefinitely. Priorities exist to make trade-offs, not to mark everything as most urgent.
:::

:::example[📝 Example 1: Three things arrive at once]
**Problem**: On Monday morning you open the repository and see: (A) a private report of a remotely triggerable vulnerability; (B) a PR fixing a typo in the docs; (C) a feature request for dark mode. You have four hours this week. Rank them and explain why.

**Steps**:

1. Classify: A is P0 (security, high impact, costly to delay); B is P3 (docs, no urgency); C is P3 (new feature, broad scope).
2. Handle A first: acknowledge receipt, start the private disclosure process, assess the blast radius, and plan a patch and advisory.
3. Then B: low risk and nearly zero cost, so merge it quickly and give the contributor a positive first experience.
4. Finally C: thank them, explain your limited capacity this cycle, and invite a design draft or park it on the roadmap.

**Solution**: The order is A → B → C. A wins on risk and urgency; B is trivial and keeps a contributor engaged; C is neither urgent nor small, so make the queue transparent instead of forcing it in now. Ranking weighs both risk and cost — it is not a mechanical "P0 only" rule.
:::

:::example[📝 Example 2: Splitting four hours across a week]
**Problem**: Building on the previous example, how should you divide your four available hours so you cover the urgent fix, routine triage, and long-term health? Propose an allocation and justify the trade-offs.

**Steps**:

1. Reserve a buffer: security fixes often bring extra verification and advisory work, so give A 1.5 hours plus a 0.5-hour buffer.
2. Schedule fixed triage: 1 hour in a batch to reply to new issues, label, and close duplicates so the front door does not keep growing.
3. Schedule review: 0.5 hour for waiting PRs, including merging B.
4. Use the last 0.5 hour to reply to C and update the priority policy, without starting new features.

**Solution**: Roughly "1.5h security + 0.5h buffer + 1h triage + 0.5h review + 0.5h communication." The keys are keeping a buffer, protecting the front door first, and openly skipping new features this week. Spending time to reduce future risk beats a one-off output spike.
:::

:::quiz[🧠 Quiz 1-3]
**1. Which set of dimensions best captures how to rank maintenance work?**
- [x] Impact, urgency, and reversibility
- [ ] Lines of code, commit count, and star count
- [ ] Alphabetical order of usernames

> Explanation: These three reflect how many people are affected, the cost of delay, and the room to recover from a mistake.

**2. What priority fits a remotely triggerable security vulnerability?**
- [x] P0, with a first response within 24 hours and a patch under way
- [ ] P3, wait for the next routine release
- [ ] Wait until more users report it before deciding

> Explanation: Security and data risks are high-impact and often irreversible, so they take top priority and go through private disclosure.

**3. What is the main benefit of batching triage into set slots?**
- [x] Fewer interruptions from notifications, so focused work can actually finish
- [ ] Every issue closes automatically
- [ ] It removes the need to set priorities at all

> Explanation: Grouping similar work reduces context switching, but you still need priorities to decide what goes first.
:::

## 1-4 Setting a Sustainable Pace

The first three sections covered responsibility, reality, and ranking. The last asks a longer question: how do you make sure you still want to open the repository a year from now? The classic tragedy of open source is not defeat by technology but a maintainer who over-promises at the start, runs on empty for months, and then vanishes, leaving a trail of unanswered issues and disappointed users. A sustainable pace is not about doing the most — it is about **lasting, staying steady, and being able to hand the work over**.

The first principle is **under-promise, over-deliver**. State response times you can hit consistently, not the pace of your best week. Instead of "we reply to everything within 24 hours," write "P0 within 24 hours, general issues with a first response within two weeks, holidays excluded." The first becomes a broken promise the moment you slip; the second is clear and predictable, and exceeding it earns goodwill.

The second principle is defining a **minimum viable maintenance** level: even in a busy week, protect a small set of things that must not stop — CI stays green, security reports get looked at, critical PRs do not sit forever, and release information stays accurate. Shrinking "must do" to something explicit and small keeps the project from stalling completely and keeps you from feeling guilty over "doing nothing."

The third principle is **making the pace public and making rest legitimate**. Put your active hours, response targets, hiatus procedure, and co-maintainers in a README or MAINTAINERS file so users know when to expect a reply and whom to contact in an emergency. Posting a notice when you take time off or slow down is not dereliction; it is professionalism. It lets others adjust expectations and lets you rest without guilt.

| Element | Concrete practice | Risk it avoids |
| --- | --- | --- |
| Public commitment | State response targets and active hours | Expectation gaps and repeated nudging |
| Minimum baseline | Keep CI, security, and critical reviews alive | Total standstill during busy periods |
| Automation | Let linters, tests, and bots handle routine checks | Human effort spent on mechanical work |
| Shared load | Cultivate co-maintainers and senior contributors | Single point of failure and solo burnout |
| Rest and notice | Announce absence in advance and name a proxy | Vanishing without warning and building guilt |
| Periodic review | Revisit backlog and your own state each quarter | Quietly carrying more and more |

The table below is a self-check to compare against, worth about ten minutes once a month:

| Warning sign of burnout | Healthy signal |
| --- | --- |
| Feeling irritated or wanting to escape at the sight of a notification | Able to keep a steady, batched rhythm |
| Impatience toward users who ask questions | Able to explain priorities and boundaries clearly |
| Busy all week yet unable to say what you worked on | A minimum baseline and a quarterly review |
| Only one point of contact for the project | Co-maintainers and documented succession |

Write these agreements into a short maintainer-availability file at the repository root or under `.github/` so expectations are clear to everyone:

```md
# Maintainer availability

- Active hours: Mon-Fri, 09:00-12:00 UTC+8
- First-response target: 3 business days for P0/P1
- Office hours: first Saturday of each month, 20:00 UTC+8
- Hiatus notice: posted in README before any absence over 2 weeks
- Minimum maintenance: green CI, security fixes, critical reviews
- Co-maintainers: @alice, @bob (contact either for urgent matters)
```

Finally, sustainability also includes knowing when to step away. If your enthusiasm and available time can no longer support the project, finding a successor early, writing handover docs, and archiving or transferring the project when needed is far fairer to users than letting it quietly rot. A project that can be handed over well is a project that has truly been maintained.

:::tip[💡 Practical Tip]
Set your public response target slightly more conservative than your actual capacity — if you usually reply in two days, publish "three business days." The slack is not laziness; it gives sudden P0s and real life somewhere to land, and makes you more reliable over the long run.
:::

:::warning[⚠️ Common Pitfall]
Promising "answer anything, fix everything within 24 hours" to prove your enthusiasm, or disappearing for two weeks with no notice and no proxy. Both erode trust: the first traps you in an impossible promise, the second leaves users stranded when something breaks.
:::

:::example[📝 Example 1: Writing a sustainable commitment for a solo project]
**Problem**: Chen maintains a small CLI tool in his evenings, with about three hours a week, plus two friends who help occasionally. Write three commitments — response target, minimum baseline, and hiatus rule — and explain why you chose them.

**Steps**:

1. Response target: for three hours a week, set "P0 within 24 hours, general issues with a first response within 7 days, holidays excluded," without promising an immediate fix.
2. Minimum baseline: green CI, review security reports each week, and post at least a one-line status update on any PR waiting more than two weeks.
3. Hiatus rule: before being away more than a week, pin a README notice listing how to reach the two friends.
4. Check: all three are achievable even in a hectic week, which means the promises are conservative and workable.

**Solution**: The standard for a commitment is not "what I can do in my best week" but "what will not fail me in my busiest week." Chen separates first response from fix, separates security from routine, and arranges proxies in advance — leaving room for both the project and himself. That is what a sustainable pace looks like in practice.
:::

:::example[📝 Example 2: Adjusting when you notice burnout]
**Problem**: After six months, Zhe finds himself irritated by red notification badges and has not replied to an issue in two weeks. List the three actions he should take next and justify the order.

**Steps**:

1. Post an honest status notice and a temporary slowdown first, so users know what to expect and do not guess or nag.
2. Then activate the minimum baseline: only security reports and CI are must-reads; label the rest `needs-triage` to relieve immediate pressure.
3. Finally recruit co-maintainers or a successor, gradually hand off triage and docs, and schedule a stretch of complete rest away from the repo.

**Solution**: The order is "communicate first, then reduce load, then share the burden." The notice stops the trust drain, the baseline prevents a total standstill, and sharing plus rest addresses the root cause. Slowing down deliberately preserves both you and the project far better than disappearing once you are completely spent.
:::

:::quiz[🧠 Quiz 1-4]
**1. What does "under-promise, over-deliver" mean for a maintainer?**
- [x] Publish response standards you can hit reliably, not the pace of your best week
- [ ] Avoid writing any docs so you cannot be held to them
- [ ] Label every issue as highest priority

> Explanation: Basing promises on your busiest week is what keeps them credible over the long term.

**2. What is a "minimum viable maintenance" baseline?**
- [x] The small set of essential tasks — such as CI, security, and critical reviews — you keep up even when busy
- [ ] The minimum feature set a project needs before launch
- [ ] The minimum number of PRs every contributor must send

> Explanation: Defining the few things that cannot stop keeps the project from stalling completely during busy seasons.

**3. How should a maintainer's announcement of leave or a slowdown be viewed?**
- [x] As professional expectation management that tells users when to expect a reply
- [ ] As proof the project has been abandoned
- [ ] As something that permanently destroys trust

> Explanation: Proactive notice and a named proxy are responsible behaviour and preserve trust better than silent disappearance.
:::

:::try[🧪 Try It]
Pick an open-source project you actually use or follow. Run this section's read-only commands to survey it: active contributors over the past year, open issue count, waiting PRs, and whether there is any published response commitment. Then write three lines of "minimum viable maintenance" and one conservative first-response target you would be willing to stand behind. Notice the difference before and after putting expectations in writing.
:::

:::challenge[🔥 Challenge]
Design a "Maintainer Rhythm Charter" for a project you know or started yourself. It must include priority levels and response targets, a minimum maintenance baseline, rules for hiatus notices and proxies, and a quarterly self-check list. Then ask a friend to play a user and file one P1 and one P3 request against your charter, and see whether your rules actually answer "when will this be handled?"
:::

:::key[🔑 Key Terms]
**Maintainer**: the person accountable for a project's overall health, releases, and community. **Triage**: reading issues, adding labels, requesting details, assigning priority, and keeping the front door tidy. **Invisible work**: replies, housekeeping, and de-escalation that rarely show up in commits but hold a community together. **Priority**: an order of work based on impact, urgency, and reversibility. **Minimum viable maintenance**: the smallest set of essential tasks kept up even when busy. **Under-promise**: publishing response standards you can consistently meet. **Burnout**: exhaustion and avoidance built up from prolonged overwork. **Co-maintainer**: a partner who shares permissions and responsibility, reducing single-point dependency.
:::

:::exam[🏆 Final Quiz: Chapter 1]
**1. What is the most essential shift when moving from contributor to maintainer?**
- [x] Responsibility widens from a single change to the whole project and its users
- [ ] No longer having to participate in code review
- [ ] Only having to manage labels from then on

> Explanation: Being accountable for overall project health, releases, and community outcomes is the defining boundary.

**2. Which statement about maintenance permissions is correct?**
- [x] They are the result of trust and carry a duty to respond and be accountable
- [ ] They are purely honorary with no responsibilities
- [ ] Once granted, they obligate you to refactor all legacy code immediately

> Explanation: Authority is entrusted by the community and calls for clear boundaries and dependable effort, not arbitrary changes or neglect.

**3. What is the most appropriate first move when taking over an existing project?**
- [x] Survey contributors, open issues, and existing labels using read-only commands
- [ ] Close all old issues at once
- [ ] Immediately cut a major release and change the licence

> Explanation: Understanding the current state and conventions before proposing change protects existing trust and workflows.

**4. Which of the following best exemplifies "invisible work"?**
- [x] Merging duplicate issues and directing reporters to an existing answer
- [ ] Tagging a release and writing the changelog
- [ ] Implementing a new caching mechanism

> Explanation: Invisible work is rarely visible in logs, yet it steadily lowers communication costs and onboarding barriers.

**5. What problem arises from measuring maintenance solely by "PRs merged"?**
- [x] It under-values triage, support, and emotional labour that sustain the project
- [ ] It inflates the automation coverage figure
- [ ] It makes version numbers increase faster

> Explanation: A single output metric misses front-door housekeeping and community care, so these tasks quietly get dropped.

**6. Which set of dimensions is best for ranking maintenance tasks?**
- [x] Impact, urgency, and reversibility
- [ ] Personal taste, star count, and lines of code
- [ ] The numeric order of issue IDs

> Explanation: These three capture how many people are affected, the cost of delay, and the room to recover from a mistake.

**7. What priority should a remotely triggerable security vulnerability receive?**
- [x] P0, with a first response within 24 hours and a private patch process under way
- [ ] P2, queued for next month's routine maintenance
- [ ] P3, wait until another user reports it

> Explanation: Security and data risks are high-impact and often irreversible, so they require top priority and private disclosure.

**8. What is the main purpose of batching triage into fixed slots?**
- [x] Reducing interruptions from real-time notifications so focused work can finish
- [ ] Making every issue expire automatically
- [ ] Replacing the need to set priorities

> Explanation: Grouping similar tasks cuts context switching, while priorities are still needed to decide the order of work.

**9. What does "minimum viable maintenance" refer to?**
- [x] The smallest set of critical tasks — such as CI, security, and key reviews — kept up even when busy
- [ ] The star-count threshold a project must reach
- [ ] The minimum weekly commit count for each maintainer

> Explanation: Naming the few things that cannot stop keeps the project from a total standstill during busy weeks.

**10. Which practice best supports long-term sustainable maintenance?**
- [x] Making conservative public commitments, publishing your cadence, and cultivating co-maintainers
- [ ] Promising to fix everything within 24 hours and carrying it all alone
- [ ] Writing no docs or announcements and working in silence

> Explanation: Sustainability comes from predictable commitments, legitimate rest, and shared responsibility — not short-term overwork or a single point of failure.
:::
