---
title: 'Issue & PR Triage'
order: 3
level: 3
minutes: 20
summary: 'Turn a steady stream of issues and pull requests into an ordered work queue: build a consistent label system, write clear yet humane replies and closure notes, identify duplicates, invalid and abusive reports, and sustain triage with a regular cadence and backlog cleanup.'
---

:::note[📌 Chapter overview]
Once a project is public, issues and pull requests arrive continuously, and no maintainer can handle every one immediately. **Triage** turns that messy inflow into a queue with clear categories, priorities and next steps. This chapter starts with a label system, moves on to replying, closing and organizing, then covers duplicate, invalid and malicious reports, and finishes with a sustainable cadence and backlog cleanup.
:::

## 3-1 Label Systems and Classification

"Triage" comes from emergency medicine: you do not treat everyone at once, you first assess urgency and route each case to the right department so limited resources go where they matter most. Open-source projects face the same problem. Bug reports, feature wishes, documentation fixes and contributors' PRs all land in one list. Without classification, maintainers end up picking whatever catches their eye, and genuine blocking defects get buried.

Labels are the lightest classification tool — and the easiest to abuse. A good label system is not "add one whenever something new comes up"; it defines a small set of **mutually exclusive, unambiguous, machine-readable** dimensions. In practice, use four:

1. **Type**: what kind of item is this? `type: bug`, `type: enhancement`, `type: docs`, `type: question`. Choose one primary type per item.
2. **Status**: where is it in the workflow? `status: needs-triage`, `status: needs-info`, `status: accepted`, `status: in-progress`, `status: needs-review`. Status changes as work progresses.
3. **Priority**: how urgent is it? `priority: high` (blocks most users or affects security), `priority: medium`, `priority: low`. Three levels are usually enough; finer scales rarely help.
4. **Area**: which module does it touch? For example `area: cli`, `area: api`, `area: build`. Useful for larger projects; smaller ones can skip it.

| Dimension | Suggested prefix | Question it answers | Mutually exclusive | Example labels |
| --- | --- | --- | --- | --- |
| Type | `type:` | What kind of work is this? | Yes, one primary type | `type: bug`, `type: docs` |
| Status | `status:` | Who does what next? | Yes, replaced as it moves | `status: needs-info`, `status: accepted` |
| Priority | `priority:` | How urgent is it? | Yes, one level | `priority: high`, `priority: low` |
| Area | `area:` | Which module is involved? | No, multiple allowed | `area: cli`, `area: api` |
| Recruitment | No prefix | Is it suited to a specific contributor? | No, an extra tag | `good first issue`, `help wanted` |

Prefixes are more than cosmetic: `type:` and `status:` make labels sort into groups in the UI and let bots infer which rule to trigger. Even more important is **one canonical name per concept** — keeping `bug`, `bug report` and `defect` side by side splits the same problem into three piles and distorts search and metrics. Aim for 10 to 20 core labels, each with a short description so new contributors understand them.

Below is a minimal label definition you can import into GitHub, written in `yaml` with clear fields that are easy to version-control:

```yaml
- name: "type: bug"
  color: "d73a4a"
  description: "Something is not working as documented"
- name: "type: enhancement"
  color: "a2eeef"
  description: "New feature or improvement"
- name: "type: docs"
  color: "0075ca"
  description: "Documentation only"
- name: "status: needs-triage"
  color: "fbca04"
  description: "Awaiting first maintainer review"
- name: "status: needs-info"
  color: "d4c5f9"
  description: "Waiting for reporter to provide details"
- name: "status: accepted"
  color: "0e8a16"
  description: "Confirmed and ready to work on"
- name: "status: needs-review"
  color: "1d76db"
  description: "Pull request awaiting review"
- name: "priority: high"
  color: "b60205"
  description: "Blocks users or affects security"
- name: "good first issue"
  color: "7057ff"
  description: "Suitable for new contributors"
```

Classify in a fixed order: **type first, then priority, then status**. For a report saying "config fails to parse after upgrading to 2.0", mark `type: bug`, add `priority: high` if most users cannot start the tool, and use `status: needs-info` if the version and full error message are missing. PRs use the same type and status dimensions, plus `status: needs-review` for awaiting review. Automation such as a path-based labeler can handle mechanical `area:` tags, but maintainers should verify `type:` and `priority:` — a single mislabeled `priority: high` can throw the whole queue off.

:::tip[💡 Tip]
Group labels with `type:`, `status:` and `priority:` prefixes, and document an "allowed values" list for each dimension in `CONTRIBUTING.md`. When someone proposes a new label, ask first: "Can an existing label express this?" Usually it can, which keeps the set from growing by reflex.
:::

:::warning[⚠️ Common mistakes]
Two failures recur most often: **label explosion** and **using labels instead of communicating**. The first means inventing a label for every unusual case, until fifty labels exist six months later and nobody remembers their meanings. The second means silently applying `wontfix` or `invalid` without a word of explanation, leaving the reporter confused and discouraged. Labels are an index, not a verdict; any negative label should come with a sentence of context.
:::

:::example[📝 Example 1: Designing a minimal label set for a new project]
**Question**: A one-month-old CLI tool has 3 maintainers and roughly 15 issues and 5 PRs per week. Design a classification set of at most 12 labels and explain what you deliberately left out.

**Steps**:

1. List the essential dimensions: type (bug／enhancement／docs), status (needs-triage／needs-info／accepted／needs-review), priority (high／low), recruitment (good first issue) — 10 labels total.
2. Check mutual exclusivity: each issue gets exactly one `type:`, one `status:` and one `priority:` so labels never contradict each other.
3. Omit `area:`: there is a single package and module boundaries are still shifting, so `area:` would add upkeep without benefit.
4. Omit `priority: medium`: two levels ("must handle soon" and "everything else") are enough; split further once the queue grows.
5. Document the list in `CONTRIBUTING.md` and version it in `.github/labels.yml`.

**Answer**: Ten labels cover all four dimensions described in 3-1 (area omitted at this stage). What matters is not the count but that every label has a clear definition, exclusivity rule and usage guidance. Add `area:` or `priority: medium` later in response to real pain, rather than pre-building every conceivable label up front.
:::

:::example[📝 Example 2: Choosing labels for a specific issue]
**Question**: An issue is titled "Permission error when running `init` on Windows", but its body only says "it errors, please help", with no version and no full error output. Suggest a label combination and justify it.

**Steps**:

1. Type: it describes unexpected behavior, so `type: bug` — not `type: question`, since a permission failure is a defect.
2. Priority: only one report so far and the scope is unknown; hold off on `priority: high` until we know whether it is widespread.
3. Status: reproduction steps, version and error output are missing, so apply `status: needs-info` and remove the initial `status: needs-triage`.
4. Area: add `area: cli` if the project already uses it; otherwise skip it.
5. Do not add `good first issue`: diagnosing platform-specific permissions requires familiarity with OS differences.

**Answer**: `type: bug` + `status: needs-info` (optionally `area: cli`). Remove `status: needs-triage` because the first review is done, and do not pre-assign high priority because one report cannot prove a blocker. Once the reporter supplies details and the bug is reproduced, add `priority: high` if warranted and switch to `status: accepted`.
:::

:::quiz[🧠 Quiz 3-1]
**1. Which set of labels is the best example of a mutually exclusive dimension?**
- [x] Pick one of `type: bug`, `type: enhancement`, `type: docs`
- [ ] Keep `bug`, `defect` and `bug report` side by side to cover wording variations
- [ ] Add a new label for every single report

> Explanation: A dimension needs one canonical name per concept and mutually exclusive values so search and metrics stay trustworthy; synonymous labels scatter the same problem.

**2. An issue has had its first review, is confirmed as a defect, but still lacks reproduction steps. Which status label fits?**
- [x] `status: needs-info`
- [ ] `status: needs-triage`
- [ ] `status: accepted`

> Explanation: `needs-triage` means nobody has looked yet; `accepted` means confirmed and ready to work on; waiting for the reporter to supply details calls for `needs-info`.

**3. Why put prefixes such as `type:` and `status:` in label names?**
- [x] To group and sort labels, and let automation infer meaning from the prefix
- [ ] Because GitHub forbids labels without a colon
- [ ] To allow an unlimited number of labels

> Explanation: Prefixes serve both human readers and machines, making a label system scalable; they do not solve the problem of having too many labels.
:::

## 3-2 Replying, Closing and Organizing Issues

Triage is more than applying labels — **every reply is an act of communication**. A reporter sees whether someone actually read their issue; a prospective contributor sees whether this project is worth investing in. A good first reply needs just four elements: thanks and acknowledgment, a brief assessment, a specific request for the next step, and a reasonable expectation of timing or ownership. None of them has to be long, but missing any one leaves the other person wondering whether anyone is listening.

| Issue state | What it means | What the maintainer does | Close? |
| --- | --- | --- | --- |
| `status: needs-triage` | Not yet reviewed | Read and classify promptly, remove this label | No |
| `status: needs-info` | Waiting on reporter details | List exactly what is missing and set a response window | No |
| `status: accepted` | Confirmed and queued | Assign an owner or milestone, add `good first issue` if suitable | No |
| `status: in-progress` | Someone is working on it | Link the corresponding PR so progress is traceable | No |
| Fixed | Change has been merged | Reference with `Fixes #N`, close and note the release version | Yes |
| `wontfix` | Decided not to address | Explain why and offer alternatives, politely | Yes |
| `stale` | Long inactive | Remind first, then close, keeping a path to reopen | Yes (per policy) |

Here is a template you can save as a saved reply; replace the angle-bracket placeholders and always add one line specific to the case so it does not feel canned:

```md
Thanks for reporting this.

- Classification: <type: bug | enhancement | docs>
- Reproduced on: <version / OS / runtime>
- Next step: <needs-info | accepted | duplicate | wontfix>

Could you please provide <specific missing detail>?
Once we have it, we will re-check and update the label.
```

**Closing an issue is not erasing a problem — it is giving it a reasoned ending.** Leave at least one sentence stating whether it was "fixed in version X", "duplicate of #N", "outside project scope", or "closed due to insufficient information and no follow-up". GitHub's closing keywords (`Fixes #123`, `Closes #123`) automatically close linked issues when a PR merges and connect both threads, which is invaluable when tracing history later. Do not rush to close while discussion is active, an unpatched security problem is involved, or you have promised to follow up.

Beyond replying and closing, **organizing** is part of triage: rewrite vague titles into "behavior + environment + expected result", consolidate reproduction steps scattered across comments into the first post, add milestones or version labels, convert pure questions into GitHub Discussions, and lock resolved flame threads so they do not reignite. These take minutes but save everyone who searches later a great deal of detour.

:::tip[💡 Tip]
Save your three to five most common replies as saved replies, but **add one line of case-specific observation every time**, such as "I just reproduced the same error on 3.2.1". That single personal line makes a template read like a human and shows the reporter you actually tested it.
:::

:::warning[⚠️ Common mistakes]
Three habits damage a community most: applying labels without writing anything, closing without giving a reason, and using "close it now, reopen if needed" to dodge a backlog. Closing an issue without explanation drops the reporter's time and goodwill down a black hole, and the same question will be filed again.
:::

:::example[📝 Example 1: Rewriting "This doesn't work" into a complete reply]
**Question**: A maintainer replied to a report with only "This doesn't work, closing." Rewrite it into a professional reply with all four elements, and map each element to a sentence.

**Steps**:

1. Thanks and acknowledgment: "Thanks for reporting; we have read it."
2. Current assessment: "In the supported Node 20 environment, this flag is not designed for Windows."
3. Specific request or alternative: "If you meant different behavior, please share your version and the full error output; for cross-platform configuration, see the 'Platform notes' doc."
4. Expectation: "Once you provide those, I will re-evaluate and reply within two business days."

**Answer**: Combined: "Thanks for reporting; we have read it. In the supported Node 20 environment, the `--watch` flag is not yet supported on Windows, so this is not a fixable configuration issue; for cross-platform usage see the 'Platform notes' doc. If you are hitting different behavior, please share your version and full error output and I will re-evaluate within two business days." All four elements are present: it states the assessment and keeps the door open.
:::

:::example[📝 Example 2: Writing a closure note]
**Question**: An issue reports "config file not found at startup", but the user had placed the file in the wrong directory, which was clarified and confirmed in the thread. Write the closing message.

**Steps**:

1. Lead with the conclusion: this is not a code defect and will be closed.
2. State the reason: the config file must live in the project root or be set via `--config`.
3. Preserve goodwill and a path forward: thank them for confirming, and invite a PR if the docs are unclear.
4. Avoid blame: do not write "you put it in the wrong place"; write "the default search path is ...".

**Answer**: "Thanks for confirming. This is not a code defect: by default we look for `config.yml` in the project root, or you can specify a path with `--config`; the location you used was outside the search paths. We will close this issue now. If you feel the documentation is unclear, feel free to open a PR improving the Configuration section — thank you." Reason, remedy and an invitation to contribute in one message.
:::

:::quiz[🧠 Quiz 3-2]
**1. Which of the following is NOT part of a good first reply?**
- [x] Asking the reporter to subscribe to a channel before discussing the issue
- [ ] Thanks and acknowledgment
- [ ] Current assessment and a concrete next step

> Explanation: A first reply tells the reporter "someone read this, here is the assessment, here is what happens next, and here is when to expect an update"; unrelated demands only add friction.

**2. What happens when a PR contains `Fixes #123` and is merged?**
- [x] The linked issue #123 is closed automatically and a traceable link is created
- [ ] #123 is automatically labeled `wontfix`
- [ ] All old comments on #123 are deleted

> Explanation: Closing keywords close the linked issue on merge and keep a two-way link, making it easy to trace which version and change resolved the problem.

**3. In which situation should you NOT close an issue right away?**
- [x] Discussion is still active and an unpatched security vulnerability is involved
- [ ] It is confirmed as a configuration mistake and the reporter understands
- [ ] It is an exact duplicate of already-closed #88 with no new information

> Explanation: Closing amid active discussion or an unfixed security issue interrupts collaboration and hides risk; the other two cases have a clear resolution.
:::

## 3-3 Duplicates, Invalid and Malicious Reports

Not every incoming item deserves the same investment. A seasoned maintainer learns to recognize three categories of "high-cost, low-yield" reports and handle them consistently and with a paper trail, keeping discussion focused without dismissing well-meaning reporters.

**Duplicates** are the most common and the easiest to mishandle. Deciding whether something is a duplicate takes more than reading the title: compare the body, reproduction steps and environment, and remember to search **closed** issues too — regressions often hide in history. Once confirmed, pick one "canonical issue" to track, link the others to it and close them, while folding any extra information the new report brought (a new affected version, a different platform) into the canonical one. State "duplicate of #N" in the closing comment instead of merely dropping a `duplicate` label.

**Invalid** reports require care with tone: they may be unsupported environments, configuration mistakes, upstream package problems, or issues that cannot be reproduced and whose reporters stopped responding. Distinguish "this is not a bug" from "this is not something we can fix", and offer a concrete alternative channel (a docs section, the upstream tracker, a community support forum). `invalid` is easy to read as "you cannot even file a proper report", so always pair it with a specific reason.

**Malicious and abusive reports (abuse / spam)** do not enter technical discussion at all: advertising and phishing links, personal attacks, flooding, extortion over fake vulnerabilities ("pay up or we disclose"), and deliberate waves of fake issues to exhaust maintainers. The rule is **do not argue, do not engage, leave a record quickly**: hide or lock content under the `CODE_OF_CONDUCT`, block accounts and report to the platform when needed, and preserve the original content as evidence rather than replying repeatedly in public. If a message looks like a genuine vulnerability even in an abusive tone, route it immediately to the private reporting channel (see `SECURITY.md`) and never ask the reporter to post credentials or attack details in public.

| Category | How to recognize | Action and labels | What the reply should say |
| --- | --- | --- | --- |
| Duplicate | Same root cause, canonical issue exists | Link `#N`, apply `duplicate`, close | Point to the canonical issue and merge new details |
| Invalid | Config／environment／upstream issue, or unreproducible | Apply `invalid` or redirect, then close | Explain specifically why it is not a bug and where to get help |
| Malicious／abuse | Spam, attacks, extortion, flooding | Hide／lock／block per code of conduct; do not argue | Briefly state the basis and preserve evidence |

Searching existing issues with qualifiers saves a lot of effort, for example `is:issue label:type:bug <keyword>` or `is:issue is:closed <error message>`. Putting "search before opening" into the issue template reduces duplicates at the source.

:::tip[💡 Tip]
Create a "three-step duplicate check": search the error message → search the feature name and version → search closed issues. Put it in `CONTRIBUTING.md` and include a link to search results in your first reply; reporters will usually be happy to follow the canonical issue instead.
:::

:::warning[⚠️ Common mistakes]
The most dangerous mistake is treating a **suspected security vulnerability as an ordinary public bug**, or even asking the reporter to paste tokens, logs or attack steps in the open thread — that is a second leak. Next is arguing point by point with spam, which only rewards the flooder with attention. Remember: security goes to a private channel, abuse goes to the platform and code of conduct, and only technical issues stay in public.
:::

:::example[📝 Example 1: Deciding whether two issues are duplicates]
**Question**: Issue A is "Chinese characters garbled when importing CSV on macOS", opened last week and still open; new issue B is "UTF-8 file text turns into question marks on Mac", with a screenshot of the same file. Decide how to handle it.

**Steps**:

1. Compare root causes: both describe an encoding error reading non-ASCII text on macOS, and the screenshot maps to the same parsing logic — one root cause.
2. Check for new information: B adds "UTF-8" and a screenshot, which help diagnosis and should not be wasted.
3. Pick the canonical issue: A is older and still active, so keep A as canonical.
4. Merge and close B: fold B's encoding details and screenshot summary into A, then close B noting "duplicate of #A".

**Answer**: Treat as a duplicate. Label B `duplicate`, comment "Duplicate of #A; merged the UTF-8 details into #A for continued tracking", and close it; add B's information to A. Tracking stays in one place, no new information is lost, and the reporter still has a single thread for repair updates.
:::

:::example[📝 Example 2: Handling an extortion message about a supposed vulnerability]
**Question**: Someone posts in a new issue: "Pay me 500 dollars or I will disclose your authentication bypass", with no technical details. List the maintainer's steps and the public reply.

**Steps**:

1. Do not pay, do not negotiate privately, and do not ask for exploit details in the public thread.
2. Point to the private intake described in `SECURITY.md` and ask them to submit a verifiable disclosure through that channel.
3. Preserve the original issue content and timestamps as evidence and hide or lock the public thread under the code of conduct.
4. If threats or flooding continue, report to the platform and notify relevant authorities as appropriate; simultaneously review the authentication code internally.
5. Keep the public reply short, disclose no details, and do not argue.

**Answer**: Public reply: "We do not accept private deals and will not handle security details in a public issue. If you have a verifiable vulnerability, please submit it through the private channel in `SECURITY.md`; we will handle it under our security policy and respond. This thread has been locked under the code of conduct." The point is to cut off public discussion, route to the private process, preserve evidence, and give genuine researchers a legitimate entry point.
:::

:::quiz[🧠 Quiz 3-3]
**1. After confirming an issue is a duplicate, what is the best action?**
- [x] Choose a canonical issue, merge new details, then close the duplicate noting `#N`
- [ ] Just apply `duplicate` and leave both open
- [ ] Delete the duplicate issue without any record

> Explanation: The goal is to concentrate tracking without losing information; merging new details, closing and pointing to the canonical issue keeps reporters and future readers on one thread.

**2. A public report looks like a real vulnerability but is written as extortion. What should you do?**
- [x] Route to the `SECURITY.md` private channel, preserve evidence, and avoid technical discussion in public
- [ ] Ask the reporter to post full exploit steps in public for verification
- [ ] Immediately acknowledge the vulnerability and announce a fix timeline

> Explanation: Security details belong in a private channel to prevent a second leak; do not argue or make private deals, but still provide a legitimate disclosure path.

**3. For a report where a configuration mistake prevented startup, which reply avoids making the reporter feel humiliated?**
- [x] Explain the default search path and point to the docs and `--config` usage
- [ ] Just apply `invalid` and write "the user was careless"
- [ ] Close without replying

> Explanation: Framing the cause as "expected behavior and configuration" rather than "you did it wrong", plus an actionable alternative, preserves the reporter's dignity and willingness to participate.
:::

## 3-4 Triage Cadence and Backlog Cleanup

Triage fails worst when "nobody touches it on weekdays, then everything explodes at month end". Rather than firefighting a full queue, build triage into a fixed cadence: for example 20 to 30 minutes each workday, or twice a week on Monday and Thursday, devoted to new items and `status: needs-triage`. Projects with multiple maintainers can use a **triage rotation**, with one member on duty each week so nobody assumes "someone else will look". Publish a modest service-level expectation (SLA), such as "first reply within three business days", so reporters know what to expect and maintainers know when they are overdue.

A **backlog** rarely has a single cause; it is usually four problems stacked together: incomplete labels prevent filtering, `needs-info` items go unfollowed, fixes land without closing their issues, and no shared priority consensus leaves everyone afraid to act. Clean up **in batches, traceably and with an exclusion list**: sort by last update and take the oldest batch first; apply a stale policy to long-silent items (mark and remind first, close after more days, always allowing a one-click reopen), but exclude `status: accepted`, `priority: high`, pinned items and anything in an active milestone so valuable work is not accidentally lost.

| Cadence | Task | Concrete output | Owner |
| --- | --- | --- | --- |
| 20–30 min each workday | First pass on new items | Remove `needs-triage`, assign type/status/priority | On-duty maintainer |
| Weekly | Follow up `needs-info` and overdue replies | Fill in details or close per policy | On-duty maintainer |
| Weekly | Review issues about to go stale | Send reminders, update labels | On-duty maintainer + bot |
| Monthly | Review priorities and milestones | Adjust scheduling, tag release targets | All maintainers |
| Quarterly | Analyze frequent themes and backlog age | Turn into docs, FAQ or regression tests | All maintainers |

Command-line tools make routine queries efficient; the following `gh` commands are shared identically across all four language editions so you can paste them straight into a terminal:

```bash
gh issue list --state open --label "status: needs-triage" --limit 50
gh pr list --state open --label "status: needs-review" --limit 50
gh issue list --state open --updated "<-90d" --json number,title,updatedAt
gh issue edit 123 --remove-label "status: needs-triage" --add-label "status: needs-info"
```

When measuring triage health, **do not look only at the "open issue count"**. More reliable signals are median time to first reply, average days spent in `needs-info`, the age distribution of the backlog, and how many closed issues include a reason. Treating "number closed" as a performance target tempts people to wrongly close valid reports to hit the number; conversely, when every state carries a clear next step, the community still feels the project is cared for even if the open count is high. Each quarter, look back as well: recurring themes usually deserve a documentation, example or test fix rather than endless manual triage.

:::tip[💡 Tip]
Make "clean up the 10 oldest `needs-info` items each week" a fixed ritual and publish progress in a milestone or weekly report. Small, predictable batches are less error-prone and less exhausting than one massive sweep.
:::

:::warning[⚠️ Common mistakes]
Avoid both extremes: a **mass close** that shuts down hundreds of issues without checking each one, often killing reports people still need; and a **stale bot with a poorly configured exclusion list** that automatically closes accepted or high-priority work. Before enabling automation, watch a `--dry-run` for a week or two and always keep a simple path to reopen.
:::

:::example[📝 Example 1: Designing a cleanup plan for 240 open issues]
**Question**: A project that has not triaged seriously for two years has 240 open issues: about 80 never labeled, 60 sitting in `needs-info`, and the rest a mix of old and new. Design a four-week cleanup plan that avoids harming valid reports.

**Steps**:

1. Week 1: add `status: needs-triage` to the 80 unlabeled items and quickly assign types from titles and bodies; do not close anything yet.
2. Week 2: work through the 60 `needs-info` items with a polite group reminder and a two-week window to reply; move completed ones to `accepted` and mark only nonresponders `stale`.
3. Week 3: review `stale` items one by one (excluding `priority: high`, milestone work and widely upvoted issues), then close with a uniform note and a reopen path.
4. Week 4: review classification and priority on the remaining ~100 items, turn 3 to 5 frequent pain points into docs or tests, and establish a weekly triage slot.

**Answer**: The four weeks follow "classify → request info → close carefully → fix root causes and set up cadence", with a clear scope each week. The key is **labels before closures** and preserving a reopen option on every close, so the backlog shrinks without sacrificing any still-valid report.
:::

:::example[📝 Example 2: Setting stale rules and an exclusion list]
**Question**: A maintainer wants to enable a stale bot. Write reasonable rules and list the labels that must be excluded, with reasons.

**Steps**:

1. Timing: mark `stale` and leave a reminder after 60 days of inactivity; close only after 14 more days with no activity. Do not use a short window like 7 days.
2. Excluded labels: `status: accepted`, `status: in-progress`, `priority: high`, `good first issue`, and anything inside a milestone.
3. Excluded discussions: issues with recent comments or a linked PR are not considered idle.
4. Safety net: the closing message explains how to reopen, and run in `--dry-run` or mark-only mode for two weeks before actually closing.

**Answer**: Rules: "mark at 60 days, close at +14 days, exclude accepted／in-progress／high-priority／good-first-issue／milestone items, and include reopen guidance when closing." The exclusion list protects work that is "not yet scheduled but definitely planned" from being erased by time; trialling before closing minimizes accidental harm.
:::

:::quiz[🧠 Quiz 3-4]
**1. Which is a more reliable indicator of healthy triage?**
- [x] Median time to first reply and average days spent in `needs-info`
- [ ] The raw total of open issues
- [ ] The absolute number of issues closed in a month

> Explanation: Response speed and stagnation days reflect the reporter's real experience; looking only at totals or closures invites wrongly closing valid issues to move the number.

**2. When enabling a stale bot, which category MUST be excluded?**
- [x] Confirmed or urgent work such as `status: accepted` and `priority: high`
- [ ] Issues just marked `needs-info`
- [ ] Issues with no labels at all

> Explanation: Accepted or high-priority work is simply waiting its turn and should not be auto-closed by time; unlabeled or info-pending items are precisely the ones that should be reminded.

**3. What problem does a "triage rotation" mainly solve?**
- [x] Everyone assuming "someone else will handle it", leaving items unclaimed
- [ ] Replacing all human judgment with bots
- [ ] Automatically assigning every issue back to its reporter

> Explanation: Clear on-duty ownership removes diffusion of responsibility and spreads the triage load, reducing burnout on any single maintainer.
:::

:::try[🧪 Try it]
Pick a real open-source project and, without posting any comments, spend 30 minutes applying `type:`, `status:` and `priority:` labels to 10 unclassified open issues. Note every moment you hesitate (for example, "is this a bug or an enhancement?"), then compare your choices with the project's `CONTRIBUTING.md` or existing labels to see where your judgment diverges from its conventions.
:::

:::challenge[🔥 Challenge]
Draft a "triage policy" for a project you contribute to or maintain: first-reply SLA, label dimensions and allowed values, stale rules and exclusion list, handling flows for duplicates and security reports, and a rotation schedule. Then put it into practice for one week, record which rules proved too loose or too strict, and revise it into a formal document.
:::

:::key[🔑 Key terms]
**Triage**: the routine of assessing urgency and category before assigning resources.**Label dimension**: an axis such as type, status, priority or area, either mutually exclusive or complementary.**Canonical name**: a single standard label name per concept, avoiding synonyms.**needs-info**: a state awaiting details from the reporter.**duplicate**: a repeat report sharing a root cause with a canonical issue.**wontfix**: a closure reason when an issue is decided not to be addressed.**stale**: a state for long-inactive issues closed after a reminder per policy.**SLA**: a published expectation for time to first reply.**Triage rotation**: a system where maintainers take turns on triage duty.**Closing keyword**: e.g. `Fixes #123`, which closes and links an issue on merge.
:::

:::exam[🏆 Chapter 3 exam]
**1. Which description best captures "triage" in open-source maintenance?**
- [x] Assess category and urgency first, then route to a clear next step
- [ ] Close every issue at once to empty the list
- [ ] Handle only modules you wrote and leave the rest to bots

> Explanation: Triage comes from emergency grading; it is about classifying, prioritizing and assigning next steps so limited maintainer effort goes where it matters.

**2. Which label design is NOT suitable as a mutually exclusive dimension?**
- [x] Keeping `bug`, `defect` and `bug report` as three separate names
- [ ] Choosing one of `type: bug` and `type: docs`
- [ ] Choosing one of `priority: high` and `priority: low`

> Explanation: Synonymous names scatter the same problem and distort search and statistics; a mutually exclusive dimension needs one canonical name per concept.

**3. What is the main benefit of prefixes like `type:` and `status:`?**
- [x] Easier grouping and sorting, plus machine-readable meaning for automation
- [ ] Allowing unlimited labels on an issue
- [ ] Replacing replies and closure notes

> Explanation: Prefixes serve both human readers and machines, making labels scalable; they neither replace communication nor encourage label sprawl.

**4. A new report has been read and confirmed as a defect, but lacks version and reproduction steps. Which status label fits?**
- [x] `status: needs-info`
- [ ] `status: needs-triage`
- [ ] `status: accepted`

> Explanation: Reading it removes `needs-triage`; missing details make it `needs-info`; switch to `accepted` only once reproduction is confirmed.

**5. Which group of elements belongs in a good first reply?**
- [x] Thanks and acknowledgment, current assessment, concrete next step, timing or ownership expectation
- [ ] Only a label, no text
- [ ] Ask the reporter to subscribe and join a group before discussing the issue

> Explanation: The four elements tell the reporter someone read it, how it was judged, what happens next and when to expect an update; unrelated demands add friction.

**6. What happens when `Closes #42` appears in a merged PR?**
- [x] Linked issue #42 is closed automatically with a traceable link
- [ ] #42 is labeled `duplicate`
- [ ] All comments on #42 are erased

> Explanation: Closing keywords close the link on merge and create a two-way link, making it easy to trace where a fix came from.

**7. After confirming two issues are duplicates, how should the new information be handled?**
- [x] Merge it into the canonical issue, then close the duplicate noting `#N`
- [ ] Discard it, since duplicates have no value
- [ ] Leave both open with the same labels

> Explanation: New reports often bring version or platform details; fold them into the canonical issue for centralized tracking, then close the duplicate and point to it.

**8. What is the first action for a public extortion message saying "pay up or we disclose a vulnerability"?**
- [x] Route to the `SECURITY.md` private channel, preserve evidence, and avoid discussing details in public
- [ ] Ask for full exploit steps in the public thread
- [ ] Pay immediately to buy time

> Explanation: Security details belong in a private channel to avoid a second leak; do not make private deals or argue, but still offer a legitimate disclosure path.

**9. When enabling a stale bot, which should be on the exclusion list?**
- [x] Confirmed or urgent work such as `status: accepted` and `priority: high`
- [ ] Issues with no labels at all
- [ ] Issues just marked `needs-info` awaiting details

> Explanation: Accepted or high-priority work is simply not scheduled yet and must not be erased by time; unlabeled or info-pending items are the ones to remind.

**10. Which best reflects whether triage is healthy?**
- [x] Median time to first reply and average days spent in `needs-info`
- [ ] The absolute open issue count, the lower the better
- [ ] The number of issues closed in a month, the higher the better

> Explanation: Response speed and stagnation days mirror the reporter's real experience; fixating on counts or closures invites wrongly closing valid issues to hit a target.
:::
