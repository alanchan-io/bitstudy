---
title: 'Responding to Code Review'
order: 8
level: 2
minutes: 20
summary: 'See what reviewers actually look for in a pull request, learn to classify feedback and keep a healthy mindset, respond point by point with clean revisions and re-requests for review, and handle disagreements with evidence and courtesy.'
---

:::note[📌 Chapter overview]
Opening a pull request is not the finish line — it is the start of a conversation. Code review is how an open-source project collectively guards quality and passes on design context; it is not a personal scorecard. This chapter first puts you in the reviewer's seat to see what they check, then helps you classify different kinds of feedback and stay grounded, walks you through replying point by point, pushing fixes, and re-requesting review, and finally covers the hardest case: disagreeing with a reviewer while staying polite and evidence-based.
:::

## 8-1 What Reviewers Look For

Many people feel anxious the first time they receive review comments, assuming they must have done something wrong. Flip the perspective instead: reviewers are usually maintainers or experienced contributors volunteering their time. They want to be sure every merged line won't break the project and that future readers can understand it. Review is not an exam; it is a safety net plus a handover.

What reviewers can see is mainly your PR description, the changed-files list, the line-by-line diff, CI results, and the conversation thread. They will not fill in context you left out, so the easier your PR is to read, the more easily discussion focuses on real risks. The table below lists the most common review dimensions:

| Review dimension | What they check | Typical question | Self-check before opening |
| --- | --- | --- | --- |
| Correctness | Logic, edge cases, error handling | "What happens when the input is empty?" | Add tests for boundaries and error cases |
| Scope | Whether you changed only what the PR claims | "Could this formatting change be split out?" | Run `git diff --stat` on the file list |
| Style and conventions | Naming, indentation, lint, CONTRIBUTING | "Please follow the project's naming rules" | Run the project's formatter and linter |
| Tests | New behaviour covered, existing tests pass | "Could you add a regression test?" | Run the full test suite locally and check CI |
| Security and compatibility | Secrets, input validation, API back-compatibility | "Could this expose a configuration value?" | Scan the diff for keys and breaking changes |
| Readability | Variable names, comments, dead code | "Could this be broken into smaller pieces?" | Read the code as if seeing it for the first time |

Scope is the dimension beginners most often overlook. Someone fixes a typo, upgrades a dependency, and refactors two functions in the same PR; the reviewer then has to dig through unrelated changes to find the actual fix. In practice, a PR that solves one thing gets reviewed several times faster.

Reviewers also have a time budget. A 30-line diff tends to earn specific, thoughtful suggestions, while a 3,000-line diff often gets "I'll come back to this later." Splitting a large change into a series of small PRs is the fastest way to keep review moving.

While review is underway, you can re-inspect your own diff locally to make sure no stray files slipped in and to compare against the latest upstream state (assuming the remote is named `upstream`):

```bash
git fetch upstream
git diff upstream/main...HEAD --stat
git diff upstream/main...HEAD
git status --short
```

The three dots `...` mean "from the common ancestor with upstream to your branch," which is exactly what the PR displays; the two-dot form `..` means something different, so don't mix them up. If you spot a file that shouldn't be there, remove it locally and add a commit rather than rushing to reply to comments.

Finally, get familiar with the three review outcomes on GitHub: `Comment` (leave feedback without blocking merge), `Approve` (agree to merge), and `Request changes` (ask for fixes before re-review). Inline comments target a specific line, while general comments address the whole PR; both deserve a reply so no thread is left hanging.

| Review outcome | Meaning | Blocks merge? | What you should do |
| --- | --- | --- | --- |
| Comment | Raises a question or suggestion | No | Reply to each point and revise if needed |
| Approve | Endorses the current version | No | Confirm CI is green, then wait or ask a maintainer to merge |
| Request changes | Wants fixes before merging | Yes | Address each point and re-request review |

:::tip[💡 Tip]
Before opening a PR, review it yourself once: read the diff top to bottom and ask, "If I were the maintainer, which line would make me pause?" The spots where you hesitate are usually the ones a reviewer will question.
:::

:::warning[⚠️ Common mistakes]
Don't read "Request changes" as a rejection. It is simply a workflow state meaning "let's confirm once this is fixed" — not a refusal of your contribution. Also avoid force-pushing over history the reviewer has already examined, because inline comments lose their reference point.
:::

:::example[📝 Example 1: Spotting out-of-scope changes]
**Question**: Ana opened a PR to fix a crash on empty strings, but the diff also includes 200 lines of formatting changes and a dependency upgrade. The reviewer asked, "Could you keep only the fix?" What is the reviewer most likely concerned about, and what should Ana do?

**Steps**:

1. Identify the unrelated changes: the 200 formatting lines and the dependency upgrade have nothing to do with empty strings.
2. Explain the risk: unrelated edits dilute focus and can introduce new problems, making it hard to judge whether merging is safe.
3. Split them: keep only the core fix and its test in this PR; move the rest to separate PRs or drop them per CONTRIBUTING.

**Answer**: The reviewer cares about scope and reviewability. Ana should narrow this PR back to the empty-string fix, move the formatting and upgrade into their own PRs, and reply that she has split them so the reviewer can take another look.
:::

:::example[📝 Example 2: Reading review outcomes]
**Question**: Mei received one "Approve" and one "Comment", no "Request changes", and all CI checks are green. Can her PR be merged now? What else should she do?

**Steps**:

1. Approve means a reviewer endorses the current version.
2. Comment is a suggestion or question; it doesn't block merging, but the thread should still be closed out.
3. All-green CI means automated checks passed.

**Answer**: Yes, it can be merged (usually a maintainer with merge permission still presses the merge button). Mei should still reply to the Comment: make the change if appropriate, or explain why not, so no question is left unanswered. If the Comment points out a genuine bug, she should fix it proactively even though it wasn't marked "Request changes."
:::

:::quiz[🧠 Quiz 8-1]
**1. Which of the following is usually NOT a core concern of a reviewer?**
- [x] The contributor's city of residence
- [ ] Whether the logic is correct and handles edge cases
- [ ] Whether the changes match the PR description

> Explanation: Review focuses on the quality, scope, tests, and security of the code and docs — never on a contributor's personal background.

**2. What does `git diff upstream/main...HEAD` show?**
- [x] The changes from the common ancestor with upstream up to the current branch
- [ ] The contents of the latest single commit on upstream main
- [ ] Uncommitted staged files in the working tree

> Explanation: Three dots compare from the common ancestor, matching the change set a PR displays; use `git status` or `git diff` for uncommitted work.

**3. What is the right interpretation of "Request changes"?**
- [x] Revise according to the feedback, then ask the reviewer to confirm again
- [ ] The project has permanently rejected the contribution
- [ ] You can ignore it and merge directly

> Explanation: It is a workflow state, not a rejection; address each point and re-request review to move forward.
:::

## 8-2 Types of Feedback and the Right Mindset

The same sentence "maybe change this" can mean very different things: it might flag a blocking bug or simply express a style preference. Learning to classify comments first keeps you from treating every note as an emergency — and from missing the one that truly matters.

| Feedback type | How to recognise it | Priority | Typical reply |
| --- | --- | --- | --- |
| Blocking issue | Affects correctness, security, or fails tests | Highest, fix first | "Fixed and added a test, see commit `a1b2c3d`" |
| Concrete suggestion | Naming, refactoring, performance, readability | Medium, usually adopt | "Updated as suggested" or explain why not |
| Question | "Why written this way?" "Will this...?" | Answer before deciding | Add context and revise if needed |
| Scope reminder | "This line is outside this PR" | Medium, often split | "Moved to a separate PR" |
| Praise | "This section is very clear" | No change needed | A brief thank-you |

GitHub's "Suggest changes" feature deserves special attention: a reviewer can attach a ready-to-apply snippet directly on the diff. You can click "Commit suggestion" to apply it, or verify locally and adjust by hand; either way it remains a suggestion that needs your judgement, not an automatic edit.

The most useful mindset is one sentence: **the review is about the code, not about you.** When maintainers point out problems without targeting the person, they are shielding the project from future maintenance cost. Even terse wording is often just the norm of asynchronous communication, not impatience. Text has no facial expression — a single "?" may simply be asking for confirmation, not assigning blame.

Then accept a fact: you do not have to apply every comment. Open source allows differing opinions to coexist; your job is to understand the concern behind each note and respond with reasons. For beginners, treating each review round as a free pair-programming session beats agonising over "am I that bad?" — you are learning the project's conventions and trade-offs.

| Mindset trap | Reframe it | What to do instead |
| --- | --- | --- |
| "Being corrected means I'm not good enough" | Catching a bug before merge saves future cost | Note the convention and apply it to the next PR |
| "The reviewer is picking on me" | Most people volunteer; limited time makes them brief | Assume good faith and ask when unclear |
| "I must apply every single note" | Suggestions vary in weight and may not fit your case | Prioritise, and explain when declining |
| "No reply means I'm being ignored" | Maintainers juggle many projects and jobs | Follow up politely once after a few days |

When emotions flare, pause before replying. Asynchronous threads are easy to misread; waiting half an hour and rereading usually turns "they seem harsh" into "they want me to add a test." If you truly can't read the tone, ask plainly and calmly: "Just to check — is this a suggestion or something that must be fixed?" That is safer than guessing in silence.

:::tip[💡 Tip]
On receiving feedback, do three things first: read every comment on the whole PR, sort them into "must fix / suggestion / question", and only then start editing. Looking at one comment at a time leads to repeated rework.
:::

:::warning[⚠️ Common mistakes]
Don't reply in the heat of the moment with "then you write it" or a long defence, and don't escalate a technical disagreement into personal criticism. Such comments stay in a public record and affect not only this PR but your future trust in the community.
:::

:::example[📝 Example 1: Classifying and prioritising feedback]
**Question**: Hua's PR receives four comments: (A) "An empty array will throw an error", (B) "Renaming the variable to `user_count` is clearer", (C) "Why not use the built-in function?", (D) "This comment is well written". Classify each and set an order to handle them.

**Steps**:

1. A affects correctness → blocking, highest priority.
2. B is a naming suggestion → concrete suggestion, handle next.
3. C is a question → answer the design rationale, then adjust if warranted.
4. D is praise → say thanks, no code change.

**Answer**: Order A → C → B → D (or A → B → C, as long as the blocking issue comes first). A must be fixed with a test; C deserves a concrete answer and a switch to the built-in if it's genuinely better; adopt B; briefly thank them for D.
:::

:::example[📝 Example 2: Defusing a terse comment]
**Question**: Mei receives a two-word comment, "Refactor?", and feels offended. How might she interpret and reply?

**Steps**:

1. Assume good faith: "Refactor?" is likely asking "could this be broken up more clearly?", not an accusation.
2. Ask for specifics: rather than guessing, find out what the concern is.
3. Give reciprocal context: explain the current choice and welcome concrete suggestions.

**Answer**: She could reply: "Thanks for the nudge! To check, do you feel this function is too long, or that its responsibilities are mixed? I'm happy to split it if you have a preferred breakdown; for now I kept it consistent with the neighbouring modules." This clarifies intent and brings the conversation back to the technical level.
:::

:::quiz[🧠 Quiz 8-2]
**1. Which type of feedback usually has the highest priority?**
- [x] A blocking issue that causes wrong behaviour or failing tests
- [ ] A preference for variable naming
- [ ] Praise for a clearly written comment

> Explanation: Correctness, security, and tests are blocking and must be fixed first; style suggestions and praise can wait.

**2. What is the right way to handle a one-click "Suggest changes" snippet?**
- [x] Judge whether it fits, then apply it or explain why you declined
- [ ] Refuse all of them to avoid being steered
- [ ] Assume it merges automatically and do nothing

> Explanation: A suggested change is a convenient proposal that still requires the contributor's judgement and ownership.

**3. What is the best reaction to a tersely worded comment?**
- [x] Assume good faith and calmly ask about the specific concern if unsure
- [ ] Immediately fire back a long defence
- [ ] Close the PR and stop replying

> Explanation: Text lacks tone; clarifying before responding advances the discussion far better than an emotional reaction.
:::

## 8-3 Responding Point by Point and Revising

Once you have categorised the comments, it is time to act: reply to each one and fix each one. A good reply needn't be long, but it should let the reviewer see at a glance "I understood, here is what I did, and here is where to see it."

Follow a steady rhythm: **confirm → revise → add tests → push commits → reply and resolve → re-request review**. Replying point by point matters because the review thread becomes a record for future readers: when someone wonders six months later why a change was made, this conversation is the answer.

| Step | Concrete action | Watch out for |
| --- | --- | --- |
| 1. Confirm | Acknowledge with "Got it, I'll adjust" | Don't just drop an emoji without saying what you'll change |
| 2. Revise | Update the code per the comment | Check for adjacent issues while you're there |
| 3. Test | Add a test to prevent recurrence | Always add a regression test for blocking issues |
| 4. Commit | Small, clear commits | Avoid force-push over reviewed history |
| 5. Close out | Resolve conversation | Leave a short conclusion on every thread |
| 6. Re-review | Re-request review | Say which places changed |

The golden structure of a reply is "confirmation + action + location". For example: "Right — I added an empty-string check at the start of `parse_input()` and a regression test in `tests/test_parser.py`, see commit `a1b2c3d`." Compared with a bare "fixed", this lets the reviewer verify without rereading the whole diff and usually earns an Approve faster.

A few habits are worth building: when a reviewer leaves a Suggest changes snippet, you can apply it with "Commit suggestion"; when one fix touches several files, use separate small commits instead of lumping everything together; after pushing, reply in the original thread and click "Resolve conversation" to keep the thread tidy. If a comment is genuinely ambiguous, ask "Did you mean A or B?" rather than guessing and editing blindly.

Another common dilemma is whether to rebase or squash. **Avoid force-pushing during review**, because a reviewer may have anchored a comment to a specific commit, and rewriting history breaks that correspondence; leave commit tidying until after approval, following the project's convention. If you must rewrite (for example, to sync upstream), tell the reviewer first and include the new commit hash in your reply.

```git
git switch fix/empty-input
git add src/parser.py tests/test_parser.py
git commit -m "Handle empty input and add regression test"
git push origin fix/empty-input
```

After pushing, go back to the PR, reply to each thread, click "Resolve conversation", and then click "Re-request review" beside the reviewer's name. Finally check that CI is all green; if a new failure appeared, fix it before asking for another look rather than tossing back a failing PR.

:::tip[💡 Tip]
Pair every revision with a reply that includes the commit hash or file path; the reviewer can verify by opening the link, and the number of back-and-forth rounds drops noticeably.
:::

:::warning[⚠️ Common mistakes]
Don't just answer "Done" and hit resolve, and don't rush to merge while a comment is still unanswered. Above all, avoid repeated force-pushes during review — inline comments stop matching the code and the whole process slows down.
:::

:::example[📝 Example 1: Writing a clear reply]
**Question**: A reviewer writes, "This will crash on an empty string — could you add a check?" Write Ana a reply using "confirmation + action + location".

**Steps**:

1. Confirm: acknowledge and agree with the issue.
2. Action: state what check you added, where, and what test you wrote.
3. Location: include the commit, or the file and line in the PR.

**Answer**: "You're right, an empty string does trigger an `IndexError`. I added a null check at the start of `parse_input()` in `src/parser.py` to return an empty result, and added the `test_empty_input` regression test in `tests/test_parser.py` — see commit `a1b2c3d`. Could you take another look? Thanks!"
:::

:::example[📝 Example 2: Should you force-push?]
**Question**: After receiving three inline comments, Mei wants to squash two commits into one and run `git push --force`. What is the risk, and what is the better approach?

**Steps**:

1. Risk: inline comments are tied to the original commits/diff; rewriting history makes them misalign, forcing the reviewer to reread everything.
2. Another risk: if others collaborated on the branch, force-push can overwrite their work.
3. Better approach: answer each comment with a new small commit so the diff evolves; tidy history after approval per project convention.

**Answer**: Avoid force-pushing during review; append small commits instead and reference the new commit in each reply. If rebasing is unavoidable (for instance, to sync upstream), notify the reviewer first and then re-request review.
:::

:::quiz[🧠 Quiz 8-3]
**1. Which three elements make a reply easiest for a reviewer to verify?**
- [x] Confirmation, what was changed, and where to see it (commit / file)
- [ ] Just "fixed"
- [ ] Just an emoji

> Explanation: Confirmation + action + location lets the reviewer locate the change without rereading the diff, speeding up re-review.

**2. Why is `git push --force` discouraged during review?**
- [x] It rewrites reviewed history and breaks the alignment of inline comments
- [ ] Git forbids it on certain branches
- [ ] It automatically closes the pull request

> Explanation: Force-pushing misaligns comments with the diff and can affect collaborators; append commits instead.

**3. After revising and pushing, what is the right sequence?**
- [x] Reply to each thread and resolve it, re-request review, and confirm CI is green
- [ ] Merge directly without replying
- [ ] Delete the branch and wait for the reviewer to notice

> Explanation: Closing threads, re-requesting review, and confirming automated checks pass complete a full round.
:::

## 8-4 Communication Etiquette When Disagreeing

Not every comment is easy to accept. Sometimes a reviewer asks for something that conflicts with your design, exceeds the issue's scope, or breaks an established project convention. What matters then is not "who wins" but keeping the discussion on technical grounds and evidence, and leaving a record that helps people who come later.

| Disagreement scenario | First thing to do | Evidence to use | How to close it |
| --- | --- | --- | --- |
| You think the request is mistaken | Restate their concern and check for misunderstanding | Tests, reproduction steps, spec | Explain with a minimal example or ask for guidance |
| It conflicts with an existing convention | Find the project's own basis | CONTRIBUTING, existing code, past PRs | Cite the source and propose a consistent approach |
| It is outside this PR's scope | Check whether a separate issue is needed | Issue number, PR description | Suggest splitting into a follow-up PR |
| It is a design trade-off | List the pros and cons of each option | Benchmarks, maintenance cost, compatibility | Offer an alternative and let the maintainer decide |

A polite and effective sequence is: **acknowledge the concern → give evidence → offer an alternative → respect the decision**. Acknowledging shows you didn't dismiss the comment out of hand, as in "I understand you're worried about…". Next, replace feelings with verifiable material — a test result, a documented rule, or an existing implementation. Then propose an alternative that addresses both sides' concerns. Finally, unless a principle is at stake, defer to the maintainer's call, since they are accountable for the project's long-term consistency.

A few lines are worth holding on tone: criticise the code, not the person — never write "you clearly don't understand" or "this is obvious"; avoid ALL CAPS, strings of exclamation marks, and sarcasm; don't impute motives; reply within one thread instead of opening new fronts elsewhere. Public PR records last a long time, and you may well collaborate with the same reviewer again — today's tone becomes tomorrow's trust.

If no consensus emerges, escalate according to the project's norms: politely invite another maintainer or the owner of the relevant module into the PR, or open a focused discussion in the project forum or an Issue about the technical trade-off. Do not move the argument into private messages to apply pressure, and don't accuse across multiple channels at once. If a comment turns into a personal attack or violates the code of conduct, do not trade insults — report it to the maintainer team per `CODE_OF_CONDUCT.md`.

```md
Thanks for raising this. I went with the current approach because <constraint or evidence>.
For example, <test / benchmark / doc> shows <concrete result>.
Would <alternative> address your concern while keeping <shared goal>?
If you still prefer <original suggestion>, I am happy to change it —
let me know which direction best fits the project's conventions.
```

Finally, remember: **saying "you're right, I'll change it" is professionalism, and saying "I recommend this approach because…" is professionalism too.** Both rest on respect and evidence. If you genuinely cannot accept a request, you may politely explain and close the PR, keeping the full discussion record so later readers understand the context.

| Escalation path | When to use it | Suggested action |
| --- | --- | --- |
| Add evidence | Views differ but there is common ground | Post test results, doc links, and reproduction steps |
| Invite a third party | Two people are deadlocked | @ another maintainer in the PR with a brief summary of the trade-off |
| Move to Issue / forum | The choice affects architecture or long-term direction | Open a separate discussion and note in the PR that it awaits the outcome |
| Report per code of conduct | Personal attacks or harassment appear | Don't argue back; report privately to the maintainer team |

:::tip[💡 Tip]
When disagreeing, restate the other person's concern before stating your own, e.g. "I understand you're concerned about performance; my consideration is…". This single step often turns opposition into joint problem-solving.
:::

:::warning[⚠️ Common mistakes]
Even when you are technically right, a dismissive or condescending tone derails the discussion and harms long-term collaboration. Conversely, if you encounter speech that violates the code of conduct, you need not absorb it alone — report it through the proper channel.
:::

:::example[📝 Example 1: Turning a rebuttal into evidence-based communication]
**Question**: A reviewer asks Ana to split one function into three, but Ana thinks splitting will pass the same data back and forth between the three. Help her write a reply without any hostility.

**Steps**:

1. Acknowledge the concern: agree that "the function is long" is a fair observation.
2. Give evidence: point out the shared state and data flow, with a concrete line or test.
3. Offer an alternative: suggest extracting a single-responsibility validation block first instead of splitting into three at once.
4. Respect the decision: say she'll comply if they still prefer the original plan.

**Answer**: "Agreed, this function is on the long side — thanks for pointing it out. My concern is that three functions would pass the same state back and forth, which could raise the chance of bugs (see the shared cache at `src/parser.py:42`). Could we first extract the `#validate` block as its own step, shortening the main flow without breaking the data flow? If you still prefer a full split, I'm happy to do that too — just let me know which breakdown you favour."
:::

:::example[📝 Example 2: Deciding whether to escalate]
**Question**: Mei and a reviewer have gone three rounds on "whether to introduce a new dependency" without agreement, and the choice will affect every future contributor. What should she do?

**Steps**:

1. Confirm it is a technical trade-off: dependency management affects long-term maintenance and merits a wider discussion.
2. Summarise both sides: list pros, cons, alternatives, and costs with data or docs.
3. Choose the venue: politely invite another maintainer in the PR, or open an Issue / RFC per project convention.
4. Keep the tone neutral: don't accuse the reviewer of being stubborn.

**Answer**: She might reply: "This trade-off will affect long-term maintenance, so I'd like to invite @maintainer-2 for a second opinion. I've summarised the maintenance costs and alternatives for both options earlier in this thread; if the community prefers not to add a dependency, I'm glad to use the existing implementation instead." Keep the focus on the project's interests, not on winning.
:::

:::quiz[🧠 Quiz 8-4]
**1. When you disagree with a reviewer, what should you do first?**
- [x] Restate and confirm their concern to avoid misunderstanding
- [ ] Reject it immediately and insist on your own version
- [ ] Stop replying and wait for them to back down

> Explanation: Confirming the concern puts the discussion on a shared technical problem rather than opposing positions.

**2. Which statement is both evidence-based and courteous?**
- [x] "I understand you're worried about performance; the benchmark shows this version is about 20% faster — does that work for you?"
- [ ] "You don't understand this module, stop changing it"
- [ ] "Whatever, I give up"

> Explanation: Acknowledging the concern + offering verifiable evidence + inviting discussion is what moves consensus forward.

**3. If a PR thread contains a personal attack or a code-of-conduct violation, what is the right action?**
- [x] Don't trade insults; report it to the maintainer team per `CODE_OF_CONDUCT.md`
- [ ] Hit back harder in the public thread
- [ ] Threaten the other person privately

> Explanation: Technical disagreements can be debated, but harassment and attacks belong with the formal reporting channel, not an escalating public fight.
:::

:::try[🧪 Try it]
Find a pull request you recently opened or read. Copy its comments into a table row by row, labelling each "blocking / suggestion / question / praise" and whether it has been answered. Then pick one unresolved thread and draft a reply using "confirmation + action + location" (don't send it yet), comparing it with a bare "fixed".
:::

:::challenge[🔥 Challenge]
Simulate a disagreement: ask a friend to play the maintainer who insists you split an 80-line function into three smaller ones, while you believe splitting would break the data flow. Using the four steps "acknowledge concern → give evidence → offer alternative → respect the decision", write two replies in each direction and ask them to grade you: did you criticise the code not the person, cite evidence, and leave a clear trail for future readers?
:::

:::key[🔑 Key terms]
**Code review**: a collaborative process where others inspect changes before merge, combining quality gates with knowledge transfer. **Review outcomes**: `Comment` (feedback), `Approve` (agreement), `Request changes` (fixes required). **Suggest changes**: a ready-to-apply snippet attached by a reviewer on the diff. **Resolve conversation**: marking a handled thread as resolved. **Regression test**: a test added for a fixed bug so it cannot recur. **Re-request review**: inviting a reviewer to check again after revising. **Code of Conduct**: the document defining the baseline for community interaction.
:::

:::exam[🏆 Final exam: Chapter 8]
**1. What best describes code review?**
- [x] A pre-merge quality gate and knowledge transfer, not a judgement of the person
- [ ] An exam maintainers use to pick contributors
- [ ] A check that replaces humans with automated tools

> Explanation: Review is a collaborative safety net and handover so merged changes are correct, readable, and consistent with the project.

**2. Which is most likely a "scope" problem?**
- [x] A bug-fix PR that also upgrades an unrelated dependency
- [ ] A bug fix with its matching regression test
- [ ] A rename made to follow CONTRIBUTING

> Explanation: Unrelated edits dilute focus and add risk; one PR should solve one thing.

**3. What is the main use of `git diff upstream/main...HEAD --stat`?**
- [x] Quickly seeing which files and line counts a PR changed relative to the upstream common ancestor
- [ ] Deleting an already-merged branch
- [ ] Pushing commits straight to upstream

> Explanation: `--stat` shows only a file/line summary, ideal for self-checking scope before opening a PR; three dots use the common ancestor.

**4. What does "Request changes" mean?**
- [x] You should revise per the feedback and ask the reviewer to confirm again
- [ ] The project has permanently closed contributions
- [ ] The reviewer has given up on reviewing

> Explanation: It is a workflow state requesting fixes before re-review, not a rejection; address each point and re-request review.

**5. Which comment is a blocking issue?**
- [x] "An empty array input will throw an error and the test is red"
- [ ] "Renaming this variable to `count` would be clearer"
- [ ] "The comment is very thorough, thanks"

> Explanation: Anything affecting correctness or tests must be fixed first; naming advice and praise are lower priority.

**6. When a reviewer leaves "Suggest changes", what should you do?**
- [x] Judge whether it fits, then apply it or explain why you declined
- [ ] Treat it as a binding order with no room for discussion
- [ ] Ignore it because it won't affect merging

> Explanation: Suggested changes are a convenient proposal that still requires careful judgement and ownership by the contributor.

**7. Which reply is clearest and easiest to verify?**
- [x] "Added a null check in `parse_input()` and `test_empty_input`, see commit `a1b2c3d`"
- [ ] "Fixed"
- [ ] "OK"

> Explanation: "Confirmation + action + location" lets the reviewer locate the change directly and cuts down on round trips.

**8. After receiving several inline comments during review, what is the better way to push fixes?**
- [x] Append small, clear commits and avoid force-push over reviewed history
- [ ] Run `git push --force` right away for a clean history
- [ ] Fold everything into the first commit and overwrite

> Explanation: Rewriting history breaks the alignment of inline comments; append commits to respond during review.

**9. When disagreeing with a reviewer, what is most appropriate?**
- [x] Confirm the concern first, then back your view with tests or docs and offer an alternative
- [ ] Reject it outright with "you clearly don't understand"
- [ ] Stop replying and let the PR go stale

> Explanation: Discussion grounded in evidence and respect turns disagreement into a decision that benefits the project.

**10. If a PR discussion contains a code-of-conduct violation, what should you do?**
- [x] Don't argue back; report it to the maintainer team per `CODE_OF_CONDUCT.md`
- [ ] Double down in the public thread
- [ ] Privately threaten the other person into retracting

> Explanation: Technical disagreements can be debated openly, but harassment and personal attacks belong with the formal reporting channel.
:::
