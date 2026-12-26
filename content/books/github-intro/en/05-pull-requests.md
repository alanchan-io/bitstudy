---
title: 'Pull Requests: Contributing to a Project'
order: 5
level: 2
minutes: 24
summary: 'Learn the full etiquette of contributing to someone else''s project: read the contribution rules first, then fork and create a branch, write a good PR title and description, and handle waiting, replies, and rejection gracefully.'
---

:::note[📌 Chapter overview]
Submitting a Pull Request to an open-source project is not just sending out code; it is entering a community and working with people. The basic workflow (branching, pushing, opening a PR) was already covered in Chapter 6 of *Version Control and Git*; this chapter focuses on platform practice and etiquette: checking the rules before contributing, writing a clear title and description, waiting patiently for review, and handling rejection gracefully.
:::

## 5-1 Read the Rules Before Contributing

Many first contributions fail not because the code is bad, but because the contributor did not read the project's rules first. Every mature project has its own way of working, and maintainers handle a large volume of contributions every day; following the rules saves them time and makes your contribution more likely to be accepted.

Check at least four places before contributing:

| Document or location | What to look for |
| --- | --- |
| `README` | What the project does, whether it accepts contributions, and which languages it supports |
| `CONTRIBUTING.md` | The contribution guide: branch naming, commit format, testing requirements, and whether you must open an Issue first |
| `CODE_OF_CONDUCT.md` | The code of conduct: how to communicate with people in discussions |
| Issue/PR templates | The forms that appear automatically when you open an Issue or PR, which must be filled in item by item |

`CONTRIBUTING.md` is usually in the repository root or the `.github/` folder, and GitHub also shows a hint link at the top of the page when you open an Issue or PR. Read it in full, not just the headings.

### Do You Need to Open an Issue First?

Some projects require you to "open an Issue for discussion first, and only start work after getting approval," to avoid two people doing the same thing at once, and to avoid you spending days on a feature that is not in the project's plans at all. How to decide:

- `CONTRIBUTING.md` explicitly says to open an Issue first → do so.
- The change is a major feature, a big interface redesign, or you are unsure of the direction → open an Issue and ask first.
- Fixing an obvious small error, a typo, or a broken link → most projects accept a PR directly, but still check the rules.

If someone is already doing the same thing (an Issue is assigned, or a related PR already exists), do not submit a duplicate; you can comment on that Issue offering to help, or choose a different task.

### CLA and DCO

Some projects require signing a **CLA (Contributor License Agreement)**, or adding a **DCO (Developer Certificate of Origin)** `Signed-off-by` sign-off line to your commits. This is a legal confirmation: you guarantee that you have the right to contribute this code. When you meet such a requirement:

1. Read the agreement carefully first; do not rush to sign if you do not understand it.
2. A CLA is usually provided through a bot commenting a link on the PR; after signing once, later PRs pass automatically.
3. For the DCO, add `Signed-off-by: Your Name <your email>` at the end of the commit message; `git commit -s` can add it automatically.

If you are not willing to sign, simply do not contribute to that project — that is a perfectly legitimate choice; but do not sign and then go back on it, and never sign with someone else's name.

### AI Use Policies

More and more projects spell out their policy on AI tools in `CONTRIBUTING.md`. There are three common kinds:

| Policy | Meaning |
| --- | --- |
| Allowed, but must be disclosed | You may use AI assistance, but must state in the PR description what you used and what you checked yourself |
| Allowed, no special note needed | Treat AI as an ordinary tool; the author is still fully responsible for the content |
| Prohibited or strictly limited | AI-generated code or text is not accepted, or descriptions must be written entirely by yourself |

Whichever it is, the core principle is the same: **the contributor is responsible for the content**. Every line of code and every sentence of explanation you submit should be something you understand, can explain, and can modify. Hiding AI use, or pasting in content you do not understand, is among the behaviours communities dislike most.

:::warning[⚠️ Common mistakes]
Opening a PR without reading `CONTRIBUTING.md`, only to have a maintainer close it with "please open an Issue for discussion first" or "please fill in the template." This is not personal; the rules are the same for everyone. Spending ten minutes reading the rules before contributing can save days of back-and-forth.
:::

:::tip[💡 Tip]
If you are unsure whether a project accepts a certain kind of contribution, look at recently merged PRs first: their title format, description length, and change size are the project's actual standard. Imitating merged PRs is more reliable than guessing.
:::

:::example[📝 Example 1: Should you open an Issue first?]
**Question**: Mei wants to add an "Export to PDF" feature to a note-taking app. She checks `CONTRIBUTING.md`, which says "please open an Issue to discuss new features first." Should she write the code and open a PR directly, or open an Issue first?

**Steps**:

1. The rules explicitly say new features must be discussed first, to confirm the feature's direction and design.
2. Writing it all first and then submitting may lead to the whole thing being rejected because the direction does not fit, wasting the effort.
3. Open an Issue explaining the idea first, wait for a maintainer to reply with approval, and then start work.

**Answer**: Open an Issue for discussion first, and only start writing code after getting approval.
:::

:::example[📝 Example 2: Judging an AI policy]
**Question**: A project's contribution guide says "you are welcome to use AI tools for assistance, but please note this in the PR description, and make sure you can explain every line of your changes." Hua used AI to help write some code, then checked it line by line and tested it himself. What should he do when opening the PR?

**Steps**:

1. The project allows AI assistance, but requires disclosure.
2. Hua has checked and tested the code himself, meeting the "can explain the changes" requirement.
3. Note in the PR description that AI assistance was used, and what checks he performed himself.

**Answer**: Honestly note the AI assistance and his own verification in the PR description, then submit as normal.
:::

:::quiz[🧠 Quiz 5-1]
**1. Before contributing to an unfamiliar project, what is the first thing you should do?**
- [ ] Fork it immediately and start writing code
- [x] Read the contribution rules such as `CONTRIBUTING.md`
- [ ] Comment first asking a maintainer to reply to you

> Explanation: Every project's rules differ; reading the contribution guide first avoids being closed for not following the process.

**2. What is the main purpose of a CLA?**
- [x] To confirm the contributor has the right to contribute the code to the project
- [ ] To merge the PR automatically
- [ ] To write code for the contributor

> Explanation: A CLA is an agreement at the licensing level, confirming you have the right to submit this content; if you are not willing to sign, do not contribute to that project.

**3. Which situation is best suited to opening an Issue for discussion first, rather than opening a PR directly?**
- [ ] Fixing an obvious typo
- [ ] Fixing a broken link
- [x] Adding a major feature, or being unsure whether the project wants this change

> Explanation: Discussing the direction of a large change first avoids wasted effort and duplicated work with others.

**4. Regarding the use of AI tools, which of the following is the correct attitude?**
- [x] Follow the project policy, disclose honestly, and take full responsibility for what you submit
- [ ] As long as the code runs, there is no need to understand it
- [ ] Hiding your use makes acceptance more likely

> Explanation: Policies differ between projects, but the common point is that contributors must understand and be responsible for their content; hiding it damages trust most.
:::

## 5-2 Forking, Branching, and Opening a PR

Once you have confirmed the rules, you can start work in earnest. The standard way to contribute to someone else's project is to **fork** it first (copy the repository into your own account), create a branch in your own copy to make changes, and then open a PR to the original project. This section only outlines the platform steps; the Git commands themselves were covered in *Version Control and Git*.

The full steps are:

1. **Fork the repository**: click "Fork" at the top right of the original project page to create a copy under your own account.
2. **Clone it locally**: clone the copy under your account to your computer.
3. **Set up upstream**: add the original project as the `upstream` remote, so you can sync the latest progress later.
4. **Create a new branch**: branch from the latest default branch (usually `main`); one branch does one thing.
5. **Make changes and commit**: finish the changes, run the tests or format checks the project requires, then commit.
6. **Push the branch**: push the branch to the copy under your account (`origin`).
7. **Open the PR**: back on GitHub, click "Compare & pull request," confirm the base is the original project's `main` and the compare is your branch, fill in the title and description, and submit.

A few easily overlooked details:

- **Do not modify `main` in your own copy directly**. Your copy's `main` should stay in sync with the original project, so you can create new branches easily next time you contribute.
- **Branch names should be understandable**, for example `fix/login-redirect` or `docs/update-install-guide`; do not use meaningless names like `patch-1` (especially common with branches auto-generated by GitHub's web editor).
- **Only change the files that need changing**. Line-ending changes made automatically by your editor, or whitespace adjustments in unrelated files, make review harder; check file by file in "Files changed" before submitting.
- **Run the project's checks locally first**. `CONTRIBUTING.md` usually lists the test and lint commands; running them yourself first greatly reduces the chance of a red CI.

If you are only changing a word or two (such as a documentation typo), you can also edit directly with the pencil icon on the GitHub web page, and GitHub will fork and create a branch for you automatically. But watch the branch name and commit message it generates automatically, and change them to something meaningful before submitting.

:::tip[💡 Tip]
Before contributing, sync your fork with the original project first (your copy's GitHub page has a "Sync fork" button), then branch from the latest `main`. Starting from an old version easily leads to conflicts later, or duplicating someone else's work.
:::

:::warning[⚠️ Common mistakes]
Choosing the wrong base for the PR: for example, merging your branch into your own copy's `main` instead of the original project. Before submitting, check carefully that the "base repository" at the top of the page is the original project, and that the "base" branch is the one they specify (some projects ask you to merge into `develop` rather than `main`).
:::

:::example[📝 Example 1: Where should the branch start from?]
**Question**: Mei's fork was created three months ago, and the original project's `main` has gained many commits since. She wants to fix a documentation typo. Should she branch directly from the old copy, or sync first?

**Steps**:

1. The old copy's content may be out of date; the typo may already have been fixed by someone else.
2. Use "Sync fork" or `git fetch upstream` to update the copy to the latest version first.
3. Confirm the typo still exists, then branch from the latest `main` to fix it.

**Answer**: Sync the fork to the latest version first, confirm the problem still exists, and then create a branch.
:::

:::example[📝 Example 2: Does this PR change too much?]
**Question**: Hua's PR is titled "Fix a typo on the login page," but "Files changed" shows 14 files changed, including converting the whole project's indentation from spaces to tabs. How might a maintainer react?

**Steps**:

1. The title says only a typo is fixed, but the actual changes include a project-wide format change; the scope does not match.
2. A large amount of unrelated change stops reviewers from focusing on the real fix.
3. The right approach is to keep only the typo fix and remove the format adjustments; if the format really should change, that belongs in a separate PR discussed first.

**Answer**: The maintainer will very likely ask him to narrow the scope. One PR does one thing; unrelated changes must be removed.
:::

:::quiz[🧠 Quiz 5-2]
**1. When contributing to someone else's project, what is the purpose of a fork?**
- [ ] To delete the original project
- [x] To create a copy under your own account, make changes in the copy, and then submit them
- [ ] To automatically gain admin rights to the original project

> Explanation: You do not have write access to the original project, so you fork it to your account first, make changes, and then request a merge with a PR.

**2. Why should you not modify the `main` branch in your own copy directly?**
- [x] Your copy's `main` should stay in sync with the original project, and each piece of work should have its own branch
- [ ] GitHub forbids modifying `main`
- [ ] You cannot commit on the `main` branch

> Explanation: Keeping `main` clean, with one branch per task, makes syncing and contributing much smoother.

**3. When opening a PR, what should the base be?**
- [ ] Any branch in your own copy
- [ ] Your personal profile page
- [x] The target branch specified by the original project, usually `main`

> Explanation: The base is the branch your work will be merged into; choose the wrong base and the PR never reaches the original project.

**4. Before submitting a PR, what should you check in "Files changed"?**
- [x] Whether only the necessary files were changed, with no unrelated formatting or backup files mixed in
- [ ] Whether your avatar looks good
- [ ] The project's star count

> Explanation: Checking the diff file by file catches unrelated changes early, so reviewers can focus on the real changes.
:::

## 5-3 Writing a Good PR Title and Description

A maintainer may have to look at dozens of PRs a day. A clear title and description make review fast; a vague one leaves them guessing or asking follow-up questions, and the contribution easily gets shelved. Writing the description well is the contributor's most basic courtesy.

### The Title: Say What Changed in One Sentence

A good title is specific, short, and starts with a verb:

| Bad title | Good title |
| --- | --- |
| `fix bug` | `fix: prevent crash when search box is empty` |
| `update` | `docs: update installation steps for Windows` |
| `my changes` | `feat: add Traditional Chinese translation` |

If the project uses Conventional Commits or has its own title format (such as a `[docs]` prefix), follow the project's format; this is usually written in `CONTRIBUTING.md` or the PR template.

### The Description: Four Questions

A complete PR description answers four questions:

1. **What changed**: list the changes specifically; do not just write "fixed it."
2. **Why**: the background of the problem, how to reproduce it, or a link to the related Issue.
3. **How you verified it**: which tests you ran, what you checked manually, and the results.
4. **Any side effects**: whether other features are affected, and whether documentation needs updating.

If the project has a PR template, answer each question in the template; do not delete the template text and leave it blank. The template exists because maintainers want every contribution to provide this information.

```markdown
**What changed**
Fixed a crash when pressing Enter with an empty search box, by adding an empty-value check before submitting.

**Why**
A user reported that pressing Enter directly on the search page turned the screen blank (see #128).

**How I verified it**
- Ran npm test; all tests passed
- Manual testing: pressing Enter with an empty search no longer crashes, and normal keyword searches are unaffected

Closes #128
```

### Screenshots and Recordings

Whenever a change affects what is on screen (interface, layout, translation display), attach before/after screenshots. Reviewers can then judge whether the change is correct without running the project themselves. For pure logic changes, test results are enough.

### Linking an Issue

Write `Closes #number` (or `Fixes #number`) in the description, and the corresponding Issue will close automatically when the PR is merged. If it is only related but not fully resolved, write `Refs #number` or paste a link; do not use `Closes`, or the Issue may be closed by mistake.

### Language

Write the title and description in the language the project uses: if the project documentation is in English, write in English. It does not matter if your English is not fluent; short sentences with clear meaning are fine. What matters is complete content, not perfect grammar. If you use AI to help translate or polish, decide whether to note this according to the project policy (see 5-1).

:::tip[💡 Tip]
After writing the description, pretend you are a maintainer seeing this PR for the first time and read it through: can you tell within thirty seconds what changed, why, and how it was verified? If not, add the missing parts.
:::

:::warning[⚠️ Common mistakes]
Writing only "see title" in the description, or leaving it blank, dumping all the cost of understanding onto the reviewer. Maintainers have limited time, so such PRs are often put last, or sent back with a request for more detail before anyone looks.
:::

:::example[📝 Example 1: Rewriting a vague title]
**Question**: Hua's PR title is "fix" and the description is "fixed it." Rewrite these into an acceptable title and a description outline. He fixed the problem of "redirecting to the wrong page after login," and has manually tested the login flow.

**Steps**:

1. The title must be specific: state clearly what was fixed and how it behaves.
2. The description covers the four questions: what changed, why, how it was verified, and side effects.
3. If there is a corresponding Issue, add `Closes #number`.

**Answer**: The title could be `fix: redirect to dashboard after login instead of error page`; the description is split into "What changed / Why / How I verified it," with the manual test result stating that login now redirects correctly.
:::

:::example[📝 Example 2: Should you attach a screenshot?]
**Question**: Mei submitted two PRs: one changes button text from English to Traditional Chinese, and the other fixes a back-end tax calculation formula. Which one should have a screenshot attached?

**Steps**:

1. Button text is an on-screen change; a screenshot lets reviewers see the display and layout directly.
2. A tax formula is a logic change; a screenshot does not help, so attach test results and example numbers instead.
3. The rule of thumb: attach screenshots for changes that affect the screen, and test evidence for changes that affect logic.

**Answer**: The button-text PR gets before/after screenshots; the tax-formula PR gets test results.
:::

:::try[🧪 Try it]
Find an open-source project you are interested in (do not actually contribute yet) and make the following observations:

1. Find its `CONTRIBUTING.md` and note: whether you must open an Issue first, whether there is a CLA or DCO, and what the AI policy is.
2. Look at the three most recently merged PRs and note their title format and description structure.
3. Compare which PR's description is easiest to understand, and write down why.
:::

:::quiz[🧠 Quiz 5-3]
**1. What should a good PR title be like?**
- [x] Specific and short, saying what changed in one sentence, and following the project format
- [ ] As long as possible, with all the details in the title
- [ ] Just writing "update" is enough

> Explanation: The title is the first information a maintainer sees; a specific title greatly speeds up review.

**2. At minimum, which questions should a PR description answer?**
- [ ] The author's personal experience
- [x] What changed, why, and how it was verified
- [ ] The project's history

> Explanation: "What changed, why, and how it was verified" is the skeleton of a description; with a template, fill in each item as well.

**3. Which kind of PR most needs a screenshot attached?**
- [x] Changes that affect what is displayed on screen, such as the interface or a translation
- [ ] A PR that only changes comments
- [ ] Every PR must have a video attached

> Explanation: For on-screen changes, before/after screenshots let reviewers judge without running the project themselves.

**4. When a PR only partly resolves an Issue, how should you write it?**
- [ ] Write `Closes #number` and close it anyway
- [ ] Do not mention the Issue at all
- [x] Write `Refs #number` or paste a link; do not use `Closes`

> Explanation: `Closes` automatically closes the Issue on merge; when it is not fully resolved, link it with `Refs` instead.
:::

## 5-4 Waiting, Replying, and Being Rejected

Once a PR is submitted, the work is only half done. Next comes waiting for checks, replying to feedback, and — sometimes — accepting rejection. This section covers the practical judgement needed during that period.

### Check the CI Results First

Most projects have automated checks (CI, continuous integration), and the bottom of the PR page shows the status of each check: a green tick means it passed, and a red cross means it failed. When CI fails, click through to the log first and work out which kind of failure it is:

| Situation | What to do |
| --- | --- |
| Your changes caused a test to fail | Reproduce it locally, fix it, then push to the same branch |
| A format or lint check failed | Auto-format with the project's command, then submit again |
| A pre-existing failure unrelated to your changes | Politely explain what you observed in a PR comment, and wait for a maintainer to judge |
| Checks are waiting for authorisation (common for new contributors) | Wait patiently for a maintainer to approve the run; do not open duplicate PRs |

The key point is: **do not comment asking "why did it fail" without reading the log**. Investigate it yourself first; if you still do not understand after checking, ask with the error message you saw attached.

### Waiting Etiquette

Most maintainers look after projects in their spare time, and review may take days to weeks. While waiting:

- Do not comment every day to chase it, and do not ask about your PR in other Issues.
- If it goes beyond the project's usual waiting time (you can look at how fast other PRs are handled), you may leave one polite, brief reminder, such as "I wanted to check whether this PR needs anything more from me."
- If new commits on `main` cause conflicts while you wait, update your branch proactively rather than waiting for a maintainer to remind you.

Chasing does not make review faster; it only uses up goodwill. Spending the waiting time reading the project's other code builds more trust instead.

### Replying to Feedback

When you receive review feedback (the next chapter covers Code Review in detail), the basic principles are: make changes on the same branch and push, and the PR updates automatically; reply to each point explaining what you changed, or why you see it differently. Do not close the PR and open a new one; that makes the discussion history disappear.

### Draft PRs

When the work is not finished yet, or you want to confirm the direction first, you can open a **Draft PR**: it means "I am working on this, but do not merge it yet." Suitable moments include: a large change where you want feedback first, CI not yet passing, or waiting for another PR to merge first. When it is done, click "Ready for review" to turn it into a regular PR. Do not open obviously unfinished work as a regular PR asking for review.

### Being Rejected or Closed

A PR being closed does not mean you did badly. Common reasons include: the direction does not fit the project's plans, someone else has already done the same thing, the change is too small to be worth the maintenance cost, or the project is temporarily not accepting this kind of contribution. How to handle it gracefully:

1. Read the reason the maintainer left first; if you do not understand, you may ask politely once.
2. Thank them for their time; do not argue, do not resubmit under another account, and do not complain elsewhere.
3. If the reason is fixable (for example, the scope is too large), clarify and then resubmit with a narrower scope.
4. Note the experience down: what is this project's standard, and compare against it before contributing next time.

Open-source communities care a lot about the record of long-term interaction. Handling one rejection well means that next time a maintainer sees your name, they may actually be more willing to spend time on your contribution.

:::warning[⚠️ Common mistakes]
Chasing with a comment after one day without a reply, tagging multiple maintainers, or even complaining on social media. Maintainers are not customer service; chasing only gets a contribution shelved for longer. First make sure you have supplied everything you should, then wait patiently.
:::

:::tip[💡 Tip]
After contributing, save the PR link and check back periodically for CI and comments; there is no need to refresh the page all day. GitHub's notification settings can subscribe you only to discussions you participate in, so you are not flooded with notifications.
:::

:::example[📝 Example 1: CI has gone red — what now?]
**Question**: Hua's PR shows one failing test. He clicks into the log and finds the failing test is for the function he modified, and the error message says the return value does not match what was expected. What should he do?

**Steps**:

1. The failure is directly related to his changes, so run the same test locally to reproduce it first.
2. Fix the code (or confirm whether the test expectation needs updating, but that requires discussing with a maintainer first).
3. Push to the same branch, and CI will run again automatically.
4. Leave a brief comment on the PR explaining that it is fixed.

**Answer**: Check the log himself, reproduce and fix it locally, then wait for CI to pass again after pushing; do not go straight to asking a maintainer.
:::

:::example[📝 Example 2: The PR was closed]
**Question**: Mei's PR was closed by a maintainer with the comment "Thanks for contributing, but this feature is not in our current plans." She is disappointed and wants to immediately open an identical PR again. What is the right thing to do?

**Steps**:

1. The maintainer has explained the reason: the feature's direction does not fit the plans; this is not a code-quality problem.
2. Reopening the same PR will only get it closed again, and will damage her credibility.
3. Reply politely with thanks, and note down this project's direction; next time she wants a new feature, open an Issue to confirm first.

**Answer**: Accept the decision and thank them for the reply; do not resubmit. Next time, confirm the direction with an Issue before starting work.
:::

:::challenge[🔥 Challenge]
1. Find a project with a `CONTRIBUTING.md` and, going through this chapter point by point, write a "pre-contribution checklist" covering the rules, CLA/DCO, AI policy, title format, and test commands.
2. Practise the full workflow in your own repository: open an Issue → create a branch → open a PR (with "What changed / Why / How I verified it" and `Closes #number` in the description) → convert it to Draft and back to Ready → merge it.
3. Think about it: if a maintainer has not replied to your PR for two weeks, what would you do? Write the comment you would leave, and explain why you would write it that way.
:::

:::key[🔑 Key terms]
**Fork**: a copy of someone else's repository under your own account. **upstream**: the remote name pointing to the original project, used to sync the latest progress. **CONTRIBUTING.md**: the project's contribution guide, which must be read before contributing. **CLA**: a contributor license agreement confirming you have the right to submit code. **DCO**: proof of origin added to a commit as `Signed-off-by`. **Maintainer**: the person responsible for reviewing and merging contributions. **CI**: automated checks (tests, formatting, and so on), with results shown on the PR page. **Draft PR**: a draft-style PR that is not finished yet and is asking for feedback first. **`Closes #number`**: the wording that automatically closes the corresponding Issue on merge.
:::

:::quiz[🧠 Quiz 5-4]
**1. When a PR's CI checks fail, what is the first step?**
- [ ] Immediately comment asking a maintainer why it failed
- [x] Click into the log to see the error and judge whether it is related to your changes
- [ ] Close the PR and open a new one

> Explanation: Check the log yourself first; most failures can be located on your own. If you still do not understand, ask with the error message attached.

**2. Two days after submitting a PR there is still no reply. What is the appropriate thing to do?**
- [x] Wait patiently, keep the branch up to date in the meantime, and do not chase
- [ ] Comment every day tagging the maintainers
- [ ] Ask about it in other Issues

> Explanation: Maintainers mostly work in their spare time; chasing only uses up goodwill and does not speed up review.

**3. When is a Draft PR appropriate?**
- [ ] For a PR that is finished and waiting to be merged
- [ ] When you want to chase a maintainer
- [x] When the work is not finished yet, or you want to confirm the direction and ask for feedback first

> Explanation: Draft means "in progress, do not merge"; convert it to Ready for review when it is done.

**4. After a maintainer closes your PR and explains why, what is the right attitude?**
- [x] Thank them for the reply, understand the reason, and do not resubmit under another account or reopen the same PR
- [ ] Immediately reopen an identical PR
- [ ] Complain about the maintainer on social media

> Explanation: Rejection is a normal part of contributing; handling it gracefully builds community trust.
:::

:::exam[🏆 Final exam: Chapter 5]
**1. What is the main purpose of reading `CONTRIBUTING.md` before contributing?**
- [x] To learn the project's contribution rules, such as whether to open an Issue first, the title format, and testing requirements
- [ ] To gain admin rights to the project
- [ ] To make the PR merge automatically

> Explanation: Every project's rules differ; reading the contribution guide first avoids being closed for not following the process.

**2. Which of the following situations most calls for opening an Issue for discussion first?**
- [ ] Fixing a documentation typo
- [x] Adding a major feature, or being unsure whether the project wants this change
- [ ] Fixing a broken link

> Explanation: Confirming the direction of a large change first avoids wasted effort and duplicated work.

**3. A project requires signing a CLA, and you are not willing to sign. What should you do?**
- [ ] Sign with someone else's name
- [ ] Contribute anyway and ignore the requirement
- [x] Do not contribute to that project; that is a legitimate choice

> Explanation: A CLA is a licensing confirmation; if you are not willing to sign, do not contribute — do not sign under a false name or ignore it.

**4. Regarding AI tools assisting a contribution, what is the correct principle?**
- [x] Follow the project policy, disclose honestly, and understand and take responsibility for every line yourself
- [ ] Hiding your use makes it easier to pass
- [ ] As long as it runs, there is no need to check it

> Explanation: Policies vary, but the contributor taking full responsibility for the content is the common bottom line.

**5. What is the correct order for contributing to someone else's project?**
- [ ] Modify the original project's `main` directly
- [x] Fork → create a branch and make changes → push to your own copy → open a PR to the original project
- [ ] Delete the original project and rebuild it

> Explanation: You do not have write access to the original project; the standard workflow is to fork, make changes on a branch, and then submit.

**6. Why should a contribution branch start from the latest `main`?**
- [x] To avoid starting from an out-of-date version, causing conflicts or duplicating someone else's work
- [ ] Old versions cannot be committed to
- [ ] GitHub automatically deletes old branches

> Explanation: Syncing your fork before branching means your changes are built on the latest content.

**7. What should a complete PR description contain?**
- [ ] The author's self-introduction
- [ ] The project's history
- [x] What changed, why, and how it was verified

> Explanation: Answering these three questions clearly means reviewers do not have to guess, which greatly speeds up review.

**8. For a PR that affects what is displayed on screen, what is best to attach?**
- [x] Before/after screenshots
- [ ] A photo of the author
- [ ] Computer specifications

> Explanation: Screenshots let reviewers see the effect directly, without running the project themselves.

**9. CI fails and the log shows a test error caused by your changes. What should you do?**
- [ ] Comment asking a maintainer to fix it for you
- [x] Reproduce and fix it locally, then push to the same branch so CI runs again
- [ ] Close the PR and pretend it never happened

> Explanation: Fix failures caused by your own changes yourself; after pushing, CI checks again automatically.

**10. A PR is closed with an explanation that the direction does not fit the plans. What is the correct way to handle it?**
- [ ] Resubmit under another account
- [ ] Comment every day asking for it to be reopened
- [x] Thank them for the reply, note the project's direction, and open an Issue to confirm first next time

> Explanation: Rejection is a normal part of the process; handling it gracefully builds long-term trust.
:::
