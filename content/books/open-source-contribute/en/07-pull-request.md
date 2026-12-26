---
title: 'Writing a Clear Pull Request'
order: 7
level: 2
minutes: 20
summary: 'Organise your changes into clean commits, write a PR title and description reviewers can grasp at a glance, link the right issue, keep the scope tight, and use a pre-submission checklist to cut down on review rounds.'
---

:::note[📌 Chapter Overview]
Correct code does not automatically mean others can understand what you changed. A Pull Request (PR) is your first "handover and explanation" to maintainers: this chapter teaches you to turn scattered edits into meaningful commits, explain motivation and approach in a clear title and description, link the original issue properly, keep the change focused on one purpose, and use a checklist to sweep away common oversights before submitting.
:::

## 7-1 Clean Commits

After you press "Create pull request", reviewers see two things first: the _commit list_ and the _diff_. If the list is full of `fix`, `fix again`, `wip` and `asdf`, even readable code will not inspire confidence that the change was carefully prepared. By contrast, when each commit has a clear purpose, reviewers can follow your reasoning step by step and `git revert` an individual commit if something goes wrong.

The core principle of a **clean commit** is "one commit, one concern": a commit completes one logically whole change, such as "fix crash on empty input" or "add the matching regression test", rather than mixing a bug fix, reformatting and a new feature. The commit message should answer "why", not just "what" — the code already shows what changed; the message adds motivation, context and trade-offs.

The community most often uses **Conventional Commits**: the subject starts with a type prefix such as `feat:` (feature), `fix:` (bug fix), `docs:` (documentation), `test:` (tests), `refactor:` (behaviour-preserving restructuring) or `chore:` (build and housekeeping), with an optional scope like `fix(parser): ...`. Keep the subject around 50 characters, in the imperative mood with no trailing period; put motivation in the body after a blank line.

| Messy commit message | Rewritten | What improved |
| --- | --- | --- |
| `fix` | `fix(parser): handle empty input without crashing` | Names the module and resulting behaviour |
| `wip` / `update` | `test(parser): add regression case for empty input` | States type and concrete purpose |
| `fix typo and refactor and add test` | Split into three single-purpose commits | One concern each, easy to trace and revert |
| `Fixed the bug Bob reported` | `fix(auth): reject expired tokens before lookup` | Imperative describing behaviour, not internal names |

| Prefix | Use when | Example |
| --- | --- | --- |
| `feat` | Adding a user-visible feature | `feat(cli): support --verbose flag` |
| `fix` | Fixing a defect | `fix(parser): handle empty input` |
| `docs` | Documentation and comments only | `docs: clarify local setup steps` |
| `test` | Adding or correcting tests | `test(parser): cover empty input` |
| `refactor` | Restructuring without changing behaviour | `refactor: extract token helper` |
| `chore` | Dependencies, build config and housekeeping | `chore: bump lint config` |

During local development it is natural to make a few exploratory commits; tidy them before opening the PR. Three common tools: `git add -p` to stage selected hunks and split mixed edits; `git rebase -i HEAD~N` to squash a series of commits into one; `git commit --amend` to revise the last message or add a forgotten file.

```bash
# Inspect recent commits before cleaning up
git log --oneline -n 10
git show --stat HEAD

# Stage only selected hunks into one focused commit
git add -p

# Squash the last 3 local commits into one
git rebase -i HEAD~3
# In the editor: keep pick on the first, change the rest to squash

# Rewrite the last commit message
git commit --amend -m "fix(parser): handle empty input without crashing"
```

:::tip[💡 Tip]
Use the sentence "If applied, this commit will ____" to test a subject line: fill in your title; if it reads naturally, it is probably a good imperative subject. "If applied, this commit will fix(parser): handle empty input" is awkward, while "handle empty input without crashing" is clear.
:::

:::warning[⚠️ Common mistakes]
**Never rewrite commit history that has been pushed and may have been pulled by others.** Once someone has based work on your branch, `rebase -i` or `commit --amend` diverges their local history from the remote, creating painful conflicts. History cleanup is only for unpushed or confirmed private branches; if already pushed and cleanup is needed, talk to maintainers first, then consider `git push --force-with-lease`.
:::

:::example[📝 Example 1: Squashing three messy commits into one]
**Question**: Ana made three commits — `wip`, `fix`, `fix again` — to fix "empty input crashes the parser", none pushed yet. Write the cleanup steps and a suitable final commit message.

**Steps**:

1. Run `git log --oneline -n 5` to confirm those are the last three and are unpushed.
2. Run `git rebase -i HEAD~3`; keep `pick` on the first and change the other two to `squash`.
3. Save to open the message editor, remove meaningless lines like `wip`, write a clear subject and add motivation in the body.
4. Verify with `git log --oneline -n 3` and `git show --stat HEAD`.

**Answer**: Keep one commit `fix(parser): handle empty input without crashing`, with a body explaining "previously empty input dereferenced a null token and raised TypeError; now return an empty AST and add a regression test". One commit fully documents both fix and verification, with no need to guess from `fix again`.
:::

:::example[📝 Example 2: Is it safe to rewrite history?]
**Question**: Hua pushed his fix to a branch in his fork and opened a PR; the maintainer has already left two comments. He wants to squash five commits into one with `git rebase -i`. Is that safe? What should he do?

**Steps**:

1. Check whether others reference the history: pushed, in a PR, and commented on means maintainers have seen it.
2. Rewriting and force-pushing shifts the PR diff and the positions review comments refer to, adding confusion.
3. If he only wants to address feedback, adding one fix commit is the safest option.
4. If cleanup is genuinely needed, tell maintainers first, then update with `git push --force-with-lease` after confirming nobody else works from that branch.

**Answer**: Do not rewrite directly. The safest move is to add a commit such as `fix(parser): address review comments`; only if maintainers agree should he force-push after communication, and only on a branch exclusively his own.
:::

:::quiz[🧠 Quiz 7-1]
**1. What is the core characteristic of a "clean commit"?**
- [x] Completes one logically whole change, with a message explaining motivation
- [ ] Packs as many changes as possible into one commit to shorten history
- [ ] Keeps the message as short as possible with no explanation of why

> Explanation: One concern per commit makes review and individual reverting easy; explaining "why" preserves motivation over time.

**2. Which commit message best follows Conventional Commits?**
- [x] `fix(parser): handle empty input without crashing`
- [ ] `fix`
- [ ] `update stuff again`

> Explanation: A good message has a type prefix, optional scope and a short imperative describing concrete behaviour; the others are too vague.

**3. In which situation should you least use `git rebase -i` to rewrite commits?**
- [x] The commits are pushed to a remote and teammates may already have pulled them
- [ ] The commits exist only locally and have not been pushed
- [ ] You want to squash three unpushed `wip` commits into one

> Explanation: Rewriting shared history makes others' local branches diverge and conflict; only unpushed local commits are safe to tidy.
:::

## 7-2 PR Title, Description and Linked Issues

If commits are made to be read "one by one", the PR title and description give the "big picture" first. The **PR title** is the first text reviewers see in notifications and list pages: state in one sentence "what changed and what problem it solves", around 50–70 characters, optionally with the same type prefix as commits, e.g. `fix(parser): handle empty input on parse()`. A vague title like "Fix issue" forces reviewers to click in before knowing what it is about.

The **PR description** should save reviewers from guessing and answer four questions: why the change is needed (motivation and linked issue), what changed (a few bullet points, not a pasted diff), how it was verified (test commands, manual steps or screenshots), and what the impact is (backward compatibility, performance, documentation updates). Many projects provide `.github/pull_request_template.md`; filling it in usually covers most of these.

**Linking issues** ties the PR and issue into a traceable thread. Writing `Closes #123`, `Fixes #123` or `Resolves #123` in the description makes GitHub close issue #123 automatically when the PR merges; if you only want to link without auto-closing, use `Related to #123` or simply `#123`. Cross-repository references take `owner/repo#123`. Always double-check the issue number before using an auto-close keyword so you do not close someone else's issue by mistake.

| Description section | What to write | Common omission |
| --- | --- | --- |
| Motivation / summary | One or two sentences on why this change is needed | Only "fixed it", with no reason |
| Linked issue | `Closes #123` or `Related to #123` | No link to any issue at all |
| Key changes | 2–5 bullet points of the main edits | Pasting the whole diff or commit list |
| How to verify | Test commands, manual steps, screenshots | Not telling reviewers how to confirm |
| Impact & trade-offs | Compatibility, performance, doc updates | Forgetting to flag breaking changes |

| Link syntax | Behaviour on PR merge | When to use |
| --- | --- | --- |
| `Closes #123` / `Fixes #123` / `Resolves #123` | Automatically closes the issue | This PR fully resolves the issue |
| `Related to #123` | Links only, does not close | Only partially addresses it, or more work remains |
| `#123` | Creates a reference link | Simply providing background context |

Below is a PR description template you can adapt directly, with the same content shared across all four languages:

```md
### Summary
Fix a crash when the parser receives empty input.

### Related issue
Closes #123

### Changes
- Return an empty AST instead of dereferencing a null token
- Add a regression test for empty input

### How to test
npm test -- parser.test.js
```

:::tip[💡 Tip]
Write "why" before "what". Once reviewers agree the problem is real, they read your implementation with a more open, focused eye; seeing a pile of code changes without a purpose makes unnecessary edits look far more likely.
:::

:::warning[⚠️ Common mistakes]
Do not leave the PR description empty or write only "fix bug" plus a commit list. Reviewers then have to reverse-engineer motivation, testing and impact from the diff, which usually costs more back-and-forth than writing the description. And a careless `Fixes #` can close an issue that is not actually resolved.
:::

:::example[📝 Example 1: Rewriting a vague PR]
**Question**: Ana opened a PR titled "Fix" with the description "changed the parser, please review". Rewrite the title and description following this section's principles.

**Steps**:

1. Add type and scope: a parser bug fix, so `fix(parser):`.
2. Make the title state the concrete behaviour: no longer crashes on empty input.
3. Complete the description with motivation, linked issue, key changes and verification.
4. Add the right linking keyword (assume issue #123 is fully resolved).

**Answer**: Title: `fix(parser): handle empty input without crashing`. Description using the template above: empty input dereferenced a null token causing TypeError (`Closes #123`), changes are "return an empty AST" and "add a regression test", verified with `npm test -- parser.test.js`. Reviewers grasp the whole picture without asking.
:::

:::example[📝 Example 2: Choosing the right linking keyword]
**Question**: A PR fixes only the first of three problems listed in issue #200; the other two will be handled in later PRs. Should the description use `Closes #200` or `Related to #200`? Why?

**Steps**:

1. Decide whether the PR "fully resolves" the issue: no, only one of three.
2. `Closes #200` would auto-close the issue on merge, letting the remaining two be forgotten.
3. Use a non-closing link and state what remains in the description.

**Answer**: Use `Related to #200` (or `#200`) and add "This PR handles the first item; the remaining two will follow in subsequent PRs". That keeps the discussion thread open and prevents unfinished work from being treated as done.
:::

:::quiz[🧠 Quiz 7-2]
**1. What should a PR description prioritise first?**
- [x] Why the change is needed, the linked issue and how it was verified
- [ ] Pasting the entire diff verbatim
- [ ] Just the words "please review"

> Explanation: The description exists so reviewers know motivation, scope and verification without reverse-engineering; a raw diff or empty request fails that purpose.

**2. A PR fully resolves issue #45 and you want it closed automatically on merge. What should you write?**
- [x] `Closes #45` in the description
- [ ] `Related to #45` in the description
- [ ] Not mention #45 at all

> Explanation: `Closes`, `Fixes` and `Resolves` auto-close the issue on merge; `Related to` only links without closing.

**3. What typically characterises a good PR title?**
- [x] One sentence stating what changed and its purpose, optionally with a type prefix, around 50–70 characters
- [ ] As short as possible, e.g. "Fix"
- [ ] Packing all technical details and test output into the title

> Explanation: The title is the first impression in list pages; details belong in the description, and both overly short and overly long titles fail.
:::

## 7-3 Controlling Change Scope

"While I'm here, let me also fix this" is the most common trap for newcomers. Perhaps while fixing a bug you notice inconsistent naming in a neighbouring function and refactor it; then the formatting config looks messy so you run an auto-formatter. A ten-line fix balloons into a 500-line diff across eight files. Reviewers must hunt for the few crucial lines amid noise, their willingness to merge drops, and the risk of conflicts and mistakes rises.

Both research and practice point to the same conclusion: **smaller PRs are reviewed faster and with better quality**. A common guideline is to keep diffs around 200–400 lines and **serve one purpose per PR**. Tight scope brings three benefits: reviewers can read it all at once and focus on correctness; if a problem slips in, `git revert` rolls it back without undoing unrelated work; and merge conflicts with main are less likely.

In practice, control scope like this: write down "the single problem this PR solves" first, and record anything else as a new issue or follow-up PR; separate formatting, refactoring and functional fixes into distinct commits or PRs; before submitting, inspect `git diff --stat origin/main` and `git diff origin/main` file by file to confirm no stray config files, caches, dependency directories, credentials or debug `console.log` slipped in.

| Source of scope creep | Typical symptom | How to handle |
| --- | --- | --- |
| Refactoring neighbouring code | Diff contains renames unrelated to the issue | Open a separate refactor PR; keep only the necessary fix here |
| Auto-formatting tools | Every line of a file was rewritten | Do not format files you did not touch |
| Local config or build artefacts | `node_modules`, `.env`, lock files appear | Add to `.gitignore` and unstage |
| Debugging leftovers | `console.log`, commented-out code | Self-review line by line and remove before submitting |

| Diagnostic command | Purpose |
| --- | --- |
| `git diff --stat origin/main` | Quickly see which files changed and how many lines |
| `git diff origin/main <file>` | Inspect actual content changes file by file |
| `git status --short` | Confirm nothing untracked or accidentally staged |

:::tip[💡 Tip]
Before submitting, ask: "If I could keep only one change, which one is essential to this PR?" Anything outside that answer probably belongs in a separate PR. Jotting down "found while working" items in notes or new issues actually shows you care about the project's tidiness.
:::

:::warning[⚠️ Common mistakes]
Do not "fix" unrelated typos, indentation or line endings inside someone else's PR or inside your own feature PR. Such noise dilutes the real change, distracts reviewers and can even interfere with someone else's branch. One concern per PR: file separate issues or PRs for what you find.
:::

:::example[📝 Example 1: Splitting a mixed PR]
**Question**: Hua opened a PR to fix a crash in #310, but it contains: (A) a five-line fix for empty input, (B) renaming variables in a module to camelCase, and (C) reformatting an entire config file. How should he split it?

**Steps**:

1. Confirm the PR's sole purpose: fixing the crash in #310, so only (A) belongs.
2. (B) is pure refactoring with no behaviour change; open a separate "refactor: rename variables in module" PR.
3. (C) is pure formatting; unless the fix requires editing that file, leave it out of this PR, or postpone it.
4. Use `git diff --stat origin/main` to verify only necessary files and lines remain.

**Answer**: Keep only (A)'s five-line fix and its test in the main PR, titled `fix(parser): handle empty input without crashing`; record (B) and (C) as separate issues or PRs. After splitting, reviewers can finish the real fix in minutes.
:::

:::example[📝 Example 2: Finding stray files in a PR]
**Question**: Ana runs `git diff --stat origin/main` and sees: `src/parser.js | 12 ++++`, `package-lock.json | 480 ++++`, `config/local.env | 3 +++`, `src/parser.test.js | 20 +++++`. Which files do not belong in this fix PR, and how should she handle them?

**Steps**:

1. `src/parser.js` and `src/parser.test.js` are the fix and test — in scope.
2. The 480-line change in `package-lock.json` is unrelated, likely updated passively when installing locally.
3. `config/local.env` may hold local secrets and must never be committed.
4. Remove both from the branch and ensure `.gitignore` covers environment files.

**Answer**: Remove `package-lock.json` and `config/local.env` (e.g. `git checkout origin/main -- package-lock.json`, `git rm --cached config/local.env` and add to `.gitignore`). If `local.env` was ever pushed, rotate the credentials and notify maintainers — deleting the file alone is not enough.
:::

:::quiz[🧠 Quiz 7-3]
**1. Why do open-source communities recommend small, single-purpose PRs?**
- [x] Faster, more accurate review, easier revert and fewer merge conflicts
- [ ] Small PRs need no tests at all
- [ ] GitHub forbids PRs over 100 lines

> Explanation: A small scope lets reviewers read everything at once and focus on correctness, makes reverting safer and lowers conflict risk; it has nothing to do with a line limit.

**2. You notice an unrelated feature bug while fixing a bug. What is most appropriate?**
- [x] Record it as a new issue or separate PR; do not mix it into the current PR
- [ ] Fix it too, since you are already editing
- [ ] Ignore it and tell nobody

> Explanation: One concern per PR keeps scope clear; opportunistic fixes add review noise and slow down the original fix.

**3. What is the main purpose of `git diff --stat origin/main` before submitting?**
- [x] Quickly see which files and line counts changed, catching stray edits
- [ ] Automatically fix all failing tests
- [ ] Auto-format the code

> Explanation: It lists per-file additions and deletions, a fast way to check for scope creep or accidentally included config/secret files.
:::

## 7-4 Pre-Submission Self-Checklist

Before handing a PR to someone else, review it yourself (self-review): put yourself in the shoes of a maintainer reading this code for the first time, from the title through the last line of the diff. Those few minutes usually save several rounds of comments and show basic respect for maintainers' time.

A practical checklist covers five dimensions: **functionality and tests** (ran tests, lint and build locally; new or modified tests cover the change), **scope and cleanliness** (no unrelated files, credentials, debug code or unresolved notes), **commit history** (single purpose per commit, clear messages, no `wip`), **PR text** (specific title, description answering motivation and verification, correct linked issue), and **docs and compatibility** (README or CHANGELOG updated where needed, breaking changes flagged).

| Dimension | Concrete action | What happens if skipped |
| --- | --- | --- |
| Functionality & tests | Run tests, lint and build locally; confirm CI items pass | CI red after submission, wasted round trips |
| Scope & cleanliness | Check `git diff --stat`; remove credentials, caches, `console.log` | Leaked secrets or distracted reviewers |
| Commit history | Check `git log --oneline`; squash where needed | Reviewers struggle to follow the reasoning |
| PR text | Verify title, four description blocks and `Closes #` number | Reviewers repeatedly ask why and how to test |
| Docs & compatibility | Update docs, flag breaking changes and migration | Users hit surprises after upgrading |

Use the commands below to get a quick full snapshot before submitting:

```bash
git status --short
git diff --stat origin/main
git log --oneline origin/main..HEAD
npm test && npm run lint
```

If the change is not quite final but you want early directional feedback, open a **Draft PR**. It explicitly tells reviewers "not ready to merge", letting you receive early input while continuing development instead of exposing the work only once everything is finished. Once every checklist item is ticked, convert the Draft to a ready PR.

:::tip[💡 Tip]
Save this checklist in your personal PR template or notes and tick through it before every submission. With a fixed routine, even when rushing you are unlikely to miss basics like "forgot to run tests" or "accidentally included `.env`".
:::

:::warning[⚠️ Common mistakes]
Do not adopt "submit first, fix whatever reviewers find" as a habit. Leaving CI red lights, obvious typos or wrongly uploaded files for maintainers to discover erodes their trust in you. At minimum run verification once and read the diff once yourself before pressing submit.
:::

:::example[📝 Example 1: Running a self-check with commands]
**Question**: Ana is about to submit a fix PR. Explain how she should use the four commands in this section in order, and what to confirm at each step.

**Steps**:

1. `git status --short`: confirm no untracked temp files, `.env` or editor backups.
2. `git diff --stat origin/main`: check additions/deletions are confined to expected files, with no stray lock or config files.
3. `git log --oneline origin/main..HEAD`: confirm only clean, clearly described commits beyond main.
4. `npm test && npm run lint`: confirm functional tests and style checks pass.

**Answer**: Run these four in order to check "clean files", "contained scope", "clear history" and "passing verification"; fix any mismatch before opening the PR. Finally recheck the title, description and `Closes #123`, then submit with confidence.
:::

:::example[📝 Example 2: Deciding whether to use a Draft PR]
**Question**: Hua is implementing a larger feature. The core logic works, but documentation is not written and edge cases are not fully tested. He wants to ask maintainers "is this design direction right?" Should he open a normal PR or a Draft PR?

**Steps**:

1. Check whether it is ready to merge: no, docs and tests are incomplete.
2. Check whether he wants feedback now: yes, especially on design direction.
3. A Draft PR fits "early feedback, explicitly not requesting merge".
4. State what is done and what remains in the description so reviewers know what level of feedback to give.

**Answer**: Open a Draft PR and write "core logic done; docs and edge-case tests pending; would like to confirm the interface design direction first". Once every checklist item is ticked and the feature is complete, convert it to a ready PR requesting merge.
:::

:::quiz[🧠 Quiz 7-4]
**1. What is the main purpose of self-review before submitting a PR?**
- [x] Catch scope, test and description gaps yourself to reduce back-and-forth comments
- [ ] Make the PR look longer
- [ ] Replace the maintainer's code review

> Explanation: Self-review is your own quality gate; it cannot replace formal review but lets review focus on design issues worth discussing.

**2. Which item is NOT part of the pre-submission checklist?**
- [x] Upgrading every dependency to its latest version
- [ ] Removing debug `console.log` and local `.env`
- [ ] Passing local tests and lint
- [ ] Correct title, description and linked issue number

> Explanation: Upgrading all dependencies is unrelated to this change and inflates scope; the other three are essential checks against common oversights.

**3. The feature is unfinished but you want early feedback on design direction. Which feature fits?**
- [x] Draft PR
- [ ] Merging straight into the main branch
- [ ] Pasting code into an unrelated issue

> Explanation: A Draft PR explicitly marks "not ready to merge", enabling early feedback without disturbing the formal review flow.
:::

:::try[🧪 Try It]
Find a branch you wrote recently but have not submitted. Run `git log --oneline`, `git diff --stat origin/main` and `npm test` (or the project's test command) in order. Tidy the commits into single-purpose units, then draft a PR title and description following 7-2 — even if you never submit it, walk through the whole process once.
:::

:::challenge[🔥 Challenge]
Pick a real `good first issue` on GitHub, complete the fix and actually submit a PR. Tick through the 7-4 checklist before submitting and keep a record of your ticks; when you receive the first review comment, look back and ask: which check, if done more thoroughly, would have prevented that comment?
:::

:::key[🔑 Key Terms]
**Commit**: one complete record of changes in Git. **Atomic commit**: a commit doing one thing, easy to understand and revert. **Conventional Commits**: writing commit messages with type prefixes like `feat:` and `fix:`. **Squash**: compressing several commits into one. **Amend**: revising the last commit's message or content. **PR title / description**: the one-line summary and the motivation, changes and verification notes. **Linked issue (closing keyword)**: keywords like `Closes #123` that auto-close an issue on merge. **Scope**: the boundary of changes covered by one PR. **Self-review**: simulating a reviewer's check before submitting. **Draft PR**: a pull request explicitly marked as not ready to merge.
:::

:::exam[🏆 Exam: Chapter 7]
**1. What two pieces of information do reviewers usually see first when opening a PR?**
- [x] The commit list and the diff
- [ ] The author's OS and screen resolution
- [ ] Every historical issue in the project

> Explanation: The commit list and diff are the core PR views, which is why clean commits and contained scope matter so much.

**2. Which commit message best fits "one concern per commit" and Conventional Commits?**
- [x] `test(parser): add regression case for empty input`
- [ ] `fix typo, refactor, and update docs`
- [ ] `asdf`

> Explanation: It has a type, scope and one concrete purpose; the others mix concerns or carry no information.

**3. What is the commit body best used for?**
- [x] Motivation, background and design trade-offs
- [ ] Repeating the entire code diff
- [ ] Listing all team members' names

> Explanation: The code already shows what changed; the body explains why, for future traceability.

**4. Which command revises the last commit's message?**
- [x] `git commit --amend`
- [ ] `git revert HEAD`
- [ ] `git clone`

> Explanation: `--amend` rewrites the last commit; `revert` adds an inverse commit, and `clone` copies a repository.

**5. When should you never rebase or amend commits?**
- [x] When they have been pushed and others may have based work on them
- [ ] When they have not been pushed anywhere
- [ ] When you want to merge two local `wip` commits

> Explanation: Rewriting shared history diverges others' branches; only unpushed local commits are safe to tidy.

**6. Which should a good PR description NOT contain?**
- [x] An unedited whole diff pasted as its entire content
- [ ] Motivation and the linked issue
- [ ] How to verify locally
- [ ] Possible impact and trade-offs

> Explanation: A description distils motivation, highlights, verification and impact; pasting a raw diff only repeats what reviewers already see without context.

**7. To auto-close issue #88 when the PR merges, what should you write in the description?**
- [x] `Closes #88`
- [ ] `Related to #88`
- [ ] `see issue 88`

> Explanation: `Closes`, `Fixes` and `Resolves` are GitHub's auto-close keywords; the others merely reference or do nothing.

**8. A PR solves only half of issue #88. What is the more appropriate link?**
- [x] `Related to #88`, explaining what remains
- [ ] `Fixes #88`, closing it first
- [ ] Do not mention #88 at all

> Explanation: Do not auto-close an unresolved issue; `Related to` keeps the thread open safely.

**9. What diff size is generally recommended for a single PR?**
- [x] Around 200–400 lines, serving one purpose
- [ ] As large as possible to save merging effort
- [ ] Exactly 100 lines, no more and no less

> Explanation: Small, focused PRs are reviewed faster, reverted more easily and conflict less; this is a practical rule of thumb, not a hard limit.

**10. What does `git diff --stat origin/main` mainly help you discover before submitting?**
- [x] Stray files, oversized changes and unexpected scope
- [ ] Every variable that violates naming conventions
- [ ] The maintenance schedule for the next three months

> Explanation: It quickly lists per-file line counts, the first step to check that scope is contained and no config or secret files slipped in.
:::
