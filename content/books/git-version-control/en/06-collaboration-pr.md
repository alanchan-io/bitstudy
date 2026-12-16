---
title: 'Teamwork: Pull Requests, Code Review and Issues'
order: 6
level: 2
minutes: 25
summary: 'Learn the workflow teams really use: develop on a small branch, push it, open a Pull Request, respond to code review, resolve branch conflicts, and manage tasks with Issues and clear commit messages.'
---

:::note[📌 Chapter overview]
Git lets several people work on the same project at the same time. This chapter turns the earlier commands into the flow teams actually use: create a small branch → push → open a Pull Request → wait for review → merge → update your own main. You will also learn to track tasks with Issues and to write commit messages that people can understand.
:::

## 6-1 The basic collaboration flow: keep main usable, work on small branches

On a team, the `main` branch usually represents “the current official version”, so there is one basic rule: **do not push commits straight to main**. Every piece of work gets its own branch, and when it is done, it is merged back into main through a Pull Request.

A complete work cycle looks like this:

```text
 ① git switch main            go to the latest main
 ② git pull                   get everyone’s latest changes
 ③ git switch -c fix/typo     create a new branch for this task
 ④ edit → git add → git commit
 ⑤ git push -u origin fix/typo
 ⑥ open a Pull Request on GitHub
 ⑦ merge after the review passes
 ⑧ git switch main → git pull → git branch -d fix/typo
```

This flow has five advantages:

- **main always works**: unfinished code stays on the branch and does not affect anyone else.
- **Small branches are easy to review**: the changes are small, so reviewers understand them quickly and spot problems easily.
- **Every change has a record**: the branch name and the PR description tell your future self why it was changed.
- **Open to discussion**: people can comment line by line, ask questions and suggest changes on the PR.
- **Easy to undo**: if something goes wrong after the merge, the whole PR is a clear, well-defined change that can be reverted.

A few practical principles:

1. **One branch does one thing**: keep a typo fix and a new feature separate, or both review and rollback become harder.
2. **Commit often, push diligently**: small commits keep the history readable and limit the damage if your computer has a problem.
3. **Run `git pull` before you start the day’s work**: fewer merge conflicts later.
4. **Delete the branch after merging**: keep the branch list clean.

:::tip[💡 Tip]
Name branches in a “type/short-description” format, such as `feature/add-search`, `fix/login-error` or `docs/update-readme`. A branch name that shows its purpose makes the PR list easy to scan at a glance.
:::

:::warning[⚠️ Common mistakes]
If you develop directly on your fork’s or your local `main`, opening a PR later gets messy (because main has accumulated many unrelated commits). Create new branches from the latest main, and keep your main as close as possible to the remote main.
:::

:::example[📝 Example 1: Put the steps in order]
**Question**: Mei wants to fix a typo in the project. Put these steps in the correct order: A. `git switch -c fix/typo`, B. `git push -u origin fix/typo`, C. `git switch main`, D. open a Pull Request, E. `git pull`, F. edit the file and commit.

**Steps**:

1. First switch to main (C), then get the latest changes (E).
2. Create a branch (A) and edit and commit (F).
3. Push the branch (B), and finally open the PR (D).

**Answer**: C → E → A → F → B → D.
:::

:::example[📝 Example 2: Is this a good branch name?]
**Question**: A colleague brings three branch names: `test`, `fix`, and `feature/add-search-bar`. Which one best matches team conventions?

**Steps**:

1. `test` does not say what it does.
2. `fix` does not say what is being fixed, and using Chinese makes it harder to match with tools.
3. `feature/add-search-bar` has a type prefix and a concrete description; you can tell at a glance that it adds a search box.

**Answer**: `feature/add-search-bar` is best.
:::

:::quiz[🧠 Quiz 6-1]
**1. Why is it not recommended to push commits straight to `main` when working on a team?**
- [x] Unfinished changes affect main immediately and may break other people
- [ ] Because Git does not allow commits on main
- [ ] Because main cannot be merged

> Explanation: Keeping work on branches is what keeps main always usable; that is the whole point of the Pull Request flow.

**2. Before you start each day’s work, what is the first recommended command?**
- [x] `git switch main` first, then `git pull`
- [ ] `git push -f` right away
- [ ] `git init`

> Explanation: Switch back to main and pull so you branch from the latest version and hit fewer conflicts later.

**3. How many things is one branch best suited to contain?**
- [x] One thing
- [ ] Ten unrelated things
- [ ] All the changes in the whole project

> Explanation: One branch for one thing makes both review and rollback easiest.

**4. After a Pull Request is merged, what do you usually do next?**
- [x] Switch back to main, run `git pull`, and delete the merged branch
- [ ] Delete the whole project
- [ ] Run `git init` again

> Explanation: Switch back to main and pull the latest content, then delete the old merged branch to keep things clean.
:::

## 6-2 Opening a Pull Request

A **Pull Request (PR)** is the mechanism for “asking to merge the changes on one branch into another branch”, and it is also where the team discusses and reviews the work.

**Step 1: Push the branch to GitHub.**

```bash
git push -u origin fix/typo
```

**Step 2: Open a PR on GitHub.** After the push, the repository page on GitHub shows a yellow banner that says “fix/typo had recent pushes” with a blue “Compare & pull request” button; click it, or go to the “Pull requests” tab and click “New pull request”. Check that:

- **base**: the branch you are merging into, usually `main`.
- **compare**: your branch, such as `fix/typo`.

**Step 3: Write the description.** A good PR description often includes:

```markdown
### What changed
Fixed a typo in the chapter 3 heading and added the missing quotation marks.

### Why
A reader reported that the heading did not match the body text.

### How to verify
Open the /en/books/... page and check that the heading displays correctly.

Closes #12
```

When the PR title and description are clear, reviewers understand it quickly. If the work is not finished, you can open a **Draft** PR to let people know you are working on it, but it should not be merged yet.

**Step 4: Wait for checks and review.** The PR’s “Files changed” tab shows the diff line by line (just like `git diff`); if the project has automated checks (GitHub Actions, chapter 9), the results appear lower on the page.

**Step 5: Merge.** After the review passes, pressing the green “Merge pull request” button gives you three merge options:

| Method | Result | When it suits you |
| --- | --- | --- |
| Create a merge commit | Keeps every commit and adds a merge commit | You want to preserve every step on the branch |
| Squash and merge | Squashes the whole branch into a single commit | The branch has many small “tweak” commits |
| Rebase and merge | Replays the commits after main, without a merge commit | You want a clean straight-line history |

After merging, GitHub shows a “Delete branch” button that deletes the remote branch; then on your machine run:

```bash
git switch main
git pull
git branch -d fix/typo
```

:::tip[💡 Tip]
A PR description does not have to be long, but if you cover the three things — what changed, why, and how to verify — you save reviewers a great deal of guessing time.
:::

:::warning[⚠️ Common mistakes]
If a PR drags in unrelated files (such as a backup file committed by accident), reviewers will usually ask you to remove them. Before opening a PR, go through your diff in “Files changed” once, just as you check `git diff --staged` before committing.
:::

:::example[📝 Example 1: The three key points of a PR description]
**Question**: Hua’s PR description says only “fixed it”. Is that good? What should be added?

**Steps**:

1. “fixed it” does not say what was fixed, why, or how it was verified.
2. A good description covers what changed, why the change was needed, and how to confirm it works.
3. If there is a related Issue, add `Closes #number`.

**Answer**: No. Add what changed, why, how to verify, and a link to the related Issue.
:::

:::example[📝 Example 2: Which merge method?]
**Question**: Mei’s branch has 12 commits, 8 of which are small ones like “fix typo” and “tweak again”. She wants the history of main to look clean. Which merge method should she choose?

**Steps**:

1. She wants the work of the whole branch to become one clear commit.
2. That is exactly what “Squash and merge” is for: it squashes all the branch’s commits into one.
3. Create a merge commit keeps 12 commits, and Rebase and merge also keeps 12.

**Answer**: Squash and merge.
:::

:::quiz[🧠 Quiz 6-2]
**1. What is the main purpose of a Pull Request?**
- [x] To ask that the changes on one branch be merged into another, and let everyone review and discuss
- [ ] To download the whole repository to your computer
- [ ] To delete your GitHub account

> Explanation: A PR is the mechanism that lets colleagues see the diff, leave comments and pass checks before a merge.

**2. When opening a PR, what do base and compare mean?**
- [x] base is the branch to merge into (usually main); compare is your branch
- [ ] base is a computer and compare is a phone
- [ ] base is a URL and compare is a password

> Explanation: A GitHub PR means “merge compare into base”.

**3. What does “Squash and merge” do?**
- [x] It squashes the branch’s multiple commits into one commit, then merges
- [ ] It deletes the main branch
- [ ] It merges only the files and keeps no commits at all

> Explanation: Squash compresses the whole branch into a single commit, which suits branches with many small commits.

**4. After a PR is merged, what must you do on your local main to get the latest content?**
- [x] `git switch main` and then `git pull`
- [ ] Run `git init` again
- [ ] `git push --force`

> Explanation: The merge happened on the GitHub website, so your local main is still old; switch back to main and pull to update it.
:::

## 6-3 Code Review and updating a PR

**Code Review** is the process where colleagues look at your changes before you merge and give feedback. On the PR page in GitHub, reviewers can comment line by line, or press “Review changes” and choose:

- **Comment**: just a comment, no conclusion.
- **Approve**: agree to merge.
- **Request changes**: ask for changes, and look again afterwards.

As the author, when feedback arrives:

1. **Make the changes on the same branch.** Edit the file at the line the review mentions, then:

```bash
git add <file>
git commit -m "Address review feedback: rename variable"
git push
```

The PR updates automatically (because your branch is set to track the remote). You do not need to open a new PR or create a new branch.

2. **Reply to the comments.** If you have a question, discuss it in the thread; for a small suggestion, GitHub offers “Commit suggestion” to accept the author’s suggestion directly.

3. **Press “Resolve conversation”** to show that this thread has been handled.

If `main` receives new commits while you are busy, the PR page will show “This branch has conflicts that must be resolved” or “This branch is out-of-date”. There are two ways to handle it:

- **Press “Update branch” on GitHub**: GitHub merges the new commits from main into your branch (this creates a merge commit).
- **Handle it locally**:

```bash
git switch fix/typo
git fetch origin
git merge origin/main
# resolve conflicts (chapter 4)
git push
```

You could also use `git rebase origin/main` to keep the history straight, but note that a force push (`git push --force-with-lease`) rewrites the remote branch history, so confirm the team allows it.

A few principles for a smooth review:

- **Keep PRs small**: changing 200 lines at once is easier to read than 2000.
- **Read your own diff first**: go through “Files changed” once before sending the PR; you often catch typos yourself.
- **Be polite in replies**: talk about the code, not the person; ask when unsure.
- **Do not approve your own PR**: usually at least one other member has to agree before merging.

:::tip[💡 Tip]
Add `git fetch` to your daily routine. It does not touch your files, yet it lets you learn early when main has new changes, so you do not discover a big conflict on Friday before you leave.
:::

:::warning[⚠️ Common mistakes]
When you receive a Request changes, **do not close the PR and open a new one**. Keep committing on the original branch and `git push`; the PR picks up the new commits and the discussion record stays in place.
:::

:::example[📝 Example 1: The reviewer asks for a rename]
**Question**: A reviewer comments on the PR: “Renaming the `data2` variable to `rawData` would be clearer.” What should Hua do?

**Steps**:

1. On his own branch, edit the file and change `data2` to `rawData`.
2. `git add` that file and `git commit -m "Rename data2 to rawData"`.
3. `git push`; the PR updates automatically, and he presses “Resolve conversation” in the thread.

**Answer**: Edit, commit and push on the original branch, then reply on the PR and mark the conversation as resolved.
:::

:::example[📝 Example 2: The branch is behind]
**Question**: Mei’s PR says “This branch is out-of-date with the base branch”, but there is no conflict. She wants to handle it directly on GitHub; which button should she press?

**Steps**:

1. No conflict, just behind → GitHub offers “Update branch”.
2. Pressing it merges the new commits from base into her branch.
3. To keep a straight history, she could instead run `git rebase origin/main` locally and then force push.

**Answer**: Press “Update branch”; or run `git rebase origin/main` locally and update the remote.
:::

:::quiz[🧠 Quiz 6-3]
**1. After receiving a change suggestion in Code Review, what is the right thing to do?**
- [x] Edit, commit and push on the original branch
- [ ] Close the PR and open a new one
- [ ] Ignore it

> Explanation: Pushing to the original branch updates the PR automatically, and the discussion record stays where it is.

**2. What does “Request changes” on GitHub mean?**
- [x] The reviewer wants changes first and will look again afterwards
- [ ] The reviewer agrees to merge right away
- [ ] The repository has been deleted

> Explanation: Request changes means something needs fixing; Approve is the agreement to merge.

**3. What does “This branch has conflicts” on a PR mean?**
- [x] Your branch and the base branch changed the same place, so a human must resolve the conflict
- [ ] Your internet connection dropped
- [ ] The PR has already been merged

> Explanation: This is a merge conflict; merge or rebase locally, resolve it, and push.

**4. Which of the following is a good habit for making a PR easy to review?**
- [x] Keep the PR small and read your own diff before sending it
- [ ] Send one PR containing a whole month of changes
- [ ] Leave the PR description empty

> Explanation: Small scope, clear description, and checking it yourself first save reviewers the most time.
:::

## 6-4 Issues and commit message conventions

**Issues** are where tasks are tracked on GitHub: a bug, a new idea, a to-do item — each can be an Issue. Every Issue has:

- **Title and body**: what happened, the expected result, the steps to reproduce.
- **Number**: for example `#12`.
- **Labels**: for example `bug`, `enhancement`, `documentation`.
- **Assignee**: who is responsible.
- **Milestone**: which version or stage it belongs to.

**Linking a PR to an Issue**: in a commit message or the PR description, write a keyword plus the issue number, for example:

```text
Closes #12
Fixes #12
Resolves #12
```

When the PR is merged, GitHub closes the corresponding Issue automatically. That way you can cross-reference Issues and PRs and never lose track.

**Commit message conventions: Conventional Commits**

Teams often use a structured style:

```text
<type>(<scope>): <short description>
```

Common types are:

| Type | Meaning | Example |
| --- | --- | --- |
| `feat` | A new feature | `feat(search): add keyword filter` |
| `fix` | A bug fix | `fix(login): handle empty password` |
| `docs` | Documentation | `docs: update README install steps` |
| `refactor` | Refactoring (no behaviour change) | `refactor(api): simplify response parsing` |
| `test` | Tests | `test(cart): add empty-cart case` |
| `chore` | Chores (tools, config) | `chore: bump dependencies` |

Why write this way? Because it is easy for both people and tools to read: the type tells you whether it is a new feature or a fix, and tools can generate release notes automatically. The scope (in parentheses) can be omitted, for example `docs: fix typo`. For a breaking change, add an exclamation mark after the type, for example `feat!: drop old API`, or add a `BREAKING CHANGE:` paragraph under the description.

**Issue and PR templates**: a GitHub project can put templates in `.github/ISSUE_TEMPLATE/`, and a PR template in `.github/pull_request_template.md`, so everyone fills in Issues and PRs the same way.

:::tip[💡 Tip]
Open one branch for each Issue and write `Closes #12` in the PR description. Then “find the problem → fix it → merge → close the Issue” is one complete, easy-to-follow line.
:::

:::warning[⚠️ Common mistakes]
`Closes #12` only takes effect when it is written in **a PR that will be merged into the default branch** (or directly in the commit message). If you write it in a comment, or on a branch that is never merged, the Issue will not be closed automatically.
:::

:::example[📝 Example 1: Which type is this commit?]
**Question**: Which Conventional Commits type suits each of these three commits?
A. Add a “search” page
B. Fix a typo on the login page
C. Update the installation instructions in the README

**Steps**:

1. New feature → `feat`.
2. Bug fix (the typo makes the screen display wrong) → `fix`.
3. Documentation update → `docs`.

**Answer**: A → `feat`; B → `fix`; C → `docs`.
:::

:::example[📝 Example 2: Closing an Issue automatically]
**Question**: Mei’s PR fixes Issue #45. She wants the Issue to close automatically when the PR is merged. Where in the PR description should she write what?

**Steps**:

1. Put the keyword in the PR description (Body) or in one of the commit messages.
2. Keyword plus number: `Closes #45` (or `Fixes #45`).
3. When the PR is merged, GitHub closes Issue #45 automatically.

**Answer**: Write `Closes #45` in the PR description.
:::

:::quiz[🧠 Quiz 6-4]
**1. What does writing `Closes #12` in a PR description do?**
- [x] Automatically closes Issue number 12 when the PR is merged
- [ ] Deletes branch number 12
- [ ] Creates a new repository

> Explanation: `Closes #12` is the keyword that links the Issue, and merging the PR closes it automatically.

**2. Which Conventional Commits type is used for a new feature?**
- [x] `feat`
- [ ] `docs`
- [ ] `chore`

> Explanation: `feat` stands for feature (a new feature); `docs` is documentation and `chore` is chores.

**3. Which type is usually used for a bug fix?**
- [x] `fix`
- [ ] `feat`
- [ ] `test`

> Explanation: `fix` is for bug fixes; `test` is for adding or changing tests.

**4. What does an Issue usually contain?**
- [x] A title, a description, labels, an assignee, and so on
- [ ] Your computer’s serial number
- [ ] The user’s password

> Explanation: Issues are a task-tracking tool; title, description, labels and assignee are all common fields.
:::

:::try[🧪 Try it]
1. Create an Issue in your `git-practice` repository titled “Remove the old line from hello.txt” and describe what you want to change.
2. Create a branch `fix/clean-hello` from the latest main, edit `hello.txt` and commit.
3. Push the branch, open a PR on GitHub, and write `Closes #<your Issue number>` in the description.
4. Act as the reviewer yourself: leave a Comment on the PR, switch it to Draft and back to Ready, then merge it.
5. Locally run `git switch main`, `git pull`, `git branch -d fix/clean-hello`, and confirm the Issue has closed automatically.
:::

:::challenge[🔥 Challenge]
1. Open another PR, this time with 3 small commits on the branch (for example `wip`, `fix`, `update`), choose “Squash and merge” when merging, and see what `git log --oneline` on main looks like afterwards.
2. Add `.github/pull_request_template.md` to your repository with the three headings “What changed / Why / How to verify”, and commit it with the `docs:` prefix.
3. Think about it: if someone else’s PR changes the same line of code you are working on, when should you update your own branch, and why?
:::

:::key[🔑 Key terms]
**Pull Request (PR)**: A request to merge one branch into another, where discussion and review happen. **Code Review**: The process of checking someone else’s changes before merging. **Approve / Request changes**: The reviewer’s agreement / request for changes. **Draft PR**: A draft Pull Request that is not finished yet. **Squash and merge**: Squash all the branch’s commits into one and then merge. **Rebase and merge**: Replay the branch’s commits after the target branch and merge. **Update branch**: GitHub’s one-click button to bring a branch up to date. **Issue**: The tool for tracking tasks, bugs and ideas. **`Closes #number`**: The keyword that closes an Issue automatically on merge. **Conventional Commits**: A commit message format of `type(scope): description`. **`feat` / `fix` / `docs` / `refactor` / `test` / `chore`**: Common commit types.
:::

:::exam[🏆 Final exam: Chapter 6]
**1. In team collaboration, what is the right starting point for a new feature?**
- [x] Create a new branch from the latest main
- [ ] Edit main directly and push
- [ ] Delete main and recreate it

> Explanation: Update main first, then branch from it; this way the main line is unaffected and merging is easy.

**2. Once a PR is open, what does GitHub’s “Files changed” tab show?**
- [x] The line-by-line diff of this PR
- [ ] The user’s password
- [ ] Website traffic statistics

> Explanation: “Files changed” is the diff the PR brings (similar to `git diff`), which makes reviewing easy.

**3. A branch has many small commits; you want to combine them into one. Which method should you choose?**
- [x] Squash and merge
- [ ] Create a merge commit
- [ ] Rebase and merge

> Explanation: Squash compresses all of the branch’s commits into one and then merges.

**4. What does it mean when a reviewer presses “Approve” on a PR?**
- [x] They agree to merge this PR
- [ ] They ask the author to delete the repository
- [ ] They mark it as a draft

> Explanation: Approve means the review passed; Request changes means changes are required.

**5. After receiving change requests on a PR, what should the author do?**
- [x] Edit, commit and push on the original branch; the PR updates automatically
- [ ] Close the PR and open a new one
- [ ] Delete all the history

> Explanation: Keep committing and pushing on the same branch, and both the PR content and the discussion update automatically.

**6. The PR says “This branch has conflicts that must be resolved”. What is the next step?**
- [x] Update main locally, merge or rebase it into your branch, resolve the conflicts and push
- [ ] Shut down the computer
- [ ] Delete the main branch

> Explanation: This is a merge conflict; update the branch, resolve it, and push so the PR can be merged.

**7. How do you write a keyword so that an Issue closes automatically when a PR is merged?**
- [x] `Closes #12`
- [ ] `delete 12`
- [ ] `issue=12`

> Explanation: `Closes`, `Fixes` and `Resolves` plus `#number` are the keywords that link and automatically close an Issue.

**8. Which Conventional Commits type is used for “update documentation”?**
- [x] `docs`
- [ ] `feat`
- [ ] `fix`

> Explanation: `docs` covers documentation changes; `feat` is features and `fix` is fixes.

**9. In the commit message `feat(search): add keyword filter`, what is `(search)`?**
- [x] The scope, meaning the module or area that was changed
- [ ] The author’s account name
- [ ] The branch name

> Explanation: The scope in parentheses describes the affected area (here, the search feature) and can be omitted.

**10. Which practice most improves the quality and efficiency of Code Review?**
- [x] Keep PRs small, describe them clearly, and read your own diff before sending
- [ ] Send one PR with an entire month of changes
- [ ] Leave the PR description empty and let reviewers guess

> Explanation: Small scope, a clear description, and checking it yourself first save reviewers a lot of time and make problems easier to spot.

**11. What does the “Update branch” button on GitHub do?**
- [x] Merges the latest commits from the base branch into your PR branch
- [ ] Merges your branch back into base
- [ ] Deletes the base branch

> Explanation: When base has new commits and the PR is behind, Update branch brings the latest content into your branch.
:::
