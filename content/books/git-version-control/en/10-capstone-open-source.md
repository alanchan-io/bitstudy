---
title: 'Putting It All Together: From a Personal Project to Open Source'
order: 10
level: 3
minutes: 26
summary: 'Bring the first nine chapters together in one real workflow: build a project from scratch (README, LICENSE, .gitignore), contribute a change to an open-source project (fork, upstream, pull request), and take away a team workflow and habits that last a lifetime.'
---

:::note[📌 Key points of this chapter]
The last chapter is not new knowledge. It puts the first nine chapters together into one real workflow. You will build a project from scratch, then make your first pull request to someone else's open-source project, and finally collect a workflow and habits you can use for years.
:::

## 10-1 Starting from scratch: README, LICENSE and .gitignore

A project that people are willing to use and to collaborate on needs three basic front-door files besides its code.

**1. README.md**: the project's home page. It is the first place people look to understand what the project is. Common contents include:

```markdown
# Project name

One sentence about what this project does.

### Features
- Feature one
- Feature two

### Installation
```bash
pip install -r requirements.txt
```

### Usage
```bash
python app.py
```

### License
MIT License
```

**2. LICENSE**: tells other people how they may use your work. A public project with no LICENSE is, by default, "all rights reserved" in law — nobody else may use it. The two common choices:

- **MIT**: a permissive licence. Anyone may use, modify and sell the work, as long as they keep the copyright notice.
- **GPL**: if you use or modify the work and publish it again, you must also release your version under the GPL (the "viral" clause).

**3. .gitignore**: you learned it in chapter 3. Put it in place from the start so system files, caches and secret data never enter the project.

A complete setup flow (with a small tool as the example):

```bash
cd ~
mkdir my-tool
cd my-tool
git init
# Create README.md, LICENSE, .gitignore and your program with an editor
git add .
git status
git commit -m "Initial commit: add README, LICENSE and hello script"
```

The usual message for **your first commit** is `Initial commit`. Next, create a repository on GitHub and follow the chapter 5 flow — `git remote add origin ...`, then `git push -u origin main` — and your project is live.

Keeping to the rule from chapter 2: **before committing, check `git status` and `git diff --staged`**, and in particular make sure `.env` and private keys were not committed.

:::tip[💡 Tip]
When you create a new repository on GitHub, you can tick "Add a README", "Add .gitignore template" and "Choose a license" to have it generate these three files for you. If the project already exists on your computer, you can also edit the README directly from GitHub's "Add file".
:::

:::warning[⚠️ Common mistakes]
If your README contains install commands or code blocks, wrap them in three backticks (```` ``` ````). Also be careful when choosing a licence: teams and companies often mandate one, so ask when you are unsure. This book does not give legal advice.
:::

:::example[📝 Example 1: What goes in a README?]
**Question**: Mei wrote a small Python tool that tidies up files and wants to share it on GitHub. What should her README contain at a minimum?

**Steps**:

1. First, people need to know what this is → one sentence.
2. Next, they need to know how to install and use it → installation and usage examples.
3. Finally, the licence → explain how it may be used.

**Answer**: the project name and a one-sentence description, features, installation, a usage example, and the licence.
:::

:::example[📝 Example 2: Is it okay to skip the LICENSE?]
**Question**: Hua put a project on public GitHub without adding a LICENSE. Can other people use his code?

**Steps**:

1. No LICENSE means the copyright holder keeps all rights.
2. By law, others may not use, modify or distribute it without permission.
3. So if you want to let others use it, add a LICENSE yourself (MIT, for example).

**Answer**: without an explicit licence, others cannot legally use it at will; if you want to share, add a licence file.
:::

:::quiz[🧠 Quiz 10-1]
**1. What is a project's README.md usually for?**
- [x] Explaining what the project is for, and how to install and use it
- [ ] Listing the author's national ID number
- [ ] Showing the school timetable

> Explanation: README is the project's front door: what it is, how to install it and how to use it.

**2. What is the purpose of the LICENSE file?**
- [x] To tell others how the project may be used and distributed
- [ ] To list every secret in the project
- [ ] To record the history of every commit

> Explanation: a licence states the conditions for use, modification and redistribution; without it, others cannot legally use the work.

**3. When you create a new project, what is the most common message for the first commit?**
- [x] `Initial commit`
- [ ] `asdf`
- [ ] `final final v3`

> Explanation: the first commit of a project is usually `Initial commit` or `Initial commit: add ...`.

**4. Which file should be created right at the start of a project?**
- [x] `.gitignore`
- [ ] `debug.log`
- [ ] A personal password file

> Explanation: create `.gitignore` early so system files, caches and secret files are never tracked.
:::

## 10-2 Contributing to open source: fork → clone → branch → PR

To contribute to someone else's open-source project (fixing a typo in the docs, for example), you usually do not have permission to change their repository directly. The standard approach is:

```text
 ① Press "Fork" on GitHub        → copy the project under your own account
 ② git clone your fork           → download it to your computer
 ③ Add the upstream remote       → points at the original author's repository
 ④ Branch, edit, commit          → make your changes in your own fork
 ⑤ git push to your fork
 ⑥ Open a Pull Request on the original project
```

**Step 1: Fork.** On the original project page, press "Fork" in the top-right corner. GitHub creates a repository with the same name under your account, for example `your-account/project-name`.

**Step 2: Clone your fork.**

```bash
git clone git@github.com:your-account/project-name.git
cd project-name
```

**Step 3: Add `upstream`.** `origin` points at your own fork; `upstream` points at the original author's project. With that in place you can pull the author's latest changes at any time:

```bash
git remote add upstream https://github.com/original-author/project-name.git
git remote -v
```

You should see:

```text
origin    git@github.com:your-account/project-name.git (fetch/push)
upstream  https://github.com/original-author/project-name.git (fetch/push)
```

**Step 4: Branch and edit.**

```bash
git switch -c fix/typo-in-readme
# edit the file
git add README.md
git commit -m "docs: fix typo in installation section"
```

**Step 5: Push to your fork.**

```bash
git push -u origin fix/typo-in-readme
```

**Step 6: Open a pull request.** On your forked repository's GitHub page you will see "Compare & pull request". When you open the PR, check that:

- **base repository** is the original author's project, and **base branch** is usually `main`.
- **head repository** is your fork, and **compare branch** is your `fix/typo-in-readme`.
- The PR description explains clearly "what changed, and why", following the project's contributing guide (`CONTRIBUTING.md`).

Open-source projects usually have contribution rules: read `CONTRIBUTING.md` first, discuss in an Issue before starting, follow the commit message format, and do not change too much at once. That courtesy and process help your PR get accepted much sooner.

:::tip[💡 Tip]
Before sending a PR, **sync with upstream once** (next section) and use `git log --oneline upstream/main..HEAD` to confirm your branch contains only your own change.
:::

:::warning[⚠️ Common mistakes]
Many people add only `origin` after forking and forget `upstream`. Without it you cannot get the original author's latest updates, and your PR easily conflicts or falls behind. Also, **open the PR from your own feature branch**, not from your main — your main changes as you sync with upstream and tends to drag in unrelated commits.
:::

:::example[📝 Example 1: origin versus upstream]
**Question**: After forking a project, Mei added the `upstream` remote. Which repository does `origin` point to, and which one does `upstream` point to?

**Steps**:

1. `origin` is where she cloned from — her own fork, `your-account/project-name`.
2. `upstream` is the remote she added: the original author's project.
3. Both can be used to fetch; normally she can only push to her own `origin`.

**Answer**: `origin` points at her own fork; `upstream` points at the original author's project.
:::

:::example[📝 Example 2: base and compare for a PR]
**Question**: Hua wants to open a PR on the original author's project. His branch in his fork is `fix/typo-in-readme`. What should he choose for GitHub's base and compare?

**Steps**:

1. The changes must land in the original author's project → base is that repository's `main`.
2. The change comes from Hua's fork → head/compare is his fork with `fix/typo-in-readme`.
3. The PR then shows the difference between the two sides; submit and wait for review.

**Answer**: base is the original project's `main`; compare (head) is Hua's fork branch `fix/typo-in-readme`.
:::

:::quiz[🧠 Quiz 10-2]
**1. What does the Fork action do?**
- [x] Creates a copy of the project under your own GitHub account
- [ ] Deletes the original author's project
- [ ] Merges your changes straight into the original project

> Explanation: Fork creates a copy under your account, and only then can you modify your copy.

**2. When contributing to an open-source project, where does the `upstream` remote usually point?**
- [x] The original author's project
- [ ] Your own fork
- [ ] Your own hard drive

> Explanation: `upstream` lets you fetch the latest changes from the original project; `origin` usually points at your own fork.

**3. When contributing code, where is the best place to create a branch from?**
- [x] From the latest `upstream/main`, creating a feature branch
- [ ] Directly on your own `main`, with no branch
- [ ] Forked from someone else's branch

> Explanation: sync upstream first, then open a short-lived branch, so the PR stays clean and carries no unrelated commits.

**4. Why read `CONTRIBUTING.md` before opening a PR?**
- [x] It explains the project's contribution rules, process and formatting requirements
- [ ] It is the author's personal diary
- [ ] It contains GitHub account passwords

> Explanation: each project may have its own contribution process and commit format; reading it first saves wasted work.
:::

## 10-3 Keeping your fork in sync and resolving PR conflicts

After you open a PR, the original author's `main` may receive new commits. If your PR shows conflicts or is behind, you need to bring upstream's latest content into your branch.

**Sync your own main (bring your fork up to date with the original project)**

```bash
git switch main
git fetch upstream
git merge upstream/main        # or: git rebase upstream/main
git push origin main
```

**Update the PR branch and resolve conflicts**

```bash
git switch fix/typo-in-readme
git fetch upstream
git rebase upstream/main
# If conflicts appear: edit the file → git add the file → git rebase --continue
git push --force-with-lease
```

The `--force-with-lease` in the last step is needed because rebase rewrote the branch history, so the remote branch has to be overwritten. It first checks that nobody else has pushed in the meantime, which makes it safer than `--force`. If you don't want to rewrite history you can use `git merge upstream/main` instead; that creates a merge commit and needs no force push.

**After review comments arrive**: keep editing, committing and pushing on the same branch; the PR updates automatically. Do not close the PR and open a new one, and try not to press "Update branch" and then rebase as well — that just makes the history messy.

**For a large contribution**: if the task is big, it is best to open an Issue describing your plan, explain how you intend to do it, and start after a maintainer agrees. This avoids spending a week on the work only to be told "we don't plan to add this feature".

:::tip[💡 Tip]
When a PR is stuck, first look at the bottom of the PR page for "This branch has conflicts". If it is there, use the rebase flow above; when you are done, leave a comment saying "Conflicts resolved, please take another look." Maintainers are usually glad to see you fix things proactively.
:::

:::warning[⚠️ Common mistakes]
`git push --force-with-lease` should only be used on **your own branch** (your fork, or a personal feature branch). If you are pushing straight to a shared branch with permission given by someone else, force pushing could overwrite a colleague's commits — avoid that at all costs.
:::

:::example[📝 Example 1: merge or rebase?]
**Question**: Mei's PR shows her branch is behind upstream main. She wants the PR history to stay a clean straight line, and nobody else is using this branch. Should she use merge or rebase?

**Steps**:

1. She is the only one using the branch, so nobody else is affected.
2. To keep the history a straight line → use `git rebase upstream/main`.
3. After rebasing, update the remote branch with `git push --force-with-lease`.

**Answer**: use rebase: `git fetch upstream` → `git rebase upstream/main` → `git push --force-with-lease`.
:::

:::example[📝 Example 2: Why use --force-with-lease?]
**Question**: Hua wants to force-update his PR branch. Someone suggests `git push --force`; someone else suggests `git push --force-with-lease`. What is the difference?

**Steps**:

1. `--force` overwrites the remote branch unconditionally.
2. `--force-with-lease` first checks that the remote branch is still in the state you last saw; if not, it refuses to push.
3. In a team, the latter prevents accidentally overwriting a commit someone else just pushed.

**Answer**: `--force-with-lease` is safer: it only overwrites when the remote has no newer commits from other people.
:::

:::quiz[🧠 Quiz 10-3]
**1. To update your fork's main and keep it in sync with the original project, which remote should you fetch from?**
- [x] `upstream`
- [ ] A backup on your own computer
- [ ] Your web browser's cache

> Explanation: `fetch upstream` gets the original author's latest commits; merge them into your local main, then push to origin.

**2. After a rebase, how do you update your remote branch?**
- [x] `git push --force-with-lease`
- [ ] `git push -u`
- [ ] `git push --tags`

> Explanation: rebase rewrites history, so an ordinary push is rejected; `--force-with-lease` is the safer way to force the push.

**3. After a PR receives review comments, what should you do?**
- [x] Keep editing, committing and pushing on the original branch; the PR updates automatically
- [ ] Close the PR and open a new one
- [ ] Delete the whole fork

> Explanation: updates to the original branch show up in the PR automatically, and the discussion history stays intact.

**4. For a larger feature contribution, what is the better approach?**
- [x] Describe the plan in an Issue first and start after a maintainer agrees
- [ ] Write it all, send it, and walk away if they don't accept it
- [ ] Open a new PR every day

> Explanation: discussing first confirms the direction, avoids wasted work, and respects the maintainers.
:::

## 10-4 Team workflows and habits for a lifetime

### Three common workflows

| Name | How it works | Good for |
| --- | --- | --- |
| **GitHub Flow** | Only `main`; a short-lived branch for each task, a PR, merge after review, deploy right after merging | Small teams, continuously deployed websites |
| **Git Flow** | Several long-lived branches: `main`, `develop`, `feature/*`, `release/*`, `hotfix/*` | Software with a clear release cycle |
| **Trunk-based Development** | Everyone commits straight to `main` (the trunk); branches live very briefly; unfinished features are hidden behind toggles | Mature teams that deploy often |

For a team that is just starting out, **GitHub Flow** is usually the simplest and most practical: everything is anchored on `main`, branches are short-lived, and you merge often. Consider complex branching strategies only when you face "must maintain several versions at once".

### Habits for a lifetime (take this checklist with you)

1. **`git pull` before work, `git push` after work**: keep your version in sync with everyone else's.
2. **Commit often, commit small**: each commit does one thing and tells one story.
3. **Write clear commit messages**: imperative mood, say why, and use Conventional Commits when the project expects it.
4. **Keep your hands off the main line**: do not develop directly on `main`; open a branch and open a PR.
5. **Check before pushing**: `git status` → `git diff --staged` → then commit.
6. **Never commit secrets**: let `.gitignore` block `.env` and keys; if one leaks, replace the key first.
7. **Write good .gitignore and README files**: keep the project clean and easy to understand.
8. **Delete the branch after merging**: keep the branch list tidy.
9. **Tag important releases**: `git tag -a v1.0.0 -m "..."`.
10. **When things go wrong, run `git reflog` first**: don't panic.

### Quick reference for common commands

| Goal | Command |
| --- | --- |
| Copy a remote repository | `git clone <url>` |
| Create a repository | `git init` |
| Check the status | `git status` |
| Stage changes | `git add <file>` |
| Commit | `git commit -m "message"` |
| See the differences | `git diff` / `git diff --staged` |
| See the history | `git log --oneline --graph --all` |
| Create and switch to a branch | `git switch -c <name>` |
| Merge a branch | `git merge <name>` |
| Push | `git push` |
| Fetch and merge | `git pull` |
| Stash unfinished changes | `git stash` / `git stash pop` |
| Rewrite the last commit | `git commit --amend` |
| Tidy up history | `git rebase -i HEAD~3` |
| Find the commit that broke things | `git bisect` |
| Rescue a commit | `git reflog` |
| Tag a release | `git tag -a v1.0.0 -m "message"` |

:::tip[💡 Tip]
Save this quick reference in your notes and use it for the first few weeks. You do not need to memorise every command at once — the five you use every day (`status`, `add`, `commit`, `switch`, `push`) will stick by themselves.
:::

:::warning[⚠️ Common mistakes]
Don't copy every detail of a workflow just because "the team uses it". A workflow exists to solve a problem (many versions, frequent deployment). Forcing a complicated Git Flow on a small team adds burden instead. Start with simple GitHub Flow and adjust when you hit real pain.
:::

:::example[📝 Example 1: Which workflow to choose?]
**Question**: Mei and three classmates are doing a term project together, due in a week, with no release process to speak of. Which workflow suits them?

**Steps**:

1. Few people, little time, only one version to hand in.
2. They need something simple, fast and easy to learn.
3. GitHub Flow: main as the base, each person opens a branch and a PR, merge after review.

**Answer**: GitHub Flow.
:::

:::example[📝 Example 2: Using the quick reference]
**Question**: Hua needs to do four things: (a) download someone else's project to a new computer; (b) see what is currently modified; (c) create and switch to a new branch `fix/error`; (d) push his commits to GitHub. Write the matching commands.

**Steps**:

1. Download the whole project → `git clone <url>`.
2. See modifications → `git status` (use `git diff` to see the content).
3. Create and switch to a branch → `git switch -c fix/error`.
4. Push → `git push`.

**Answer**: (a) `git clone <url>`; (b) `git status` / `git diff`; (c) `git switch -c fix/error`; (d) `git push`.
:::

:::quiz[🧠 Quiz 10-4]
**1. "A single main line, a short-lived branch for each task, a PR, merge after review" — which workflow is that?**
- [x] GitHub Flow
- [ ] Git Flow
- [ ] Trunk-based Development

> Explanation: GitHub Flow is simple, centred on main, with short-lived branches and PRs; Git Flow has several long-lived branches.

**2. Which long-lived branches does Git Flow have that GitHub Flow doesn't?**
- [x] `develop`, `release/*`, `hotfix/*` and so on
- [ ] `README` and `LICENSE`
- [ ] `origin` and `upstream`

> Explanation: Git Flow uses develop as its integration line, with release and hotfix branches for releases and emergency fixes.

**3. Which of these is a lifelong habit the book stresses?**
- [x] Pull before work, push after work, and commit often in small pieces
- [ ] Commit passwords so colleagues can use them
- [ ] Delete and rebuild main every time

> Explanation: staying in sync, committing in small steps and never committing secrets are the habits that pay off longest.

**4. What is characteristic of Trunk-based Development?**
- [x] Everyone commits to the trunk frequently; branches are extremely short-lived; unfinished features are controlled by toggles
- [ ] Every feature gets a branch that lives for months
- [ ] It does not use version control

> Explanation: trunk-based development stresses short integration cycles to reduce divergence; it needs solid automated tests alongside.
:::

:::try[🧪 Try it]
This is a complete wrap-up exercise:

1. Use `mkdir` and `git init` to create a new project `my-portfolio` from scratch, create `README.md`, `LICENSE` (the MIT text is easy to find online) and `.gitignore`, and make your first commit.
2. Push it to GitHub and confirm the page displays correctly.
3. On GitHub, find a small typo you could fix (in documentation, for example). Follow 10-2: Fork → clone → add `upstream` → branch → edit → push → open a PR.
4. Use `git remote -v` to confirm both `origin` and `upstream` are correct.
5. If your PR shows a conflict or is behind, follow the steps in 10-3 with `rebase upstream/main`, and update with `git push --force-with-lease`.
:::

:::challenge[🔥 Challenge]
1. In your own project, create a branch `feature/tagline`, add a tagline to the README, open a PR, ask a friend (or yourself) to write a review comment, then merge after the fix.
2. Following the style of `CONTRIBUTING.md`, write your own contributing guide and put it at `.github/CONTRIBUTING.md`, committing with the `docs:` prefix.
3. Produce the history graph of your whole practice project with `git log --oneline --graph --all --decorate`. Take a screenshot or save it as a keepsake — you have gone all the way from `git init` to collaborating with the open-source community!
:::

:::key[🔑 Key terms]
**Fork**: making a copy of someone else's repository under your own GitHub account. **upstream**: the remote alias that points at the original project. **GitHub Flow**: a simple workflow centred on main, with short-lived branches and PRs. **Git Flow**: a workflow with several long-lived branches such as develop, release and hotfix. **Trunk-based Development**: integrating directly into the trunk frequently. **CONTRIBUTING.md**: the guide a project gives its contributors. **`--force-with-lease`**: the safer form of force push. **`Initial commit`**: the usual message for a project's first commit. **README.md**: the project's front page. **LICENSE**: the project's licence terms.
:::

:::exam[🏆 Final exam: Chapter 10]
**1. Which file should you add so that other people may use your public project?**
- [x] LICENSE
- [ ] `.gitattributes`
- [ ] `debug.log`

> Explanation: without a LICENSE all rights are reserved; adding a licence file is what explicitly lets others use and modify it.

**2. After forking, where does your own repository live?**
- [x] Under your GitHub account
- [ ] On the original author's hard drive
- [ ] In your web browser's cache

> Explanation: a fork is a copy under your own account that you can push to freely; getting the change back into the original project goes through a PR.

**3. To pull the original project's latest commits onto your computer, which remote should you fetch from?**
- [x] `upstream`
- [ ] `origin` (your own fork)
- [ ] A server in any country

> Explanation: `upstream` points at the original author's project; `origin` points at your own fork.

**4. Your PR branch is behind upstream/main, you are the only one using it, and you want a straight-line history. What do you recommend?**
- [x] `git fetch upstream` → `git rebase upstream/main` → `git push --force-with-lease`
- [ ] Delete the fork and start again
- [ ] `git push --force` to upstream/main

> Explanation: rebase replays your branch on the latest upstream; updating the remote branch needs force-with-lease.

**5. Why are contributors encouraged to open an Issue and discuss before starting?**
- [x] It confirms the direction and requirements, avoids wasted work, and respects the maintainers
- [ ] That way you don't need to commit
- [ ] It is a rule GitHub enforces

> Explanation: discussing a large contribution first saves everyone's time; it is the most basic and most important courtesy in collaboration.

**6. Which workflow suits a small team that is just starting out?**
- [x] GitHub Flow
- [ ] No process at all
- [ ] A branch lasting more than a month for every feature

> Explanation: GitHub Flow is simple and clear — main plus short-lived branches and PRs — and fits a team taking its first steps.

**7. What is the `hotfix/*` branch in Git Flow for?**
- [x] Emergency fixes to a released version
- [ ] Storing users' passwords
- [ ] Adding a project's home page description

> Explanation: a hotfix branch is cut from the released main, and after the fix is merged back into main and develop.

**8. Why is `git push --force-with-lease` safer than `--force`?**
- [x] It checks that the remote has no new commits from anyone else before overwriting
- [ ] It automatically backs up all files
- [ ] It makes the branch read-only

> Explanation: force-with-lease compares the remote tracking state, so it doesn't overwrite someone else's new commits.

**9. In the new project `my-tool`, which sequence is correct?**
- [x] Create the folder → `git init` → create README etc. → `git add .` → `git commit`
- [ ] `git commit` → `git init` → create the folder
- [ ] `git push` → create README → `git init`

> Explanation: initialise first, create files, then add and commit; remote and push come after that.

**10. Which statement about Trunk-based Development is correct?**
- [x] Branches live briefly and integration is frequent; automated tests and feature toggles keep quality up
- [ ] Every feature needs a branch that lives for six months
- [ ] It needs no commit history

> Explanation: trunk-based development stresses high-frequency integration in small batches, backed by automated checks.

**11. Which sentence best sums up the core of this book?**
- [x] Small commits, frequent sync, clear messages, and recovery tools that make you unafraid to fail
- [ ] Change a hundred files and commit once
- [ ] Commit passwords and keys together so others can use them

> Explanation: the value of Git is that it lets you change and collaborate safely — and that has been the theme of this book from start to finish.
:::
