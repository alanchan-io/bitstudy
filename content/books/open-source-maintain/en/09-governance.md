---
title: 'Governance Models & Decision-Making'
order: 9
level: 3
minutes: 20
summary: 'Learn to choose a fitting governance model for an open-source project, establish written decision processes and an RFC workflow, design a predictable contributor ladder and permission scheme, and put governance documents such as GOVERNANCE.md into practice so the project stays healthy through disagreement and growth.'
---

:::note[📌 Chapter Overview]
A project that gets off the ground is not guaranteed to stay healthy. When contributors multiply, opinions diverge, and the founder can no longer rally everyone, what holds the project together is governance, not enthusiasm. This chapter compares common governance models, turns decisions into a traceable RFC process, converts trust into clear permissions through a contributor ladder, and ends with drafting governance documents that people will actually follow.
:::

## 9-1 Common Governance Models

**Governance** answers four questions: who has the authority to set the project's direction, how decisions are made, how conflicts are resolved, and how decision-makers themselves are replaced or supplemented. It differs from *management*: management handles day-to-day scheduling and execution, while governance deals with the source and boundaries of authority. Even a project with a single maintainer already has governance — it simply has not been written down. Once there are three or more participants, or commercial sponsorship and outside contributors appear, unwritten governance becomes a breeding ground for misunderstandings and friction.

Why does this matter now? Many projects start on the founder's personal influence, which makes decisions fast and cheap, but also plants three risks: **single-point dependency** (progress stalls when the founder leaves or burns out), **expectation gaps** (contributors cannot tell whether they can influence direction), and a **crisis of trust** (users and companies cannot be sure that licensing or direction will not change abruptly). A clear governance model turns these grey areas into public rules, and becomes an important signal for foundations, adopters, and prospective co-maintainers deciding whether to invest.

| Model | Where decision authority sits | Main strengths | Main risks | Best fit |
| --- | --- | --- | --- | --- |
| Benevolent Dictator (BDFL) | One founding figure has final say | Fast decisions, coherent direction | Single-point bottleneck, hard succession | Early projects, strong design vision |
| Core team / meritocracy | Consensus or vote among active core maintainers | Shared responsibility, trust accumulates | Slower decisions, risk of an inner circle | Steadily growing community projects |
| Foundation / board | Legal board plus a technical committee (PMC / TOC) share power | Clear legal and financial entity, outlives individuals | Heavier administration and process | Ecosystem-scale, multi-sponsor projects |
| Corporate-led | Sponsoring company and its technical leads | Funding, full-time staff, solid infrastructure | Direction may favour the sponsor, trust is tested | Tools tightly integrated with a company's products |
| Rotating / collective | Rotating maintainers or open co-maintenance | Power stays distributed, low barrier to join | Higher coordination cost, direction can drift | Mature specs focused on maintenance |

Governance is not a label you pick once and never revisit; it evolves with the project. A common path is "one leader → several core maintainers → a formal technical committee → a foundation or trust," and each step usually brings more contributors, stronger compatibility promises, and larger sponsorship. Python's transition from Guido van Rossum's BDFL to a steering council is a classic case of turning individual judgement into institutional decision-making. Conversely, projects that lean too heavily on one maintainer often fork when that person steps away. Rather than asking "which model is best," ask "what is the lightest arrangement of authority and responsibility that fits our current scale and risks?"

Discussions of governance should also separate three distinct kinds of power: **copyright and licensing of the code**, **ownership of trademarks and domain names**, and **the practical ability to merge and release**. A founder may still hold the trademark while handing merge rights to the core team; a foundation may hold the legal entity and funds while a technical committee sets technical direction. Writing these three layers down prevents disputes over relicensing, handover, or forks. Hybrid models are common too — for example "core-team consensus with a BDFL arbitrating deadlocks," or "a foundation holding assets while a company sponsors development."

:::tip[💡 Tip]
At the start, there is no need to incorporate a foundation or design a full charter. Write one page covering "who can merge, who resolves disputes, and how to join the core" — that is far more practical than an impressive system nobody follows. Governance overhead should grow with the project's scale.
:::

:::warning[⚠️ Common mistakes]
A frequent error is equating "the most commits" with "fit to govern," or writing down a vision and values while omitting the decision procedure entirely. The first confuses technical skill with decision-making ability; the second collapses at the first real disagreement. Also, before donating a project to a foundation, confirm that the licensing chain of every contribution (DCO or CLA) is complete — you cannot transfer other people's code without their authorization.
:::

:::example[📝 Example 1: Choosing a governance model for a three-person project]
**Problem**: A has developed a utility library alone for six months. Two regular contributors have recently joined, and they are arguing over whether to support a new framework. How should A choose and design a governance model?

**Steps**:

1. Assess scale and risk: three active maintainers, no corporate sponsor yet, compatibility commitments just beginning — no need for a legal entity or finances yet.
2. Compare options: a BDFL converges fastest but leaves the other two feeling excluded; a foundation is too administratively heavy; a core maintainer group best fits the current size.
3. Add a deadlock fallback: state explicitly, "Consensus first; if no convergence within two weeks, A acts as final arbiter but must give written reasons."
4. Write the rules on a single page, publish them, and revisit as headcount or sponsorship grows.

**Solution**: Adopt a hybrid of "core maintainer group + BDFL arbitration fallback." It gives all three maintainers a voice and the ability to object while retaining a way to break deadlocks. Revisit the model when the project scales or a foundation enters the picture, avoiding heavyweight institutions too early.
:::

:::example[📝 Example 2: Protecting the public interest in a corporate-sponsored project]
**Problem**: Contributors to a framework funded by full-time company staff worry that the roadmap only serves the sponsor's internal needs. How can maintainers adjust governance to ease that concern?

**Steps**:

1. Separate "sponsorship" from "decision-making": the company provides money and staff, while a technical committee including outside representatives decides the technical direction.
2. Make the process public: all major changes go through an open RFC where anyone can propose alternatives or objections.
3. State public-interest commitments: write compatibility promises, a pledge not to add private protocols for a single customer, and a guarantee that licensing will not change without consultation into the governance document.
4. Create diverse seats: ensure at least one active contributor who is not a company employee joins the decision layer, and publish meeting notes.

**Solution**: Split "corporate sponsorship" from "community governance." The company keeps its resource and brand role, while a technically diverse committee exercises decision authority through public RFCs. This makes use of full-time resources while earning community trust through an auditable process.
:::

:::quiz[🧠 Quiz 9-1]
**1. What are the core questions governance answers?**
- [x] Who can set direction, how decisions are made, how conflicts converge, and how decision-makers are replaced
- [ ] How many pull requests to merge each day
- [ ] Which code formatter the project should use

> Explanation: Governance concerns the source, procedure, and boundaries of authority; daily scheduling and tool choice belong to management and implementation.

**2. Which statement about the BDFL (Benevolent Dictator For Life) model is most accurate?**
- [x] Decisions are fast and coherent, but it creates single-point dependency and succession risk
- [ ] It prevents all disagreement and suits large foundations best
- [ ] Because there is no vote, no written rationale is needed

> Explanation: A BDFL trades a single final ruling for efficiency; the main cost is the bottleneck and handover difficulty, so written reasons are still important for traceability.

**3. A three-person core team is considering joining a foundation immediately. What is the more pragmatic move?**
- [x] First write down merge rights, dispute handling, and how to join the core; evaluate a foundation once scale and sponsorship grow
- [ ] Incorporate a foundation first, then backfill the decision process
- [ ] Set no rules at all until the project passes fifty contributors

> Explanation: Governance overhead should match scale. Putting the lightest authority rules in place first is more effective than introducing legal and administrative structure too early.
:::

## 9-2 Decision Processes & RFCs

A governance model still needs an answer to "how are decisions actually made?" Not every change deserves a meeting: fixing a typo can be merged directly, an internal function is guarded by PR review, but changes affecting the public API, configuration format, data model, or license should reach consensus before work begins. Classifying decisions by scope of impact is the key to avoiding "meetings for trivia, guesswork for big calls."

| Decision type | Impact | Required process | Record |
| --- | --- | --- | --- |
| Routine fix (typo, small bug) | Low, easily reverted | PR + normal review | Commit / PR description |
| General feature or refactor | Medium, affects some modules | PR + CODEOWNERS review | PR discussion |
| Public API / breaking change | High, affects downstream users | RFC + comment period + migration plan | RFC + CHANGELOG |
| Architecture, license, or governance change | Project-wide, long-term irreversible | RFC + core consensus or vote | RFC / ADR + governance doc update |

An **RFC (Request for Comments)** keeps the proposal, rationale, trade-offs, and objections in a public, traceable place. It solves three recurring pains: asynchronous work across time zones makes live meetings hard, so written discussion lets everyone respond on their own schedule; as members come and go, newcomers can understand "why it was designed this way" instead of relitigating old arguments; and "someone said something in chat" no longer counts as a decision, preventing reliance on memory or private messages. Python's PEPs, Rust's RFCs, and the ADRs (Architecture Decision Records) used by many projects all follow the same spirit.

An RFC typically moves through **Idea → Draft → Discussion → Final Comment Period (FCP) → Accepted / Rejected / Deferred → Implementation → (optionally) an ADR capturing the outcome**. The FCP is what makes discussion converge: announce a fixed window (for example, one to two weeks) and state that "absent strong objections, this passes," so debate has an endpoint rather than dragging on forever. Note that **silence is not consent**, so most projects also require a minimum number of reviewers or explicit sign-off from several core members.

**Consensus** does not mean "everyone is delighted"; it means "no one has an unacceptable objection" and that dissenting views have been heard and answered. Voting suits clear-cut choices that need a definite result, but a pure majority can steamroll the few members who hold key technical insight, so teams often debate thoroughly first and then vote within the core group. Whichever route you take, leave a decision record: status, decision-makers, date, rationale, and rejected alternatives. When a later decision supersedes an earlier one, mark the old record as Superseded and link the new one instead of rewriting history — that preserves the context for future maintainers.

Below is an RFC skeleton you can adapt as `rfcs/0000-template.md`:

```md
# RFC: <short title>

- Status: Draft | Discussion | FCP | Accepted | Rejected | Deferred
- Author: <name>
- Champion: <maintainer steering the decision>
- Created: YYYY-MM-DD
- FCP ends: YYYY-MM-DD

### Summary
One paragraph describing the proposed change.

### Motivation
What problem does this solve, and for whom?

### Design
Concrete specification, with examples and compatibility impact.

### Alternatives considered
Other options and why they were not chosen.

### Rollout & migration
Steps, timeline, and how existing users are affected.

### Open questions
Unresolved points that must be settled before acceptance.
```

:::tip[💡 Tip]
Name a "champion" (the maintainer steering the decision) and an explicit comment deadline at the very start of every RFC, and show its status in the header. Proposals without a champion are the ones most likely to drift indefinitely in discussion.
:::

:::warning[⚠️ Common mistakes]
Do not treat an RFC as a formality — writing it up, announcing it, and refusing objections — and do not begin a large rewrite without a written conclusion. Another trap is "silence means consent" without a minimum reviewer count: on a low-traffic project, one or two key users may miss the notice and the decision is already made, provoking a much bigger backlash later.
:::

:::example[📝 Example 1: Choosing the right decision process for a change]
**Problem**: An HTTP library plans to switch its configuration format from JSON to YAML and stop reading old config files. How should maintainers determine the process and draft the proposal?

**Steps**:

1. Assess impact: the change breaks existing users' config files, so it is a high-impact public interface and breaking change — it warrants an RFC, not a direct PR.
2. Scope the proposal: explain the motivation (e.g. comments and multi-line strings), the concrete new format, and compatibility/migration for the old one.
3. List alternatives: keep JSON and add features only, support both formats during a transition, or make a single cut in a Major release.
4. Set a convergence mechanism: announce a two-week FCP, require at least two core maintainers to weigh in, and notify known downstream projects.

**Solution**: Follow "RFC + FCP + Major-version migration." The RFC must specify compatibility and a migration guide so users can assess the cost. If objections centre on compatibility, fall back to the "dual-format for one Minor version" alternative instead of pushing ahead.
:::

:::example[📝 Example 2: Breaking a deadlock between two core maintainers]
**Problem**: After two weeks of RFC discussion, two core maintainers still strongly disagree on whether to add a new dependency, and the debate has drifted away from technical facts. How can it converge?

**Steps**:

1. Return to motivation and evaluation criteria: break the dispute into verifiable questions (the dependency's security record, package size, maintenance activity, cost of implementing it ourselves) and gather data.
2. Have the champion summarize points of agreement and disagreement, listing facts both sides accept so the argument does not repeat itself.
3. If consensus is still out of reach, trigger the FCP defined in the governance document, asking all active maintainers to state a position within a set window, with an arbiter ruling and giving written reasons if needed.
4. Record the outcome along with the unaccepted views in the RFC / ADR, preserving the minority opinion for future review.

**Solution**: Turn an emotional standoff into comparable technical evidence, then settle it using the convergence mechanism pre-agreed in the governance document (FCP / arbitration). What matters is a legitimate, well-documented process — not letting the loudest or earliest voice win. If new evidence emerges later, a new ADR can supersede the old conclusion.
:::

:::quiz[🧠 Quiz 9-2]
**1. Which change most warrants an RFC before any code is written?**
- [x] Dropping support for an old configuration format as a public breaking change
- [ ] Fixing a typo in the README
- [ ] Renaming a variable inside an internal function

> Explanation: Breaking changes that affect the public interface and downstream users need prior consensus and a migration plan; typos and purely internal refactors go through normal PR review.

**2. What is the main purpose of the Final Comment Period (FCP) in an RFC?**
- [x] Setting a clear comment deadline so discussion has a convergence point
- [ ] Keeping the proposal in draft status forever
- [ ] Replacing code review and tests

> Explanation: The FCP uses a fixed window and "pass absent strong objections" to give discussion an endpoint, usually paired with a minimum reviewer count so silence is not mistaken for agreement.

**3. Which statement about consensus is correct?**
- [x] No one has an unacceptable strong objection and dissenting views have been answered; it need not be enthusiastic unanimity
- [ ] Every contributor must vote in favour
- [ ] It means maintainers simply make a top-down call without discussion

> Explanation: Consensus is about hearing and addressing objections, not unanimous approval or unilateral decree; both are common misconceptions.
:::

## 9-3 Contributor Ladder & Permissions

The most overlooked part of governance documents — and the most frequent source of friction — is "who is allowed to do what." A **contributor ladder** turns the abstract notion of "trust" into concrete, predictable roles: each rung lists permissions, responsibilities, promotion criteria, and how to step down. Its value is not only security; it gives newcomers a visible growth path — fix a bug today, review others' PRs in a few months, and later help shape direction. When the criteria are public, promotion depends on verifiable contributions rather than on who you know.

| Level | Typical permissions | Main responsibilities | Promotion basis |
| --- | --- | --- | --- |
| User / Reporter | Open issues, join discussion | Clear reports with reproduction steps | High-quality reports and sustained participation |
| Contributor | Submit PRs (fork or branch) | Follow the contribution guide, add tests, respond to review | Multiple substantive merged changes |
| Triage / Reviewer | Apply triage labels, review and recommend | Answer issues, guard code quality and etiquette | Consistent review quality and judgement |
| Maintainer (Committer) | Write access, merge PRs, cut releases | Guard compatibility, handle security issues, mentor newcomers | Long-term involvement and cross-module familiarity |
| Core / Governing body (PMC / TOC) | Vote, amend governance rules, manage permissions | Protect project direction, arbitrate disputes, plan succession | Nomination plus consensus of the existing governing body |

Permissions should follow **least privilege**: grant the minimum access needed for current responsibilities and elevate step by step as needed. GitHub roles (Read / Triage / Write / Maintain / Admin), teams, and CODEOWNERS allow fine-grained division of labour — for instance, reviewers get Triage and review rights while merge rights stay with maintainers, and branch protection requires checks and approval before merging, which even maintainers should not bypass. Require admins to enable two-factor authentication (2FA), prefer signed commits, and periodically clean up inactive high-privilege accounts to reduce the blast radius of a compromised account or an accidental action.

Beyond technical permissions come legal authorizations. **DCO (Developer Certificate of Origin)** uses a `Signed-off-by:` line in each commit to attest that the contributor has the right to submit the code under the project's license; it is lightweight, collects no personal data, and is widely used by Linux and Kubernetes. **CLA (Contributor License Agreement)** is a more complete written grant often required by companies or foundations, useful for later relicensing or legal claims, but heavier to sign and requiring a distinction between individual and corporate (Corporate CLA) signatures. Whichever you choose, document it in CONTRIBUTING.md and enforce it in CI so you do not discover a broken contribution chain after the fact.

A healthy ladder defines both "how to move up" and "how to move out." Promotion works best as "public criteria + nomination + consensus among existing maintainers," with a probation period when appropriate. Long-inactive members keep an honorary title (emeritus) while write and admin access is revoked, avoiding "zombie Admins." If someone violates the code of conduct or abuses authority, there must also be a defined suspension/revocation procedure and an appeals channel. Writing this down makes power transitions routine rather than emotionally charged.

Below is a Kubernetes-style `OWNERS` file showing how the reviewer/approver ladder maps onto a concrete file:

```yaml
# OWNERS file for the docs subsystem
approvers:
  - alice
  - bob
reviewers:
  - carol
  - dave
  - erin
labels:
  - area/docs
options:
  no_parent_owners: false
```

:::tip[💡 Tip]
For each rung, write one concrete sentence about "what you must do to be promoted" (for example, "five reviewed and merged PRs plus ten reviews within three months"). That is far more convincing than adjectives like "strong performance" and cuts down on subjective disputes.
:::

:::warning[⚠️ Common mistakes]
Do not hand out Admin as a badge of seniority, and do not let a single maintainer hold all permissions with no backup or handover plan. Before granting write access, confirm the contributor has completed the DCO/CLA and enabled 2FA; when people fade away, revoke their permissions instead of leaving old accounts with admin rights indefinitely.
:::

:::example[📝 Example 1: Designing promotion criteria for Reviewer]
**Problem**: A contributor has submitted steadily for six months and maintainers want to nominate them as a Reviewer. Design a set of verifiable, public criteria and a process.

**Steps**:

1. Define responsibilities: a Reviewer checks PRs for correctness, style, and test coverage and answers issues, but does not yet merge into protected branches.
2. Set quantitative reference thresholds: e.g. at least five substantive merged PRs, at least ten reviews participated in, and the ability to explain design trade-offs clearly.
3. Set qualitative criteria: specific and respectful feedback, ability to spot potential risks, adherence to the code of conduct.
4. Process: nomination by one maintainer → call for input in the core forum → one-month trial → confirmation and an update to OWNERS / team lists; if not confirmed, give concrete improvement suggestions.

**Solution**: Treat contribution counts as an entry reference rather than the sole criterion, pair them with a qualitative assessment of review quality and communication, and complete the authorization through nomination, trial, and announcement. This gives the candidate a clear direction and makes the decision credible to others.
:::

:::example[📝 Example 2: Handling an inactive former maintainer]
**Problem**: An early co-founder has had no activity for a year yet still holds organization Admin rights, worrying current maintainers about security and decision efficiency. How should this be handled?

**Steps**:

1. Reach out privately and kindly first to confirm whether they are taking a break or have stepped away, and keep a written record.
2. Following the governance document's definition of "inactive" (e.g. no substantive activity for six consecutive months), explain the upcoming permission change and give a reasonable window to respond.
3. Move them to emeritus / honorary maintainer status, keeping credit and the title while revoking Admin and write access.
4. Update OWNERS, CODEOWNERS, and governance docs, thank them politely in an announcement, and check whether any branch protection rules or secrets need to be transferred.

**Solution**: Balance "respecting past contribution" with "reducing risk": communicate first, then downgrade according to pre-agreed rules, revoking high privileges while keeping the honorary status. Because the rule was written down and applied consistently, it will not be read as a power grab, and it closes the single-point permission gap.
:::

:::quiz[🧠 Quiz 9-3]
**1. What does the principle of least privilege mean in open-source authorization?**
- [x] Grant only the minimum access needed for current responsibilities, elevating step by step as required
- [ ] Give every active contributor Admin rights to signal equality
- [ ] Never grant anyone merge rights to eliminate risk

> Explanation: Least privilege limits the damage from mistakes or account compromise while keeping authority aligned with responsibility; both over-concentration and over-distribution carry risk.

**2. What is the main shared purpose of DCO and CLA?**
- [x] Confirming that contributors have the right to submit their work under the project's license, keeping the licensing chain intact
- [ ] Automatically merging all pull requests
- [ ] Replacing code review and the code of conduct

> Explanation: Both address the legal authorization of contributions; DCO uses a lightweight `Signed-off-by:` attestation, while a CLA is a fuller written agreement.

**3. What is the most appropriate way to deal with a long-inactive former maintainer who still holds Admin rights?**
- [x] Contact them to confirm, then downgrade to emeritus and revoke high privileges per the pre-defined governance rules
- [ ] Delete their account and all historical contributions outright
- [ ] Keep every permission forever because they were a founder

> Explanation: Revoking privileges respectfully and auditably under pre-published rules maintains security without looking like a personal power struggle; keeping an honorary title and credit is common practice.
:::

## 9-4 Writing Governance Documents

The principles of the previous three sections only take effect once they are written down. A governance document is not a showcase charter; it is the first place a contributor looks when a question arises: Can I change this module? Who decides whether to accept this breaking change? Who do I talk to when I disagree? A good document makes the answer findable rather than dependent on asking around or guessing.

Each common file has a distinct job, and the worst mistake is duplicating content across files until they contradict each other. CONTRIBUTING.md covers "how to contribute" (setup, workflow, DCO/CLA); CODE_OF_CONDUCT.md covers "how we treat each other" and reporting channels; GOVERNANCE.md covers "how decisions are made"; MAINTAINERS.md or OWNERS lists current roles and responsibilities; SECURITY.md covers private vulnerability reporting; the RFC / ADR directory preserves decision context. Link between them, and when a rule changes, edit a single source of truth to keep files from drifting apart.

| File | Question it answers | Suggested location |
| --- | --- | --- |
| GOVERNANCE.md | Who decides, what the process is, how to enter or leave the decision layer | Repository root, linked from README |
| CONTRIBUTING.md | How to set up the environment, submit PRs, and sign DCO/CLA | Repository root |
| CODE_OF_CONDUCT.md | Behaviour standards and reporting / enforcement flow | Repository root |
| MAINTAINERS.md / OWNERS | Current role holders and areas of responsibility | Root or `.github/` |
| RFC / ADR directory | Past and in-progress design decisions and their rationale | `rfcs/` or `docs/adr/` |
| SECURITY.md | Private vulnerability reporting and response commitments | Repository root |

An actionable **GOVERNANCE.md** usually has six parts: ① purpose and scope (what it governs and what it does not); ② roles and responsibilities (matching the ladder in 9-3); ③ decision-making (matching the classification, RFC, FCP, and record-keeping in 9-2); ④ joining and leaving (nomination, inactivity downgrade, revocation); ⑤ conflict resolution (escalation path, arbiter, last-resort options including the freedom to fork); and ⑥ **how this document is amended** (who can change it, whether public notice and consultation are required). The last item is the most often forgotten, yet it is what lets governance evolve with the project.

Write in verifiable terms — "who, under what conditions, does what, and records what" — instead of unenforceable slogans like "we value openness and inclusion." Be conservative with promises: "aim for an initial response within five working days" is better than "always reply within 48 hours," because an SLA you cannot meet erodes trust. Ship a one-page minimum version you can actually enforce, test it against real disagreements, and revise it annually. Keep the document under version control and route every edit through a PR with community notice, rather than quietly rewriting the rules. For translations, state which language is authoritative to avoid disputes over wording.

Below is a GOVERNANCE.md skeleton you can adapt to your project's reality:

```md
# Governance

### 1. Scope
What this document governs and what it does not.

### 2. Roles
Contributor, Reviewer, Maintainer, Steering Committee — see MAINTAINERS.md.

### 3. Decision-making
Classify changes; major changes use an RFC with a 14-day FCP.
Decisions are recorded in rfcs/ and linked from the release notes.

### 4. Joining and leaving
Nominations require two maintainer approvals; inactive roles move to emeritus
after 6 months and their write access is revoked.

### 5. Conflict resolution
Discuss in the public RFC first; unresolved disputes go to the Steering
Committee, which publishes a written rationale.

### 6. Amending this document
Changes require a PR, a 7-day public notice, and Steering Committee approval.
```

:::tip[💡 Tip]
When unsure how much to write, start with just "decision-making" and "who can merge." One page of rules that are actually followed beats twenty pages nobody reads; add clauses as new disputes arise.
:::

:::warning[⚠️ Common mistakes]
The greatest danger is a gap between document and reality: writing that decisions are made by consensus while one person actually calls the shots is more disappointing than having no document at all. Another common error is promising unachievable response times or "never breaking compatibility," which shakes community trust the moment it is violated. Before finalizing, ask several active contributors to read every clause and confirm it is genuinely doable.
:::

:::example[📝 Example 1: Drafting a "decision-making" clause]
**Problem**: A four-person core team wants to write the "decision-making" section of GOVERNANCE.md so it is enforceable and consistent with current practice. Demonstrate how to draft it.

**Steps**:

1. Classify first: typos and small fixes go through PR review; public API or breaking changes require an RFC; governance rule changes need agreement from all core members.
2. Fix venue and timing: discuss all RFCs as PRs in `rfcs/`, with at least 14 days of FCP and at least two maintainers stating a position.
3. Fix convergence and records: pass absent strong objections, write the result back into the RFC status and link it from PRs / CHANGELOG; on a deadlock, the rotating champion calls a core vote.
4. Rewrite in verifiable language, avoiding vague words like "try to" or "in principle."

**Solution**: Produce a clause such as: "Ordinary changes are merged after review by one maintainer; changes involving the public API or breaking compatibility must be proposed as an RFC in `rfcs/`, undergo a Final Comment Period of at least 14 days with at least two maintainers stating a position, and may be implemented only absent strong objections, with the conclusion recorded in the RFC and CHANGELOG" — precise enough for anyone to follow and audit.
:::

:::example[📝 Example 2: Revising an over-promising governance document]
**Problem**: A project's GOVERNANCE.md says "every issue is guaranteed a reply within 24 hours, the public API will never change, and any contributor may join the final vote." Identify the three problems and rewrite them as enforceable clauses.

**Steps**:

1. "Reply within 24 hours": impossible to guarantee for a volunteer project — rewrite as "aim for an initial response within five working days, with a priority label."
2. "Never change the public API": conflicts with SemVer's Major version mechanism — rewrite as "the public API follows semantic versioning; breaking changes require an RFC and a migration guide."
3. "Any contributor may join the final vote": mismatched with responsibility — rewrite as "RFCs are open for public comment by everyone, while the final vote is exercised by core maintainers under this governance document."

**Solution**: Replace absolute, unfulfillable promises with conditional, measurable, procedural statements. Enforceable documents get followed; breaking an over-promise does far more damage to trust than stating limitations honestly up front.
:::

:::quiz[🧠 Quiz 9-4]
**1. Where should GOVERNANCE.md live so contributors can easily find it?**
- [x] In the repository root, linked from the README
- [ ] Only in a private wiki so outsiders cannot see it
- [ ] Sent as a quarterly email to subscribers only

> Explanation: Governance rules must be public and easy to discover; placing the file in the root and linking it from the README is community convention and keeps it versioned alongside the code.

**2. What belongs in the "how this document is amended" clause?**
- [x] What procedure, how much public notice, and who must approve a change to the governance rules
- [ ] The company's annual budget and employee salaries
- [ ] Each contributor's preferred indentation width

> Explanation: The governance document itself needs a clear amendment procedure so it can evolve with the project and cannot be quietly changed without legitimacy.

**3. Which commitment in a governance document is most appropriate?**
- [x] A measurable target you aim to meet, such as "aim for an initial response within five working days"
- [ ] "Guaranteed to fix every problem within 24 hours" to show good faith
- [ ] Only values slogans, with no concrete procedure

> Explanation: Unachievable SLAs erode trust; measurable, conservative commitments paired with clear procedures make a document that can be followed long term.
:::

:::try[🧪 Try it]
Pick an open-source project you contribute to or maintain. Against the table in 9-1, write down its current governance model and one potential risk. Then, following the skeleton in 9-4, draft a "decision-making" clause of five lines or fewer in your notes, and see which points actually lack consensus.
:::

:::challenge[🔥 Challenge]
Imagine a single-leader project growing to six active maintainers within 18 months. Design a governance evolution plan: when to introduce the contributor ladder, establish the RFC and FCP process, publish GOVERNANCE.md, and handle permission revocation and succession for inactive maintainers — explaining at each stage how you avoid introducing heavyweight institutions too early.
:::

:::key[🔑 Key terms]
**Governance**: rules defining the source of authority, decision procedures, and conflict resolution. **BDFL**: a model where one "benevolent dictator" has final say. **Meritocracy / core team**: collective decisions by active contributors. **Foundation / technical committee (PMC / TOC)**: legal and distributed-power structures supporting an ecosystem. **RFC**: a written proposal and public discussion process. **FCP**: Final Comment Period, setting a convergence point for discussion. **ADR**: Architecture Decision Record. **Consensus**: no unacceptable strong objection and dissenting views have been answered. **Contributor ladder**: a role path built from permissions, responsibilities, promotion, and exit. **Least privilege**: granting only the minimum access needed for current responsibilities. **DCO / CLA**: legal authorization mechanisms for contributions. **Emeritus**: a title retained after retirement or inactivity.
:::

:::exam[🏆 Chapter 9 exam]
**1. A project grows from one leader to five active maintainers, and friction appears over unclear decision rights. What should be done first?**
- [x] Write down the minimal rules for who can merge, how decisions are made, and how to join the core
- [ ] Immediately transfer all copyright and trademarks to a foundation
- [ ] Stop accepting external pull requests to reduce conflict

> Explanation: Governance overhead should match scale; put the lightest authority and decision rules in place first, and evaluate heavier structures once scale and sponsorship grow.

**2. Which statement about the BDFL model is correct?**
- [x] Its strength is fast, coherent decisions; its weakness is single-point dependency and succession risk
- [ ] It suits projects that need no written records at all
- [ ] Final authority rotates among all contributors

> Explanation: A BDFL concentrates final judgement in one person for efficiency, so the main risk falls on that individual; written rationale is still valuable.

**3. A company-funded full-time project wants to improve community trust in the fairness of its roadmap. What is the most effective governance adjustment?**
- [x] Let a technical committee including outside representatives decide direction through public RFCs, and state public-interest commitments
- [ ] Move all discussion to an internal company mailing list
- [ ] Let the sponsor unilaterally decide every breaking change

> Explanation: Separating "sponsorship" from "decision-making," combined with open process and outside seats, builds auditable trust while still using the available resources.

**4. Which change most needs an RFC?**
- [x] Ending support for an existing public API and asking downstream users to migrate
- [ ] Fixing a typo in the docs
- [ ] Renaming a private variable not referenced externally

> Explanation: Breaking changes affecting the public interface and downstream users need prior consensus and a migration plan; low-impact, easily reverted edits go through normal PR review.

**5. What is the main purpose of pairing an FCP with a minimum reviewer count?**
- [x] Giving discussion a convergence point while preventing silence from being read as consent
- [ ] Delaying every decision until nobody has an opinion
- [ ] Replacing CODEOWNERS code review

> Explanation: The FCP sets a deadline and the minimum reviewer count ensures key contributors actually saw the proposal; together they prevent a "quiet pass" from provoking backlash.

**6. Which statement about consensus and voting is most accurate?**
- [x] Consensus means objections have been heard and answered with no strong opposition, not necessarily unanimous approval; voting yields a definite result
- [ ] Consensus requires unanimous agreement, while voting needs no discussion
- [ ] Both can be decided entirely in a private chat room

> Explanation: Consensus emphasizes handling objections rather than unanimity, and voting suits cases needing a clear conclusion; decisions should leave a public record.

**7. When an old ADR is replaced by a new decision, what is the appropriate action?**
- [x] Mark the old ADR as Superseded and link the new document, preserving the original rationale and history
- [ ] Rewrite the old ADR so it looks like the new conclusion was intended all along
- [ ] Delete the old ADR and its related commit history

> Explanation: Preserving history lets future maintainers understand why something was done and later changed; overwriting or deleting destroys traceability.

**8. Under least privilege, which permissions best fit a newly appointed Reviewer?**
- [x] Triage and review rights, with merges into protected branches still guarded by maintainers
- [ ] Organization Admin and write access to every repository right away
- [ ] No permissions at all, just an informal verbal request to look at code

> Explanation: Permissions should match responsibilities and be elevated gradually; over-granting enlarges the risk, while granting none makes the responsibility unenforceable.

**9. Which statement about the difference between DCO and CLA is correct?**
- [x] DCO is a lightweight `Signed-off-by:` attestation of the right to submit, while a CLA is a fuller written licensing agreement
- [ ] DCO applies only to companies and CLA only to individuals
- [ ] Both are used to automate CI builds

> Explanation: Both confirm the legal authorization of contributions; DCO is lightweight and collects no personal data, while a CLA is fuller, common with companies or foundations, and distinguishes individual from corporate signatures.

**10. While auditing GOVERNANCE.md you find "guaranteed to fix all vulnerabilities within 24 hours" and "the public API will never change." What is the best correction?**
- [x] Replace them with a measurable initial-response target and govern compatibility changes through SemVer plus RFC / migration guides
- [ ] Keep the wording as a sign of good faith toward the community
- [ ] Delete GOVERNANCE.md and adopt no rules at all

> Explanation: Unachievable absolute promises erode trust; turning them into procedural, measurable clauses aligned with the versioning policy produces governance that can be sustained.
:::
