---
title: 'Finding Your First Issue'
order: 2
level: 2
minutes: 20
summary: 'Use beginner-friendly labels and search qualifiers to find a suitable open-source issue, read the context and assess difficulty, claim it politely with a short introduction, and avoid the traps that waste newcomers’ effort.'
---

:::note[📌 Chapter Overview]
For a first-time contributor, the hardest step is often not writing code but deciding "which issue should I start with?" This chapter teaches you to recognise beginner-friendly labels, read the context behind an issue, claim it clearly without being intrusive, and sidestep the pitfalls that most often leave newcomers stuck or wasting effort — preparing you for the Fork and first fix that follow.
:::

## 2-1 Beginner-Friendly Labels and Entry Points

Open-source projects keep to-do items, bug reports and feature requests in **Issues**. Think of Issues as the project's public noticeboard and work list: anyone can raise a problem, and **maintainers** use **labels** to categorise them, including labels specifically meant to welcome first-time contributors.

The friendliest labels are `good first issue` and `help wanted`. The first means maintainers have deliberately narrowed the scope and written enough context, usually touching only one or two files; the second means "we welcome outside help", slightly harder but with a clear direction. Projects also define their own labels such as `beginner-friendly`, `easy` and `documentation`; documentation issues (typos, outdated examples, a missing explanation) often need no code at all and make an excellent start.

| Label | Common meaning | Best for |
| --- | --- | --- |
| `good first issue` | Small scope, clear context, no deep architectural knowledge needed | Complete beginners |
| `help wanted` | Maintainers actively recruit outside help | People with basics who want a slightly harder task |
| `beginner-friendly` / `easy` | Low entry difficulty, limited changes | Beginners |
| `documentation` | Docs, typos, examples and translation | People who prefer not to code |
| `bug` | Confirmed defect with reproduction steps | People comfortable with debugging |
| `enhancement` | New feature or improvement idea | People already familiar with the project |
| `wontfix` / `duplicate` / `stale` | Won't be fixed, duplicate, or inactive | Usually avoid |

Beyond browsing labels inside a single repository, try other entry points: GitHub Explore and search, aggregators like `goodfirstissue.dev`, annual events such as Hacktoberfest, "Good first issue" links in a project's README or CONTRIBUTING, and lists like "Up For Grabs". Whichever path you take, screen the project with three criteria first: **commits or replies within the last three months**, **tests and continuous integration (CI)**, and **beginner issues that are not years old**. Only active projects give you timely feedback.

GitHub's issue search supports qualifiers that narrow the field in one go. Paste the following into the Issues search box to exclude already-claimed issues and sort by recency:

```bash
# Find beginner-friendly issues on GitHub
is:issue is:open label:"good first issue" no:assignee
is:issue is:open label:"good first issue" language:python sort:updated-desc
is:issue is:open label:"help wanted" no:assignee
```

`is:issue is:open` limits results to open issues, `no:assignee` removes issues assigned to someone else, and `language:` and `sort:` filter by stack and freshness. Search results are only a shortlist; the real screening happens in the next section.

:::tip[💡 Tip]
Once you find one or two interesting projects, click **Watch → Custom → Issues** in the top right to subscribe to issue notifications and bookmark your search. Five minutes a day scanning new issues beats aimless browsing whenever inspiration strikes.
:::

:::warning[⚠️ Common mistakes]
Do not dive into coding just because you saw `good first issue`. Some labels were added years ago; the description may be stale and the code structure changed, or someone may have quietly written "I'm working on it" in the comments. Always check recent comments and the assignee status before starting.
:::

:::example[📝 Example 1: Choosing between two issues]
**Question**: Ana finds two issues in the same project. A is labelled `good first issue`, but its last activity was two years ago with no replies; B is labelled `help wanted`, and a maintainer commented last week with reproduction steps and said "beginners welcome to claim". Which should she pick first?

**Steps**:

1. Check activity: A has been silent for two years; B was replied to last week.
2. Check information quality: B has reproduction steps; A only says "the button is broken".
3. Check claim status: neither has an assignee, but B has an explicit welcome from a maintainer.
4. Weigh them: B is clearly better on feedback speed and context.

**Answer**: Pick B. Labels are only entry points; what really matters is recent maintainer involvement, sufficient detail to reproduce, and whether nobody has claimed it. Even with the friendliest label, A could lead to a dead end with no reviews; B is slightly harder but ensures your effort is seen and answered.
:::

:::example[📝 Example 2: Narrowing with search syntax]
**Question**: Hua wants issues in "Python projects, unclaimed, recently updated, beginner-friendly". Turn these conditions into a GitHub search query.

**Steps**:

1. Start with the base scope: `is:issue is:open`.
2. Add the beginner label: `label:"good first issue"`.
3. Exclude claimed issues: `no:assignee`.
4. Limit language and sort: `language:python sort:updated-desc`.

**Answer**: `is:issue is:open label:"good first issue" no:assignee language:python sort:updated-desc`. If there are too many results, add `label:"help wanted"` or narrow by time with `updated:>2026-01-01`; if too few, drop `language:` or look for the `documentation` label.
:::

:::quiz[🧠 Quiz 2-1]
**1. Which label is most commonly reserved for issues suitable for first-time contributors?**
- [x] `good first issue`
- [ ] `wontfix`
- [ ] `duplicate`

> Explanation: `good first issue` is the community's standard entry label for small, well-contextualised tasks; `wontfix` and `duplicate` mean "not planned" and "already reported", neither suitable to claim.

**2. What does `no:assignee` do in a search query?**
- [x] Excludes issues already assigned to someone
- [ ] Shows only issues without labels
- [ ] Shows only closed issues

> Explanation: `assignee` is the person assigned to work on an issue; `no:assignee` filters for unclaimed ones and avoids collisions.

**3. When picking your first project, which condition best helps you get timely feedback?**
- [x] Commits and issue replies within the last three months
- [ ] The largest number of labels
- [ ] More than 100,000 stars

> Explanation: Activity tells you whether maintainers still review and reply; lots of labels or stars do not guarantee active maintenance.
:::

## 2-2 Reading an Issue and Assessing Difficulty

Once you have a candidate, read the whole issue from top to bottom before commenting to claim it. A complete issue usually contains a **title**, **environment information** (OS, versions, browser or language runtime), **reproduction steps**, **expected versus actual results**, **error messages or logs**, a **minimal reproduction or screenshot**, and a thread of **discussion comments**. These tell you two things: whether the problem is what you think it is, and how large a change it needs.

Rather than judging difficulty by feel, score it consistently against a short checklist. Pay special attention to "are there relevant tests?" and "has a maintainer replied recently?" — the first decides whether you can verify your fix, the second whether you can get unstuck. For your first issue, choose a task you can reproduce in an hour or two, touching no more than two or three files, with tests to check against.

| Check | What to look for | Green / red light |
| --- | --- | --- |
| Reproduction steps | Can you follow them and reproduce the problem? | Numbered steps / only "it crashes" |
| Scope | How many files are likely to change? | A single function or doc / cross-module refactor |
| Prior knowledge | Does it require internal design knowledge? | Understandable from README / requires core architecture |
| Test coverage | Are there related tests? | Tests exist / none at all |
| Maintainer involvement | Recent replies and guidance? | Comment within two weeks / long silence |
| Claim status | Is there an assignee or "I'm on it"? | Unclaimed / someone in progress |
| Dependencies & blockers | Does it wait on another feature or PR? | Standalone / blocked by another merge |

If the project has GitHub CLI installed, you can read the issue body, comments and similar labelled issues from the terminal without switching pages:

```bash
# Inspect an issue and its discussion
gh issue view 123 --repo owner/project
gh issue list --repo owner/project --label "good first issue" --limit 20
gh api repos/owner/project/issues/123/comments
```

`gh issue view` shows title, body and status; `gh api .../comments` pulls all comments. When reading the thread, look for three things: **whether someone already claimed it or opened a PR**, **whether a maintainer specified an implementation direction**, and **whether anyone tried and failed, leaving useful clues**. If you see conclusions like "this waits for the v2 refactor" or "known duplicate of #...", the timing or scope is wrong — move on to the next one.

Finally, give yourself a "30-minute reproduction test": try to trigger the issue by following the description. If you reproduce it, you already grasp half the context; if you cannot, check versions first and then ask politely rather than editing code on a whim.

:::tip[💡 Tip]
Record your evaluation in a small table (issue number, difficulty 1–5, tests present, last reply date) and compare three to five candidates at once. Usually one or two clearly stand out, which saves more time than repeatedly hesitating.
:::

:::warning[⚠️ Common mistakes]
Do not treat "simple" in a label as a guarantee. Some issues tagged `good first issue` actually involve build configuration, OS differences or cross-module dependencies, and even after reading you cannot say "which file to change". Set those aside and pick one with clear boundaries so your first battle does not end in frustration.
:::

:::example[📝 Example 1: Evaluating an issue item by item]
**Question**: Ana sees an issue: "On macOS, `parse_date()` raises `ValueError` for an empty string; expected `None`." It includes the OS version, three lines of reproduction code and expected/actual output; a maintainer commented last week "welcome to fix, please add a matching unit test"; nobody is assigned and the project has a full test suite. Is it a good first issue?

**Steps**:

1. Reproduction steps: clear input and output, reproducible. ✅
2. Scope: focused on one function `parse_date()`, clear boundary. ✅
3. Prior knowledge: only the function and its tests, not the whole architecture. ✅
4. Test coverage: a test suite exists and a test is explicitly requested. ✅
5. Maintainer involvement: replied last week with direction. ✅
6. Claim status: unclaimed. ✅

**Answer**: An excellent fit — all six are green: small scope, reproducible, verifiable with tests, and an active maintainer who has welcomed help. Ana can follow "write a failing test → make `parse_date()` return `None` for an empty string → run the full suite", a textbook ideal first issue.
:::

:::example[📝 Example 2: What if the issue is already claimed?]
**Question**: Hua is about to claim a `good first issue`, but the comments reveal someone wrote "I'm working on this" three days ago, with no assignee set and no PR yet. What should he do?

**Steps**:

1. Recognise that a verbal claim counts even without the assignee field being set.
2. Check whether that commenter has a related PR or branch activity in the past two days.
3. If there is no progress, politely ask whether they are still working on it rather than starting a parallel fix.
4. Meanwhile shortlist another issue so you are not left waiting.

**Answer**: Do not start editing. A blank assignee does not mean unclaimed; "I'm working on this" in the comments is a claim. The cleanest move is to pick the next candidate. If you are really interested, politely ask "Are you still working on this? Happy to help if not" and wait for a reply, avoiding duplicate PRs.
:::

:::quiz[🧠 Quiz 2-2]
**1. When assessing difficulty, which factor best ensures you can verify your own fix?**
- [x] Relevant tests exist and run locally
- [ ] The issue carries a `good first issue` label
- [ ] The issue has many stars

> Explanation: Tests objectively confirm that the fix works and does not break other features; labels and stars cannot replace runnable tests.

**2. What should you watch for most carefully in an issue's comments?**
- [x] Whether it is claimed, whether maintainers gave direction, and clues from earlier failed attempts
- [ ] The colour of commenters' avatars
- [ ] How many attachments were uploaded

> Explanation: The comment thread carries claim status, technical consensus and history, helping you avoid collisions and wrong directions.

**3. You cannot reproduce the issue following its description. What is the better next step?**
- [x] Check versions and environment first, then politely ask for more information
- [ ] Guess a fix and open a PR straight away
- [ ] Immediately report the issue as invalid

> Explanation: Version or environment differences often explain failed reproduction; confirming before asking is more professional than blind editing or hasty closure.
:::

## 2-3 Claiming an Issue and Introducing Yourself

After choosing an issue, the key next move is to **claim** it: comment on the issue to tell maintainers "I plan to work on this". This is not just polite — it is a coordination mechanism. It prevents two people from editing the same code, lets maintainers allocate work, and gives you a chance to confirm direction and ask questions before starting.

Before claiming, check three things: no assignee, no linked Pull Request, and no comment saying "I'm working on it". Then write a short but substantive introduction. You do not need to be a senior developer; honestly stating your starting point is reassuring. Make clear **who you are, what you know, how you plan to proceed, and roughly when you expect to finish**. Most projects communicate in English, and simple, clear English is enough — courtesy and structure matter far more than fancy wording.

| Element | What to write | Why it matters |
| --- | --- | --- |
| Introduction | Background, familiar languages and tools | Builds trust by showing your starting point |
| Restatement | One sentence on what you understand needs fixing | Surfaces misunderstandings early |
| Plan | Which files you expect to touch and how you will verify | Gives maintainers a chance to advise first |
| Specific question | Ask directly about anything uncertain | Saves rounds of rework |
| Timing | Roughly when you will open the PR | Helps maintainers plan review |

Below is an English claim template you can adapt by filling in the brackets; contributors in all four languages can use the same clear structure:

```md
Hi! I would like to work on this issue.

I am new to this project, but I am comfortable with Python and Git.
My understanding: <one sentence describing the problem>.
My plan:
1. Reproduce the issue locally
2. Add a test that captures the expected behavior
3. Make a small fix and open a PR

Please let me know if this direction looks good. Thanks!
```

After posting, give maintainers time to reply (volunteers have time zones and day jobs) and do not nag within a few hours. If there is no reply in a day or two, one gentle follow-up is fine; if there is still silence, moving to another issue is perfectly acceptable. Conversely, once you claim something, keep your word: **post progress updates**, and if you get stuck or run out of time, say so or explicitly release the issue ("I'll step back so someone else can take it") instead of leaving it hanging in progress.

:::tip[💡 Tip]
Shorter and more specific claim comments are better. Instead of a long self-promotion, put your effort into two sentences: "what I understand needs fixing" and "how I will verify it". That is exactly what maintainers want to confirm.
:::

:::warning[⚠️ Common mistakes]
Avoid two behaviours above all: silently opening a large PR without waiting for a reply, which catches maintainers off guard; and claiming two or three issues at once then vanishing, which blocks others and burdens yourself. **Claim one at a time, finish it, then take the next.**
:::

:::example[📝 Example 1: Rewriting a vague claim]
**Question**: Mei left only "Hi, I want to fix this" on an issue, and the maintainer has no idea how she intends to proceed. Help her write a complete, reassuring claim comment.

**Steps**:

1. Add background: first-time contributor, familiar with the relevant tech.
2. Restate the problem in one sentence: the defect and expected behaviour.
3. List the plan: reproduce, add a test, make a minimal fix and open a PR.
4. Ask politely for confirmation and give a rough timeline.

**Answer**: "Hi! I'd like to work on this issue. I'm new to the project but comfortable with Python and pytest. My understanding is that `parse_date('')` should return `None` instead of raising `ValueError`. My plan is to reproduce it locally, add a failing test, make a minimal fix, and open a PR by this weekend. Please let me know if this direction looks good — thanks!" This covers starting point, understanding, approach and timing, so the maintainer can decide at a glance.
:::

:::example[📝 Example 2: Reporting that you are stuck after claiming]
**Question**: Hua claimed an issue and promised a PR "this weekend", but two weeks passed without finishing because he could not install the environment. Rather than staying silent, how should he reply?

**Steps**:

1. Post a proactive update instead of waiting to be chased.
2. Describe the concrete blocker (e.g. a dependency fails to compile on Windows) and what he already tried.
3. Offer a clear choice: ask for help, or say he is willing to step back.
4. If stepping back, ask the maintainer to unassign him and thank them.

**Answer**: "Sorry for the delay — I got stuck installing a dependency on Windows and haven't had time to resolve it. I'm happy to step back so someone else can pick this up; if you'd still like me to continue, I can try again next week. Thanks for your patience!" Honest and considerate, this preserves trust far better than disappearing and lets the issue move forward.
:::

:::quiz[🧠 Quiz 2-3]
**1. What is the main purpose of commenting to claim an issue?**
- [x] To avoid duplicate work, signal that someone is taking it, and confirm direction before starting
- [ ] To increase your comment count
- [ ] To make the issue close automatically

> Explanation: Claiming is a coordination signal that prevents collisions, helps allocation, and creates an opportunity to clarify requirements.

**2. What should a good claim comment definitely include?**
- [x] Your understanding of the problem and your implementation plan
- [ ] Your personal phone number
- [ ] A long list of awards

> Explanation: Maintainers need to know you understand the problem and how you will approach it; private details and long résumés do not help.

**3. If you cannot finish shortly after claiming, what is the best response?**
- [x] Post a proactive progress update and release the issue if necessary
- [ ] Say nothing until someone asks
- [ ] Silently close the issue yourself

> Explanation: Honest communication lets maintainers reassign promptly and protects your reputation; silence or unilaterally closing the issue harms collaboration.
:::

## 2-4 Avoiding Common Newcomer Traps

Even after finding the right issue and claiming it politely, newcomers often stumble into preventable traps during implementation and interaction. These usually stem not from weak technical skill but from **unfamiliarity with the pace and boundaries of open-source collaboration**: taking on too much, acting without confirming, discovering a collision too late, or vanishing after submitting. Keep the table below handy and scan it before and after you work.

| Common trap | Typical symptom | Prevention |
| --- | --- | --- |
| Picking an overly large issue | Stuck for weeks, then gives up | Choose a 1–2 point fix you can reproduce in an hour or two |
| Claiming without checking | Collides with someone, wasted work | Check assignee, comments and existing PRs |
| Ignoring CONTRIBUTING | Asked to redo the whole PR | Read the contribution guide and code style first |
| Editing before reproducing | Fixes the wrong place, misses root cause | Trigger the bug first, then treat it |
| Changing too much at once | Hard to review, sent back for splitting | One issue, one small focused PR |
| Disappearing after finishing | Marked `stale`, reputation suffers | Update regularly; say so if you are busy |
| Changing without testing | CI goes red, asked for tests | Run tests locally and add a matching case |
| Emotional replies | Strained relationships, collaboration breaks | Stick to facts; thank reviewers before discussing |

Two more easily overlooked principles. First, **ask for direction early**: if you are stuck for two hours, write a comment summarising what you tried and where you are blocked rather than grinding alone for a week; when useful, open a **Draft PR** to get early feedback. Second, **remember maintainers are volunteers**: slow replies do not necessarily mean you are ignored — time zones, work and family all play a part; one gentle follow-up is enough, without repeated nagging or mass-mentioning everyone.

One hard line must also be remembered: **never disclose a security issue in a public issue**. If you discover an injection vulnerability, authentication bypass or leaked credentials, posting details publicly broadcasts the flaw to everyone. Check the project's `SECURITY.md` or security policy first and use its private reporting channel.

:::tip[💡 Tip]
Adopt a "two-hour rule": if you have not reproduced or located the problem within two hours, stop, write down what you tried and ask. Spending time asking rather than struggling alone is often what gets your first PR out the door.
:::

:::warning[⚠️ Common mistakes]
"Wait until everything is written and perfectly tested, then submit one big PR" is the classic procrastination trap. Open source favours small, quick iterations: one clean, tightly scoped PR is far easier to review and merge than a huge one with ten unrelated changes. Send a draft early, get feedback early, and finish faster.
:::

:::example[📝 Example 1: Claiming three issues at once]
**Question**: On a whim, Ana claimed three `good first issue` items on the same day. Two weeks later she has delivered none, and someone has politely asked her for progress on two of them. Diagnose the problem and suggest a fix.

**Steps**:

1. Diagnose: claiming three exceeds a newcomer's realistic parallel capacity and blocks others from taking them.
2. Act immediately: reply on all three, keep the one she is most confident about, explicitly release the other two.
3. Build a rhythm: finish the remaining one, open a PR, complete review, then consider the next.
4. Prevent: before claiming in future, ask "do I truly have time this week?"

**Answer**: The issue is not ability but too many simultaneous commitments. The fix is "reduce first, then deliver": politely comment on the two to release — "I won't be able to take this on, sorry — please feel free to assign it to someone else" — and focus on finishing the last one. Promising one thing at a time is responsible to both maintainers and yourself.
:::

:::example[📝 Example 2: Discovering an existing PR after doing the work]
**Question**: Hua spent three days fixing a documentation typo, and just as he was about to open a PR he found someone had submitted an almost identical PR last week that is still under review. What should he do?

**Steps**:

1. Compare the other PR: does it already cover his fix, or miss anything?
2. If fully duplicated: do not submit another; instead support or add to the existing PR and politely withdraw his claim.
3. If he fixed extra spots: ask whether the author would like to include them, or wait for the merge and open a PR for what remains.
4. Improve the workflow: search `is:pr` and linked issues before starting future work.

**Answer**: If it is a complete duplicate, do not open an identical PR. Comment on the existing one — "Looks like this covers the same fix — thanks for working on it!" — and add a note to his claim comment. This saves maintainers a second review and shows willingness to build on existing work. The lesson: search `is:pr is:open` both before and after claiming to avoid most collisions.
:::

:::quiz[🧠 Quiz 2-4]
**1. What is the right way to handle a security vulnerability?**
- [x] Follow `SECURITY.md` and report privately, without revealing details in a public issue
- [ ] Immediately open a public issue with full attack steps
- [ ] Post in the community and mention every maintainer

> Explanation: Public disclosure alerts everyone to the flaw and may endanger users; private reporting gives maintainers time to prepare a fix.

**2. What is more effective after two hours with no progress?**
- [x] Summarise what you tried and where you are stuck, then ask politely or open a Draft PR for direction
- [ ] Grind alone for another week without contacting anyone
- [ ] Give up and report the issue as spam

> Explanation: Sharing context early saves guesswork; a Draft PR also lets maintainers steer you before you waste effort.

**3. Why claim only one issue at a time?**
- [x] To ensure you can deliver, avoid holding slots, and keep review and communication simple
- [ ] Because the platform allows only one comment per person
- [ ] Because an issue can have only one label

> Explanation: Completing one task well beats making many promises you cannot keep; it is more responsible to maintainers and to yourself.
:::

:::try[🧪 Try It]
Open GitHub and use the search syntax from 2-1 to find three `good first issue` items. Score each against the 2-2 checklist (reproduction steps, scope, tests, maintainer activity, claim status). Record the results in a small table, pick the best candidate for your first issue, and write down how you plan to reproduce it.
:::

:::challenge[🔥 Challenge]
For your chosen issue, actually write a claim comment following 2-3: a brief introduction, a one-sentence restatement of the problem, a three-step plan, one specific question and an estimated timeline. Post it and see whether the maintainer replies; if there is no response within two days, practise one gentle follow-up sentence and record the whole interaction.
:::

:::key[🔑 Key Terms]
**Issue**: a public task, bug or discussion thread. **Label**: a tag categorising issues, such as `good first issue` or `help wanted`. **Maintainer**: the person who reviews and merges contributions. **Assignee**: the person assigned to work on an issue. **Reproduction steps**: the ordered actions that reliably trigger a problem. **CONTRIBUTING**: the project's contribution guide. **CI (continuous integration)**: automated tests and checks. **Draft PR**: a draft pull request opened early for feedback rather than merging. **Stale**: an issue or PR marked inactive after long silence. **SECURITY.md**: instructions for privately reporting security vulnerabilities.
:::

:::exam[🏆 Exam: Chapter 2]
**1. Which label is most commonly used specifically for beginner-friendly issues?**
- [x] `good first issue`
- [ ] `wontfix`
- [ ] `stale`

> Explanation: `good first issue` signals small scope and clear context for newcomers; the other two mean "won't fix" and "inactive".

**2. Which entry point is least suitable for finding your first open-source issue?**
- [x] A project with no commits and no issue replies for three years
- [ ] A "Good first issue" link in the project README
- [ ] An aggregator like `goodfirstissue.dev`

> Explanation: An inactive project has nobody to review or reply, so your effort may go unnoticed; activity is the first criterion.

**3. In `is:issue is:open label:"good first issue" no:assignee`, what does `no:assignee` mean?**
- [x] Exclude issues already assigned to someone
- [ ] Exclude issues without labels
- [ ] Show only closed issues

> Explanation: `no:assignee` filters for unclaimed issues and reduces the chance of colliding with another contributor.

**4. When assessing difficulty, which item best helps you confirm your fix is correct?**
- [x] Relevant tests that can be run locally
- [ ] A large number of comments
- [ ] A nice-sounding label

> Explanation: Tests give objective verification that the problem is fixed without breaking other features; comment counts or labels are no substitute.

**5. Which signal while reading an issue is a "red light" suggesting you should choose another?**
- [x] A comment saying "this has to wait for the next major refactor"
- [ ] A clear error message attached
- [ ] Numbered reproduction steps

> Explanation: Depending on a future refactor means there is no actionable work now; error messages and reproduction steps are green lights.

**6. If you cannot reproduce an issue from its description, what is the best first step?**
- [x] Check versions and environment, then politely ask for more information
- [ ] Guess and submit a fix
- [ ] Declare the reporter wrong and close the issue

> Explanation: Version or environment mismatches are the usual cause; checking before communicating is more professional than blind editing or blame.

**7. Before claiming an issue, which item do you NOT need to check?**
- [x] The maintainer's star sign and blood type
- [ ] Whether an assignee exists
- [ ] Whether a comment says "I'm working on it"
- [ ] Whether a related PR already exists

> Explanation: You check whether someone is already working on it to avoid collisions; personal details unrelated to the work are neither necessary nor polite.

**8. What is the core content of a good claim comment?**
- [x] Introduction, understanding of the problem, and implementation plan
- [ ] Demanding a merge guarantee
- [ ] A pile of unrelated résumé links

> Explanation: A clear starting point, understanding and plan reassure maintainers and let misunderstandings be corrected early.

**9. Which situation should you avoid most to prevent wasting your and others' time?**
- [x] Claiming three issues at once with no progress and no updates
- [ ] Reproducing the problem before editing
- [ ] Reading CONTRIBUTING before starting

> Explanation: Over-claiming and silence hold slots and block others; reproducing and reading the guide are good habits.

**10. What should you do when you find a vulnerability that could endanger users?**
- [x] Report privately via `SECURITY.md`, without disclosing details in a public issue
- [ ] Publicly post full attack instructions to warn everyone
- [ ] Mention every maintainer on every related issue

> Explanation: Public details amplify the risk; private reporting lets maintainers prepare a fix first.
:::
