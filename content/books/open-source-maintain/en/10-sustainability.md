---
title: 'Sustainable Maintenance & Handover'
order: 10
level: 3
minutes: 22
summary: 'Keeping a project alive past its initial hype: recognising and preventing maintainer burnout, building transparent funding and resources, cultivating co-maintainers and successors, and completing archiving, handover and a graceful exit when the time comes.'
---

:::note[📌 Chapter Overview]
A project can ship its first release on enthusiasm; surviving three healthy years takes institutions. Chapters 1 through 9 covered roles, documentation, triage, review, versioning, automation, security, community and governance. This chapter draws them together into sustainable stewardship: first caring for maintainers themselves by preventing burnout, then bringing money and other resources in transparently, then growing co-maintainers and successors so the project no longer has a single point of failure, and finally handing over, archiving and exiting gracefully when the moment arrives. The goal of maintenance is not to hold a project forever, but to leave it able to serve users without depending on any one person.
:::

## 10-1 Maintainer Burnout and How to Prevent It

Open-source maintenance is exhausting less because of the code than because it is simultaneously technical work, administrative work and emotional work. Chapter 1 sketched the real picture: answering issues, calming frustrated users, reviewing pull requests from strangers, patching security holes with no one paying, and fighting a backlog that never seems to shrink. Most of this labour has no clear upper bound and little immediate feedback. When replies slow down, criticism follows, creating a vicious cycle: the more tired you are, the less you want to open notifications; the longer you stay away, the heavier the pile becomes.

**Burnout** is not ordinary tiredness; it is the accumulated physical and mental wear of sustained effort without recovery. It has observable early signs: reply times stretching from hours to weeks, dreading the notifications page, losing patience with repeated beginner questions, working only late at night, explaining stagnation with "nobody cares anyway," and repeatedly thinking about simply archiving the repository. Recognising these signals is not an occasion for self-blame. Treat them like a hardware overheat warning: capacity is insufficient, so the load must change rather than simply pushing harder.

The first lever is **turning unlimited instant responsiveness into a predictable rhythm**. Building on the sustainable pace set in Chapter 1, make it concrete with publicly announced office hours and tiered response times: security vulnerabilities come first, breaking failures second, while feature requests and general questions wait for the scheduled window. Contributors who know when to expect a reply stop nudging, and maintainers no longer need to be on call around the clock. The second lever is **handing repetitive work to automation and templates** (Chapter 6): labels, stale reminders, CI checks and links to FAQs all reduce repeated explanation. The third lever is **learning to say no in public**: not every issue must be fixed, not every PR must be merged, and not every use case must be supported. A polite, consistent refusal respects the other party more than silent procrastination, and protects the maintainer as well.

| Burnout signal | Common cause | Concrete countermeasure |
| --- | --- | --- |
| Notifications pile up and you dare not open them | Unlimited expectation of instant replies | Announce office hours and tiered response times; mute non-essential alerts |
| Answering the same beginner questions repeatedly | Insufficient docs and templates | Add a FAQ, issue templates and automated links to answers |
| Feeling irritable during review or tempted to rubber-stamp | Review load concentrated on one person | Set up a review rotation and checklist (Chapter 4) |
| Only able to work on the project late at night | Day job collides with maintenance time | Set a weekly hour cap and state "no replies on off-duty days" |
| Starting to think about just archiving everything | Long-term lack of recognition and backup | Thank contributors publicly, cultivate successors, start a slowdown plan if needed |
| Feeling "nothing moves if I stop" | Bus factor of 1 | Document procedures and delegate gradually (see 10-3) |

Turning these countermeasures into a visible "service commitment" protects both the maintainer and user expectations. The table below translates the triage priorities of Chapter 3 into explicit response targets for a part-time maintainer investing 8 hours a week:

| Priority | Type | Promised response | Handling |
| --- | --- | --- | --- |
| P0 | Security vulnerability report | Acknowledge within 48 hours | Follow the private reporting and patch flow (Chapter 7) |
| P1 | New release fails to install, data loss | Within 3 working days | Pause releases, diagnose, then ship a patch |
| P2 | Functional bug, documentation error | Next office-hours window | Label and triage, schedule a milestone or welcome a PR |
| P3 | Feature request, usage question | Within a week or answered first by the community | Point to discussion forums and existing docs |

:::tip[💡 Quick Tip]
Put your "weekly hour cap" and "office hours" directly in `README.md` or `MAINTAINERS.md`, for example: "This project is answered by volunteers on Wednesdays and Saturdays, roughly 8 hours a week." Writing it down gives you a legitimate shield and helps contributors form accurate expectations instead of reading silence as hostility.
:::

:::warning[⚠️ Common Mistake]
The most dangerous misconception is treating "replying instantly at all hours" as dedication. Some maintainers watch notifications even on holidays to avoid disappointing users, then vanish abruptly a few months later and do far more damage to trust. The opposite extreme is silently stopping replies with no announcement, leaving the community to guess whether the project is dead. **A predictable slow pace is far healthier than an unpredictable fast one**; if you need a break, say so openly and name the exception window for security reports.
:::

:::example[📝 Example 1: Rebalancing an overwhelmed maintainer's week]
**Problem**: Alex maintains a package alone and receives about 60 notifications a week (20 duplicate questions, 15 PRs with no author response, 10 bug reports, 5 feature requests, 10 casual chats). He currently spends 2 hours a day on them and has felt burned out for three straight weeks. Reduce the weekly effort to under 8 hours without neglecting security or major failures.

**Steps**:

1. Classify and quantify: bucket the 60 notifications by P0–P3 and "duplicate/invalid," and find the share that genuinely needs human judgement.
2. Cut repeated cost: route the 20 duplicate questions to a FAQ and issue template, and move the 10 casual chats to discussion forums for the largest savings.
3. Set an outward rhythm: announce office hours of 4 hours each on Wednesday and Saturday; no instant replies on other days, while keeping the 48-hour acknowledgement window for P0.
4. Clear stalled PRs: for the 15 stale PRs, label each "needs tests from author" or "out of current scope, closing with an invitation to reopen," and stop letting them occupy attention.
5. Let automation fill in: add label rules, stale reminders and CI checks so routine decisions are handled by a bot (Chapter 6).

**Solution**: The 30 duplicate questions and casual chats are absorbed by docs or the community, leaving roughly 30 items requiring human attention; concentrating them into two 4-hour windows totals 8 hours, while P0 security reports still get a 48-hour acknowledgement. The key is not "working faster" but **shrinking the set that needs your hands**, and making the rhythm predictable. If exhaustion persists after six months, move to 10-3 to cultivate co-maintainers rather than raising your personal ceiling.
:::

:::example[📝 Example 2: Writing a public pause-in-maintenance notice]
**Problem**: Alex needs to pause maintenance for two weeks because of personal work commitments. Write a notice to post at the top of Issues and the README that reassures users and leaves no gap in security reporting.

**Steps**:

1. State the reason and exact start and end dates, avoiding a vague "been busy lately."
2. Define the freeze scope: what pauses (new features, general PR review) and what continues (P0 security reports).
3. Provide an alternative channel: who will receive urgent reports, or point to the reporting mailbox and its response time.
4. Give contributors actionable guidance: they can add tests or update docs during the pause, but should not expect merges.

**Solution**: "\[Maintenance pause\] Due to personal work commitments, I will pause replies to general issues and PR reviews from 2026/07/01 to 07/14, resuming the usual Wednesday and Saturday office hours on 07/15. New features and non-urgent PRs will not be handled during this window; thank you for your patience. If you find a security vulnerability, please report it privately per SECURITY.md; co-maintainer @lin will acknowledge within 48 hours. You are welcome to help with docs or tests in the meantime, and they will be processed in order after I return." The notice is honest, predictable and backed up.
:::

:::quiz[🧠 Quiz 10-1]
**1. Which of the following is most likely an early sign of maintainer burnout rather than simple short-term busyness?**
- [x] Reply intervals keep lengthening, opening notifications feels dreadful, and you repeatedly consider archiving the project
- [ ] Replying steadily within the announced office hours
- [ ] Organising repeated questions into a FAQ for contributors

> Explanation: Burnout is accumulated long-term depletion, showing up as persistent avoidance and thoughts of giving up; the other two are healthy prevention practices.

**2. What is the main benefit of replacing "instant replies" with "announced office hours and tiered response times"?**
- [x] Making the pace predictable while managing user expectations and preserving a window for security reports
- [ ] Ensuring every issue is solved within ten minutes
- [ ] Eliminating all communication with the community

> Explanation: Predictable slowness is healthier than unpredictable speed; tiering keeps P0 security reports from being buried under general questions and lets contributors know when to expect a reply.

**3. When a maintainer needs two weeks off, what is the most appropriate action?**
- [x] Publicly announce the dates, the freeze scope and an alternative channel for urgent security reports
- [ ] Post nothing and clear the backlog all at once upon returning
- [ ] Archive the repository immediately to avoid being nudged

> Explanation: Silence makes the community assume the project is dead; an announcement preserves trust and keeps an uninterrupted path for P0 vulnerabilities.
:::

## 10-2 Funding, Sponsorship and Resources

Sustainability is not only about energy; it is also about **cost**. A project that looks "free" continuously consumes real resources: CI build minutes, package registries and mirror hosting, domain names and documentation sites, code-signing certificates, security scanning and monitoring tools, and most expensive of all, the maintainer's time. When these costs are quietly paid out of one volunteer's pocket for years, the project becomes tightly coupled to the burnout described in 10-1. Bringing costs into the open is the first step toward sustainability.

Resources are broader than donations. Beyond money, companies often provide CI quotas, cloud credits, hosted infrastructure, or permission for engineers to spend part of their working hours maintaining upstream. Communities contribute translation, documentation, design, answering questions and issue triage (the non-code contributions of Chapter 9). For some projects, one regular contributor who reviews PRs every week is worth more than a one-off donation. A fuller strategy therefore cultivates both "money" and "people／infrastructure," and states clearly in the docs which kind of support is needed most right now.

| Source | Best suited to | Strengths | Risks and cautions |
| --- | --- | --- | --- |
| Individual sponsorship (GitHub Sponsors, etc.) | Broad user bases, individual maintainers | Low barrier, steady small contributions | Fragmented amounts; needs ongoing stewardship and clear feedback |
| Collective accounts (Open Collective) | Projects with explicit budgets and expenses | Public ledger, receipts, easy corporate reimbursement | Someone must keep books and approve spending |
| Corporate sponsorship tiers | Foundational packages heavily relied on by business | Larger sums, possible long-term commitment | Guard against "pay for privilege"; disclose conflicts of interest |
| Foundation and public grants | Public infrastructure, standards and tooling | Supports long-term public goods with credibility | Heavy application and reporting overhead, fixed timelines |
| In-kind and time resources | Every project | CI quotas, cloud credits, engineer hours | Settle licences and access rights; avoid lock-in to one vendor |

**Transparency is the one principle you cannot compromise after accepting sponsorship.** Public income and expense records, a clear spending policy, and the firm boundary that "sponsorship does not buy merge rights or roadmap control" are the foundation of community trust (Chapters 8 and 9). Concretely: place `FUNDING.yml` in the repository so the support link is always at hand; publish monthly costs and how funds are used on the docs site; and for company-commissioned code, disclose the sponsorship in the PR description and apply the same review standard as any other PR. Once money is allowed to override technical judgement, a public good degenerates into a private outsourcing contract, and contributor trust evaporates quickly.

GitHub surfaces a "Sponsor this project" entry through `.github/FUNDING.yml`, supporting individual accounts, collective accounts and custom links. The following configuration is a starting point, shared identically across all four languages:

```yaml
github: [alice, bob]
open_collective: my-project
custom: ["https://example.org/sponsor"]
```

:::tip[💡 Quick Tip]
Do not rush to design elaborate sponsorship tiers. Start with a "monthly cost list" in `README.md`: for example, "CI about 20 USD, domain and hosting about 15 USD, certificates about 10 USD, roughly 45 USD per month." Turning an abstract "support us" into a concrete "help cover the 45 USD of monthly infrastructure" usually raises willingness to support noticeably.
:::

:::warning[⚠️ Common Mistake]
The classic trap is treating sponsorship as "buying a feature": taking corporate money and then merging that company's PR or reshaping the roadmap without disclosure. This harms technical quality and drives other contributors away. An equally common error is collecting money without publishing how it is spent, breeding suspicion about the accounts. **Money may enter the project, but decision-making power must stay inside the governance process** (Chapter 9).
:::

:::example[📝 Example 1: Planning a transparent sponsorship budget for a small project]
**Problem**: A utility library is maintained by two volunteers. Actual monthly expenses are: 25 USD for advanced CI minutes, 12 USD for docs hosting, 2 USD for the domain and 15 USD for code-signing certificates, totalling 54 USD; additionally each person spends about 4 hours a week uncosted. Design a public, workable sponsorship plan.

**Steps**:

1. List the cash expenses (54 USD／month) and round up to a 60 USD target, leaving a 6 USD buffer.
2. Choose collection and bookkeeping: use Open Collective for a public ledger, posting income, expenses and receipts monthly for corporate reimbursement.
3. Set up the entry point: put the collective in `.github/FUNDING.yml` and attach the cost list and purpose to the README.
4. Offer recognition without decision rights: list sponsors on a thanks page and send quarterly updates, while the roadmap stays with RFCs and the maintainer team (Chapter 9).
5. Address the human side: state in CONTRIBUTING that review and triage are the most needed non-monetary support, and invite regular contributors to join.

**Solution**: Set a public target of 60 USD per month, keep books on Open Collective and disclose the breakdown in the README; money pays only for infrastructure and buys no merge privilege; the labour gap is filled through the contributor ladder and rotation. Both the financial and the human lines are covered, and every dollar can be accounted for to the community.
:::

:::example[📝 Example 2: Declining conditional corporate sponsorship]
**Problem**: A company offers 5,000 USD a year on the condition that the maintainer promises to merge one of its feature PRs and schedule that feature for the next release. How should the maintainer respond so as to keep the sponsorship without damaging governance and trust?

**Steps**:

1. Distinguish "unconditional sponsorship" from "commissioned work with conditions"; the latter involves a conflict of interest and should not be accepted privately.
2. Clearly refuse to exchange merge outcomes or release slots for money, explaining that technical judgement must pass through the same review process.
3. Offer an alternative: welcome the company as an ordinary sponsor and encourage its engineers to participate through public PRs reviewed on technical merit by the community.
4. If both sides still want to collaborate, use an open commissioning flow: disclose the relationship in an issue, publish the specification for comment, and have an unsponsored reviewer sign off.

**Solution**: Reply: "We are grateful for the support and would welcome you as an open sponsor; to preserve the trust of all users, merges and scheduling cannot be a condition of sponsorship. PRs from your engineers will go through the standard review process, and if custom development is needed we can mark the commission in a public issue and subject it to community review." This holds the governance line while turning commercial demand into a publicly verifiable contribution.
:::

:::quiz[🧠 Quiz 10-2]
**1. Which of the following best counts as a "real cost" of an open-source project?**
- [x] Cash outlays such as CI minutes, hosting and certificates, plus the maintainer's time
- [ ] Only the code itself, since an open licence means zero cost
- [ ] Only server hardware, with human effort excluded

> Explanation: Open source is not free; infrastructure, tools and the most valuable resource, human time, all need someone to pay for them. Only by laying out costs can sustainability be planned.

**2. When accepting corporate sponsorship, which principle most protects community trust?**
- [x] Publish income and expenses, and keep the line that sponsorship does not buy merge rights or roadmap control
- [ ] Give sponsors direct merge rights to speed up development
- [ ] Hide the sponsorship relationship to avoid discussion

> Explanation: Money may enter, but decision power must stay in the governance process; hiding the relationship or selling off review standards quickly destroys community trust.

**3. For most small projects, which of the following usually helps long-term survival more than a one-off donation?**
- [x] A regular contributor who reliably handles issue triage and PR review each week
- [ ] Buying more cloud credits that go unused
- [ ] Adding more sponsorship tiers without disclosing how funds are spent

> Explanation: People and infrastructure are both resources; a contributor who steadily absorbs the heavy triage and review load usually relieves maintenance pressure more than a single payment.
:::

## 10-3 Co-Maintenance and Successors

If 10-1 is "one person cannot carry it" and 10-2 is "one person cannot pay for it alone," then 10-3 addresses the most fundamental structural problem: the **bus factor**. It asks for the minimum number of people who would have to disappear simultaneously before the project stalls. A bus factor of 1 means all knowledge, permissions and decision rights sit with a single individual; this is not only a personal health risk but a risk to every user, because when the author graduates, changes jobs or simply loses interest, the whole ecosystem breaks with them.

Raising the bus factor means turning "maintenance" from an identity into **a process that several people can take turns performing**. The contributor ladder in Chapter 9 provides the skeleton: contributor → regular contributor (triage, answers, review) → Committer with merge rights → Maintainer responsible for releases and governance → Emeritus advisor. What matters is that every rung has **clear permissions, explicit responsibilities and observable signals for promotion**, rather than granting rights on a hunch. Permissions should also be tiered: triage rights can come early, merge rights after a sustained record of review, and release or registry rights most cautiously, with two-factor authentication and signing required.

| Role | Typical permissions | Main responsibilities | Promotion signals | Exit／revocation condition |
| --- | --- | --- | --- | --- |
| Contributor | No write access | Submit PRs, report issues | Stable fix quality, responsive to review | Natural churn; no rights to revoke |
| Regular contributor | Issue labels, closing duplicates | Triage, answers, first-pass review (Chapters 3, 4) | Active for months, consistent judgement | Remove label rights after prolonged inactivity |
| Committer | Merge PRs, manage branches | Review gatekeeping, keeping CI green | Rigorous review, able to handle disagreement | Review after six months without contribution |
| Maintainer | Releases, tags, keys, governance | Releases and security, roadmap, successor cultivation | Has carried a full release and crisis response | Moves to Emeritus after handover |
| Emeritus | No write access, credited | Advisor, historical context | Invited by Maintainers | Does not participate in decisions, avoiding shadow power |

A successor is not simply "one person to take over," but **a repeatable cultivation procedure**. First, make tacit knowledge explicit: the docs of Chapter 2, the release notes of Chapter 5, the CI setup of Chapter 6, along with architecture decision records (ADRs) and a runbook, so a newcomer can follow a complete cycle end to end. Next, let candidates build confidence on low-risk work: rotate through triage, act as a second reviewer, shadow one release, then gradually lead a patch release. Finally, review activity and revoke permissions periodically — **grant carefully, revoke gently but with principle** — so the roster reflects who is actually doing the work.

Below is a compact `MAINTAINERS.md` example that turns the roster, responsibilities, rotation and entry／exit rules into a public agreement anyone can read:

```md
# Maintainers

**Active maintainers**
- @alice — releases, security response
- @bob — CI/CD, triage rotation

**Rotation**
- Triage: weekly, alternating between active maintainers
- Release: shadow once, then lead a patch release

**Joining**
- Sustained contributions for 3 months, then nominate in a governance issue

**Stepping down**
- Give 30 days notice, hand over registry credentials, move to emeritus
```

:::tip[💡 Quick Tip]
The most effective way to cultivate a successor is "**shadow, then lead**": on every release, have the second person actually operate it once rather than merely watch. Let them walk through tagging, writing the CHANGELOG, pushing the package and verifying installation step by step, so they can truly handle a midnight emergency fix on their own next time.
:::

:::warning[⚠️ Common Mistake]
Two extremes are equally harmful: giving someone the "co-maintainer" title without merge rights, scheduled time or shared credentials, so the nominal share carries no real load and the sense of safety is fake; or granting every permission at once with no trial period or feedback, leaving nobody sure who is accountable when something breaks. In addition, **forgetting to revoke permissions** leaves departed members holding registry tokens, a genuine security risk (Chapter 7).
:::

:::example[📝 Example 1: Designing a six-month plan to raise the bus factor from 1 to 3]
**Problem**: A project currently has only @alice with merge and release rights, and the release steps exist only in her head. Design a six-month cultivation plan that raises the bus factor to 3 without disrupting users.

**Steps**:

1. Month 1 (make explicit): write `RELEASE.md`, `RUNBOOK.md` and ADRs, fully recording release, rollback and security-reporting steps.
2. Months 2–3 (triage rotation): invite two active contributors, @bob and @chen, to rotate issue triage and first-pass review, granting triage rights.
3. Months 3–4 (shadow): each shadows @alice through one patch release and reports gaps in the docs afterwards.
4. Month 5 (lead): @bob leads a patch release and @chen leads a minor release, with @alice on standby only.
5. Month 6 (authorise and review): grant both merge and release rights through the governance process, enable 2FA, and agree on quarterly activity reviews.

**Solution**: After six months, @alice, @bob and @chen can each independently handle triage, review and release, raising the bus factor from 1 to 3; even if @alice steps back, the project keeps running. The essential order is **document first, then rotate, then shadow, then lead, then authorise** — skipping any step risks an empty grant of rights.
:::

:::example[📝 Example 2: Deciding whether a candidate is ready for merge rights]
**Problem**: @bob has contributed for four months, submitted 12 PRs and reviewed 20 PRs, but was harsh in tone during one roadmap dispute, leaving another contributor discouraged. Should merge rights be granted now, and what should follow?

**Steps**:

1. Review the technical side: 12 PRs passed tests and 20 reviews gave specific, risk-aware feedback, so technical judgement meets the bar.
2. Review the collaboration side: the tone during the dispute is a communication and conflict-handling issue from Chapter 8 that needs correcting, not a lack of competence.
3. Check the governance document's promotion criteria: most projects require "sustained contributions + constructive review + handling disagreement well," and @bob has room to improve on the last item.
4. Design a trial and feedback loop: grant merge rights with a one-month probation and have @alice co-sign merges; address the conflict one-on-one and remind him of the code of conduct.

**Solution**: Grant the rights, but with "trial + review" rather than an unconditional grant; technical ability is sufficient while the collaboration issue is fixable through clear feedback. After a month, review the merge log and interactions to confirm or defer. This balances the pace of succession with community health (Chapters 8 and 9).
:::

:::quiz[🧠 Quiz 10-3]
**1. What does "a bus factor of 1" mean?**
- [x] If a single person stops participating, the project may stall because knowledge and permissions are concentrated in that one person
- [ ] The project has only one user
- [ ] The codebase consists of a single file

> Explanation: The bus factor measures how many people would have to disappear at once to stall a project; 1 means a single point of failure, the top risk to eliminate for sustainability.

**2. Which sequence is safest when cultivating a successor?**
- [x] Document the process → rotate triage → shadow → lead a release → grant rights formally
- [ ] Grant all rights first → write docs later → rotate when there is time
- [ ] Announce the title only, with no real work or permissions

> Explanation: Make tacit knowledge explicit first, then build practice and trust step by step, and grant full rights last; skipping steps either empties the grant or adds risk.

**3. Which statement about co-maintainer permissions is correct?**
- [x] Grant in tiers, use a trial with review, and periodically review and revoke permissions of inactive members
- [ ] Grant every permission at once to avoid future paperwork
- [ ] Never revoke a permission once granted, out of respect for past contributions

> Explanation: Tiering and revocation are both a security requirement (Chapter 7) and a way to keep the roster honest about who actually maintains the project; revocation should be gentle but principled.
:::

## 10-4 Archiving, Handover and Graceful Exit

Not every project should stay active forever, and not every exit is a failure. A library superseded by a new standard, a framework that has finished its historical mission, or an author entering a new stage of life are all normal parts of a lifecycle. What hurts users is not that a project ends, but that it ends **without warning**: the repository suddenly goes read-only, packages stop receiving security fixes, the docs site disappears, and downstream users are forced into an emergency migration. A **graceful exit** means communicating in advance and either passing responsibility to someone who can carry it or clearly declaring the end, so users have time to adapt.

Before exiting, distinguish three outcomes. The first is **handover**: transferring the repository, package registry, domain and docs site to an individual, a company, a community organisation or a foundation so a new maintainer can continue. The second is **maintenance mode**: no new features, only security and compatibility fixes, with an explicit end-of-life (EOL) date. The third is **archiving**: the project becomes read-only, issues and PRs are closed, but the code, docs and LICENSE remain for reference and forking. If demand persists, active users may also fork a successor project, in which case the original maintainer need only point clearly to it.

| Outcome | When it fits | Impact on users | Required actions |
| --- | --- | --- | --- |
| Handover to a new maintainer | A credible successor exists, users remain | Lowest: only maintainer and reporting channel change | Transfer repo and registry rights, rotate keys, announce the new channel |
| Maintenance mode (security only) | Features are stable but there is no capacity for new work | Predictable: no new features, but security fixes continue | Announce EOL date, freeze features, keep security reporting open |
| Formal archive (read-only) | Mission accomplished or a replacement exists | Users must migrate or fork | Pin a status banner, migration guide, close issues and PRs |
| Community fork carries on | Original maintainer exits but demand remains | Watch the new project's activity and compatibility | Link to the successor project so users do not get lost |

The most underestimated part of handover is that **a repository is not the whole project**. Transferring a repository on GitHub does not automatically transfer ownership in npm, PyPI, crates.io or other package registries, nor CI secrets, domain registration, the docs site, sponsorship accounts or the security-reporting mailbox. If you simply press "Transfer repository" and declare victory, you risk leaving behind a situation where someone owns the code but nobody can publish a security patch for the package. Inventory every asset before handover and rotate all credentials once the new maintainer has taken over:

```bash
# Verify repository and release state before handover
gh repo view OWNER/REPO --json name,archived,defaultBranchRef,pushedAt
gh api repos/OWNER/REPO/collaborators --jq '.[].login'
gh api repos/OWNER/REPO/actions/secrets --jq '.secrets[].name'
gh release list --repo OWNER/REPO --limit 5
# After the new owner accepts, verify registry ownership and rotate tokens
npm owner ls PACKAGE_NAME
```

Communication also needs a schedule. Announce 30 to 90 days ahead, stating the last feature release, the security-patch cutoff (EOL), a migration guide and FAQs, and pin a status banner on the **first line of the README**, because most people read only the README and never open Discussions. After the handover, update every outward entry point (docs site, package page description, pinned notice on old issues) and move the former maintainer to Emeritus, avoiding "shadow permissions" or users continuing to ask someone who has already left.

:::tip[💡 Quick Tip]
Place the status banner at the very top of `README.md` and update the package's `repository` and `homepage` metadata at the same time. Whether users arrive from a search engine, a package manager or a bookmark, they will see the project status and where to go next at a glance, sharply reducing misdirected reports and complaints.
:::

:::warning[⚠️ Common Mistake]
The most dangerous move is "one-click archive and disappear": the repo is read-only, yet publishing rights in the package registry, CI secrets, the domain and the sponsorship account still sit with someone who has left, so nobody can fix a vulnerability when one appears. Another frequent error is announcing termination abruptly with no migration period, leaving downstream projects no time to respond. **An exit needs a checklist, lead time and an explicit end date** to be responsible to users.
:::

:::example[📝 Example 1: Planning a 60-day exit for a project whose three core maintainers are graduating]
**Problem**: All three core maintainers of a campus project are about to graduate. About 400 downstream projects depend on it, and one alumnus is willing to take over. Plan a 60-day execution path to either handover or archive.

**Steps**:

1. Days 1–10 (inventory): list the repository, package registries, CI secrets, domain, docs site, sponsorship accounts and security-reporting mailbox, and note who is currently recorded as owner of each.
2. Days 11–20 (negotiate and announce): confirm the alumnus's willingness and weekly capacity; publish a 60-day timetable saying whether the project will be handed over or enter maintenance mode.
3. Days 21–40 (document and transfer): complete `RUNBOOK.md` and `MAINTAINERS.md`, transfer repository and registry ownership, and update the README and package metadata.
4. Days 41–50 (rotate and rehearse): the new maintainer rotates all tokens and 2FA, then rehearses a patch release and a security-report flow.
5. Days 51–60 (close out): announce the completed handover, move the three original maintainers to Emeritus and pin the new reporting channel; if nobody takes over, declare EOL and archive.

**Solution**: The 60-day plan separates "technical handover" from "trust handover": inventory first to avoid missing invisible assets, announce early to give downstream users migration buffer, and rehearse to confirm the new maintainer can truly release independently. If no successor emerges by day 20, switch immediately to "maintenance mode + EOL + archive" rather than letting uncertainty drag on.
:::

:::example[📝 Example 2: Who handles a vulnerability discovered after handover?]
**Problem**: The project was handed to @chen last week and the old repository was archived. Today someone privately reports a vulnerability in the last released version. How should the original maintainer @alice respond so there is neither finger-pointing nor silence?

**Steps**:

1. Check the handover documents and EOL agreement: confirm whether that version is still within the security-support window and who now owns the reporting channel.
2. If still supported: forward immediately to @chen with a copy notice, follow the private reporting flow in `SECURITY.md` (Chapter 7), and let the current maintainer ship a patched version and security advisory.
3. If past EOL with no successor: reply clearly that "this version is no longer supported," offer alternatives or a fork suggestion, note the known risk in the status banner and, if needed, publish a final security advisory.
4. Record the incident and review whether the handover checklist missed the reporting mailbox or the support-window notice.

**Solution**: The answer depends on whether the handover clearly stated "who is responsible for security, until when." With an explicit channel and EOL, responsibility transfers smoothly; if it was never written down, that is precisely an incomplete handover checklist and should be corrected and disclosed. This reaffirms the core of 10-4: **the quality of an exit depends on the quality of the handover documents**.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is the core meaning of a "graceful exit"?**
- [x] Communicating in advance with a clear path so users and successors have time to adapt
- [ ] Quietly making the repository read-only to avoid being bothered
- [ ] Never admitting that nobody maintains the project anymore

> Explanation: What harms users is not that a project ends, but that it ends without warning; lead time and an explicit end date are what make an exit responsible to downstream users.

**2. After transferring a repository on GitHub, what typically still needs separate handling?**
- [x] Package-registry ownership (npm, PyPI, etc.), CI secrets, the domain and sponsorship accounts, followed by credential rotation
- [ ] Nothing; transferring the repository automatically carries everything along
- [ ] Only renaming the README; everything else syncs automatically

> Explanation: A repository transfer is not a complete project handover; registry ownership, keys and external services usually need manual transfer and rotation, or nobody can publish a security fix.

**3. When no successor can be found and the project must end, what is the better approach?**
- [x] Announce the EOL date and a migration guide in advance, pin a status banner at the top of the README, then archive
- [ ] Delete the repository and all docs, leaving users to fend for themselves
- [ ] Leave the project in a vague "last updated three years ago" state with no explanation

> Explanation: A public EOL, migration guide and status banner give downstream users buffer; silence or deletion only creates confusion and unpatched security risks.
:::

:::try[🧪 Try It]
Pick an open-source project you use or contribute to and run a "sustainability check-up" on it: (1) estimate the bus factor, i.e. how many people could independently ship a release; (2) list the real monthly costs, including tools and time; (3) write three lines of office hours and tiered response times; (4) inventory which accounts and keys would have to change hands if you had to hand over tomorrow. Record the four results on one page and you will immediately see the weakest link.
:::

:::challenge[🔥 Challenge]
Design and run a "90-day handover rehearsal" for a real project: simulate the original maintainer disappearing for a week while a second member independently handles issue triage, reviews a PR and ships a patch release (practise on a fork if needed). Log every step where you get stuck, every missing document and every absent permission, then feed those gaps back into `RUNBOOK.md` and `MAINTAINERS.md`. Afterwards ask yourself: did the bus factor truly rise, or did you only add a name?
:::

:::key[🔑 Key Terms]
**Burnout**: accumulated physical and mental depletion from sustained effort without recovery, prevented through rhythm, boundaries and backup. **Office hours**: publicly announced regular windows for handling project work, making the pace predictable. **Bus factor**: the minimum number of people who would have to disappear simultaneously to stall a project; 1 means a single point of failure. **Sponsorship**: financial or in-kind support that must come with transparency and must not buy decision rights. **Open Collective**: a collective sponsorship account with a public ledger. **Co-maintenance**: sharing triage, review and releases among several people with a ladder of gradual authorisation. **Successor**: a member cultivated through documentation, rotation, shadowing and leading who can maintain the project independently. **Maintenance mode**: no new features, security and compatibility fixes only. **End of life (EOL)**: the explicit date when official support stops. **Handover**: transferring the repository, package registry, keys and communication channels. **Archive**: making a project read-only while keeping its docs for reference. **Status banner**: a notice pinned at the top of the README stating the project's status and where to go next.
:::

:::exam[🏆 Chapter 10 Exam]
**1. Integrating Chapters 1 through 9, which description of "sustainable maintenance" fits best?**
- [x] Freeing a project from dependence on a single hero so it runs on institutions of roles, processes, versions, community and governance
- [ ] Maximising one person's reply speed and personally handling every issue year-round
- [ ] Assuming that enough automation makes documentation and community unnecessary

> Explanation: Sustainability is about removing single-point dependence; automation is only a tool and still needs docs, role division, governance and a healthy community.

**2. Which set most completely covers the typical signs of maintainer burnout?**
- [x] Lengthening reply intervals, dreading notifications, losing patience with review, repeatedly considering archiving
- [ ] Replying steadily within announced hours, regularly updating docs, rotating triage
- [ ] Working only on release days and ignoring the project the rest of the time

> Explanation: Burnout is accumulated long-term depletion, showing up as persistent avoidance and thoughts of giving up; the other two are healthy practice and a predictable rhythm respectively.

**3. What problem does replacing "instant replies" with "announced office hours + tiered response times" mainly solve?**
- [x] The dual risk of unlimited instant expectations and security reports being drowned out by general questions
- [ ] Insufficient test coverage in the code
- [ ] Choosing the wrong licence

> Explanation: A predictable rhythm manages user expectations, while tiering ensures P0 security vulnerabilities still get a 48-hour acknowledgement rather than being diluted by P3 questions.

**4. A maintainer needs two weeks off. Which announcement best embodies "gracefulness"?**
- [x] Stating exact dates, the freeze scope, an alternative channel for security reports and the return time
- [ ] Writing only "been busy lately, please bear with me"
- [ ] Posting nothing and clearing everything upon returning

> Explanation: Explicit dates, scope and backup reassure users and keep no gap in security reporting; vagueness or silence erodes trust.

**5. Which statement about the cost of an open-source project is most accurate?**
- [x] It includes cash outlays such as CI, hosting and certificates, plus the maintainer's time, which is the most expensive part
- [ ] An open licence means there is no cost at all
- [ ] Only server costs count; human effort is not a cost

> Explanation: Infrastructure and human effort are both real resources; laying out costs enables planning for sponsorship and division of labour instead of letting one volunteer absorb them silently.

**6. When corporate sponsorship enters a project, which practice best protects community trust?**
- [x] Publishing income and expenses, upholding that sponsorship buys no merge rights or roadmap control, and disclosing commissioned work
- [ ] Giving sponsors direct merge permissions to ship faster
- [ ] Hiding the source of sponsorship to avoid discussion

> Explanation: Money may enter, but technical judgement must return to the same open review and governance process; hiding or selling decision rights turns a public good into private gain.

**7. Beyond money, which of the following usually helps a small project survive long term the most?**
- [x] A regular contributor willing to share triage and review consistently
- [ ] A single large donation with no follow-up
- [ ] More unused cloud credits

> Explanation: Human effort directly lifts the heaviest triage and review load, and through the contributor ladder can grow into a successor, usually outperforming scattered resources.

**8. What is the most sensible sequence for raising the bus factor from 1 to 3?**
- [x] Document the process → rotate triage → shadow → lead a release → grant rights formally
- [ ] Grant all rights first → write docs later → rotate when convenient
- [ ] Publish a list of co-maintainers without assigning real work

> Explanation: Make tacit knowledge explicit first, build practice and trust step by step, then authorise; tiering and periodic revocation are also needed to avoid a fake backup or a security hole.

**9. After handing a repository over to a new maintainer on GitHub, what is most likely to be overlooked and cause risk?**
- [x] Package-registry ownership, CI secrets and the domain, plus later credential rotation
- [ ] The wording of the README title
- [ ] The display name of commit authors

> Explanation: A repository transfer does not move registries, keys or external services; missing them creates a gap where someone owns the code but nobody can ship a security fix.

**10. When no successor can be found and the project must end, which option best embodies a "graceful exit"?**
- [x] Announce the EOL date and migration guide ahead of time, pin a status banner at the top of the README, then archive while keeping the docs
- [ ] Delete the repository outright, forcing users to find replacements themselves
- [ ] Leave the project in the vague state of "last updated years ago" with no explanation

> Explanation: An explicit end date, migration guide and status banner give downstream users time to adapt; silence or deletion only creates confusion and unpatched security risks.
:::
