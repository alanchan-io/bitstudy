---
title: 'Fork, Clone & Local Setup'
order: 3
level: 2
minutes: 20
summary: 'Fork a project on GitHub, clone it locally, configure upstream and origin and sync upstream updates, create an isolated branch, install dependencies and run the project, then troubleshoot common environment and permission problems.'
---

:::note[📌 Chapter Overview]
Once you have picked an issue, the next step is to move the project safely onto your own machine. Following the path "Fork → Clone → configure remotes → sync upstream → create a branch → run it", this chapter explains the roles of the three repositories (upstream, your fork, local), how `origin` and `upstream` keep them in sync, how to work on a branch without polluting `main`, and finally how to troubleshoot permissions, dependencies and versions methodically.
:::

## 3-1 Forks and the Upstream Repository

Pressing **Fork** on GitHub creates a complete repository copy **under your own account**. It copies the code, commit history, branches and tags, but not the original project's Issues, Pull Requests, Actions history, stars or Discussions — those are community interaction state, not Git data itself. After forking you have full administrative control over your copy and can create branches, commit and push freely; you still have no direct write access to the original project (unless invited as a collaborator).

The original author's repository is called the **upstream repository**; it is the authoritative version of the project. Contributors worldwide keep sending fixes upstream, so your fork gradually falls behind. Understanding the relationship between **upstream → your fork → local** is the foundation of the whole collaboration workflow:

| Role | Location | Who can push directly | Role in the workflow |
| --- | --- | --- | --- |
| Upstream | Original author's or organisation's account | Maintainers and invited collaborators | Authoritative version; target of Pull Requests |
| Your fork (`origin`) | Your personal account | Only you | Working copy; source of Pull Requests |
| Local repository | Your computer | Only you | Where you actually edit code and run tests |

The data flows forward and then feeds back through a Pull Request: **fetch new upstream commits to your local machine first, push local changes to your fork, then open a Pull Request from your fork to upstream**. Crucially, upstream and your fork **do not sync automatically**; staying aligned requires going through your local machine or clicking "Sync fork" on GitHub's fork page.

Before forking, spend a few minutes checking the project's health: when was the last commit, is there a `CONTRIBUTING.md`, is the licence clear, are issues and PRs getting replies? An active, beginner-friendly project makes your first contribution far smoother.

| Check | Why it matters |
| --- | --- |
| Last commit date | Long silence may mean maintenance stopped and PRs go unreviewed |
| `CONTRIBUTING.md` | Explains environment requirements, branch and commit conventions, saving detours |
| `LICENSE` | Governs how code may be used and shared; avoid projects with no licence |
| Issue and PR replies | Shows whether maintainers are active and welcoming to newcomers |
| Existing fork | One account normally keeps a single fork of a project; forking twice gains nothing |

Finally, distinguish two often-confused terms: **Fork happens in the cloud, Clone happens on your machine**. A Fork creates a server-side copy on GitHub; a Clone downloads a remote repository to your disk. You need both, but they solve different problems.

:::tip[💡 Tip]
Soon after forking, register the upstream repository as a second remote (`upstream`, covered next). You can also use the "Sync fork" button on GitHub's fork page, but learning the commands lets you control exactly when and how synchronisation happens.
:::

:::warning[⚠️ Common mistakes]
The two biggest misconceptions are "my fork automatically follows upstream updates" and "after editing I can push straight to the original project". A fork is a snapshot at that moment; new upstream commits do not appear in your copy by themselves, and pushing without write access is simply rejected. The correct path is sync locally, push to your fork, then open a Pull Request.
:::

:::example[📝 Example 1: Identifying the three repositories]
**Question**: Ana sees `alanchan-io/bitstudy` on GitHub, presses Fork to get `xiaonan/bitstudy`, and downloads it to `~/projects/bitstudy` on her computer. Identify which is upstream, origin and local, and say where she should push after editing.

**Steps**:

1. `alanchan-io/bitstudy` is the original author's repository — upstream.
2. `xiaonan/bitstudy` is the copy under Ana's account — `origin` from her local machine's point of view.
3. `~/projects/bitstudy` lives on her disk — the local repository.
4. Push must target a remote she can write to: `xiaonan/bitstudy` (`origin`).

**Answer**: Upstream is `alanchan-io/bitstudy`, origin is `xiaonan/bitstudy`, local is `~/projects/bitstudy`. Ana pushes her changes to origin and then opens a Pull Request from origin to upstream; pushing directly to upstream is both unauthorised and outside the collaboration workflow.
:::

:::example[📝 Example 2: Should you check before forking?]
**Question**: Hua finds a project that looks suitable, but its last commit was over a year ago, it has no `LICENSE`, and nobody replies to issues. He asks, "I'm just forking to play around — can I start anyway?" Give advice with reasons.

**Steps**:

1. Check activity: no commits for over a year suggests maintainers are no longer reviewing PRs.
2. Check licence: without a `LICENSE`, all rights are reserved by default, making contribution and reuse legally doubtful.
3. Check replies: unanswered issues mean help is unlikely when you get stuck.
4. Weigh it: before investing time, pick an active project with a clear licence, or politely ask in an issue whether maintenance has stopped.

**Answer**: Do not invest directly. A few dormant projects do revive, but the risk is too high for a first contribution. Prefer a project updated in the past few months with `CONTRIBUTING.md`, `LICENSE` and responsive maintainers, so your effort lands where it can be reviewed and merged.
:::

:::quiz[🧠 Quiz 3-1]
**1. What do you get after pressing Fork on GitHub?**
- [x] A repository copy under your own account that you can push to freely
- [ ] Co-maintainer permission on the original project
- [ ] A working directory downloaded to your disk

> Explanation: Fork creates a cloud copy under your account including code and history; it grants no write access upstream and is not the same as a local Clone.

**2. Which statement about upstream and your fork is correct?**
- [x] When upstream gets new commits, your fork does not update automatically; you must sync actively
- [ ] The two stay identical automatically
- [ ] Upstream issues and stars are also copied into the fork

> Explanation: A fork is a snapshot in time; sync manually via your local machine or GitHub's "Sync fork". Community state such as issues, PRs and stars is not copied.

**3. What is the correct path for sending a fix back to the original project?**
- [x] Push to your own fork, then open a Pull Request from the fork to the original project
- [ ] Push directly to the upstream `main` branch
- [ ] Just commit locally and the original project will be notified

> Explanation: Contributors usually lack upstream write access; push to your fork and request a merge via PR. Local commits do not notify anyone automatically.
:::

## 3-2 Clone, Remotes and Syncing Upstream

**Clone** downloads a remote repository completely to your machine, including the working directory and the full history inside `.git`. One critical detail: **the URL passed to `git clone` should point to your own fork, not upstream**. If you accidentally clone upstream, local reads work fine, but later pushes fail for lack of permission.

After cloning, Git automatically registers the clone source as the remote named **`origin`**. For a contributor, `origin` is your fork; next you manually add a second remote named `upstream` pointing to the original project. With both aliases in place, your local machine can fetch the latest upstream progress while pushing results back to your own fork.

| Command | Purpose |
| --- | --- |
| `git remote -v` | List all remote names and fetch/push URLs |
| `git remote add upstream <URL>` | Add a remote alias pointing at upstream |
| `git remote set-url origin <URL>` | Fix the URL `origin` points to (e.g. after cloning the wrong repo) |
| `git fetch upstream` | Download upstream commits and branches without touching the working directory |
| `git merge upstream/main` | Merge the fetched upstream main into the current branch |
| `git pull --rebase upstream main` | Fetch upstream and replay your commits on top of the latest progress |
| `git branch -vv` | Show each branch's tracking remote and ahead/behind status |

The standard sync sequence is: **`git fetch upstream` to download new objects, check the current branch, merge or rebase, then `git push origin main`**. `fetch` only updates remote-tracking branches such as `upstream/main` and never touches your files, so it is very safe. By contrast, `git pull` means "fetch plus automatic merge", which can create unexpected merge commits when the working directory is not clean.

The commands below demonstrate the full flow from cloning and registering `upstream` to syncing `main` (replace `YOUR-NAME`, `ORG` and `PROJECT` with real names):

```bash
# Clone your fork, not the upstream repository
git clone https://github.com/YOUR-NAME/PROJECT.git
cd PROJECT

# Register the upstream repository for future syncs
git remote add upstream https://github.com/ORG/PROJECT.git
git remote -v

# Fetch upstream updates and bring main up to date
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

Timing matters too: **sync `main` before starting a new branch and before opening a Pull Request**. If upstream merged someone else's change in the meantime, syncing early builds your branch on the latest base and greatly reduces merge conflicts.

| Action | Modifies working directory? | Typical use |
| --- | --- | --- |
| `git fetch upstream` | No | Inspect what upstream has before deciding how to handle it |
| `git merge upstream/main` | Yes (creates a merge commit) | Both sides changed; preserve both histories |
| `git pull --rebase upstream main` | Yes (replays local commits) | Local commits are unpushed and you want linear history |
| `git push origin main` | No (updates remote) | Push the synced main back to your fork |

:::tip[💡 Tip]
Run `git remote -v` often to confirm `origin` points to you and `upstream` points to the official repo. If you cloned upstream by mistake, do not delete and start over: run `git remote set-url origin https://github.com/YOUR-NAME/PROJECT.git` and then add `upstream`.
:::

:::warning[⚠️ Common mistakes]
Do not edit files directly on `main` and submit them as a PR, and do not run `git pull` or `git merge` against upstream while uncommitted changes exist. The first makes your main branch diverge and hard to sync later; the second can trigger non-fast-forward conflicts or drag mixed changes into a merge. Check `git status` to confirm a clean working directory before creating a separate branch.
:::

:::example[📝 Example 1: Detecting a wrong clone from git remote -v]
**Question**: After following a tutorial, Hua runs `git remote -v` and sees:

```text
origin  https://github.com/ORG/PROJECT.git (fetch)
origin  https://github.com/ORG/PROJECT.git (push)
```

He intends to push after editing. What will happen, and how should he fix it?

**Steps**:

1. There is only `origin`, and it points to `ORG/PROJECT` — upstream, not Hua's fork.
2. Hua has no write access to `ORG/PROJECT`, so pushing will fail with `Permission denied`.
3. Run `git remote set-url origin https://github.com/XIAOHUA/PROJECT.git` to point at his fork.
4. Run `git remote add upstream https://github.com/ORG/PROJECT.git` to register the official repo as upstream.

**Answer**: He cloned upstream instead of his fork, so pushing will be rejected. Fix `origin` to his fork, add `upstream` pointing to `ORG/PROJECT`, then verify both with `git remote -v`.
:::

:::example[📝 Example 2: Syncing upstream safely before a PR]
**Question**: Ana synced `main` two days ago and is about to open a PR today. After `git fetch upstream`, she sees `upstream/main` has 3 new commits while her local `main` has no local changes. Write the most appropriate sync steps.

**Steps**:

1. Confirm a clean working directory: `git status`.
2. Switch to main: `git checkout main`.
3. Upstream is already fetched, so merge directly (a fast-forward merge with no merge commit): `git merge upstream/main`.
4. Push the updated main back to her fork: `git push origin main`.
5. Create the working branch from the latest main afterwards.

**Answer**: Run `git status`, `git checkout main`, `git merge upstream/main`, `git push origin main` in order. With no local commits on `main`, the merge is a clean fast-forward; creating the topic branch afterwards avoids conflicts from developing on an outdated base.
:::

:::quiz[🧠 Quiz 3-2]
**1. When cloning an open-source project, what should the `git clone` URL point to?**
- [x] Your own fork
- [ ] The upstream repository
- [ ] Another contributor's local folder

> Explanation: Cloning your fork makes `origin` point to a remote you can push to; cloning upstream is readable but cannot be pushed to.

**2. What is the key difference between `git fetch upstream` and `git pull`?**
- [x] `fetch` only downloads updates without changing the working directory; `pull` also merges automatically
- [ ] `fetch` pushes to origin automatically; `pull` does not
- [ ] They are identical, just spelled differently

> Explanation: `fetch` safely brings new objects in for inspection before you choose how to merge; `pull` fetches and merges, which can cause surprises on a dirty working directory.

**3. How should remotes be configured to both fetch upstream updates and push your own changes?**
- [x] `origin` points to your fork, `upstream` points to the original project
- [ ] Both remotes point to the original project
- [ ] Only one `origin` remote is needed; no `upstream`

> Explanation: `origin` is created by clone and points to your fork for pushing; `upstream` is added manually for fetching and syncing.
:::

## 3-3 Creating a Branch and Running the Project

With a clean `main` synced to upstream, create an **isolated branch** for this issue. A branch is like a parallel timeline: any edits, commits or failed experiments on it do not affect `main` or other tasks. Once verified, open a Pull Request from that branch so reviewers see a clean, focused diff.

Choose short, descriptive branch names; a common convention uses a type prefix plus the issue number when helpful:

| Prefix | When to use | Example |
| --- | --- | --- |
| `fix/` | Bug, typo or wrong behaviour | `fix/issue-42-typo` |
| `feat/` | New feature | `feat/add-search-filter` |
| `docs/` | Docs, tutorials or translation | `docs/update-readme` |
| `test/` | Adding or adjusting tests | `test/parser-edge-cases` |
| `chore/` | Build config, dependency bumps, housekeeping | `chore/bump-deps` |

After creating the branch, the next hurdle is **getting the project running locally**. On first contact, do not rush to edit: read the "Getting Started / Development" section of `README.md` and the environment requirements in `CONTRIBUTING.md`, check the required language version and tools, then install dependencies, configure environment variables and run the tests in order.

| Config file | What it tells you |
| --- | --- |
| `README.md` | Purpose, install and startup steps, basic usage |
| `CONTRIBUTING.md` | Dev environment, branch and commit rules, test commands |
| `package.json` | Node.js scripts, dependencies and required Node version |
| `pyproject.toml` / `requirements.txt` | Python dependencies and dev tools |
| `.env.example` | Which environment variables you need; copy to `.env` and fill local values |
| `.gitignore` | Files excluded from version control (e.g. `node_modules`, `.env`) |
| `.nvmrc` / `.python-version` | Recommended language version, aligned with nvm or pyenv |

Take BitStudy's own repository as an example: it uses Node.js and Astro — run `npm install` for dependencies, `npm run dev` to start the local server (by default `http://localhost:4321`), and `python scripts/validate-content.py` to check lesson content. Different projects use different commands; the key is **follow the project's documentation instead of guessing from memory**.

The commands below show creating a topic branch from a synced main, installing dependencies and running checks and the dev server (adapt them to the project's `README.md`):

```bash
# Create a topic branch from an up-to-date main
git checkout main
git pull --rebase upstream main
git checkout -b fix/readme-typo

# Install dependencies and run the project's checks
npm install
npm test
npm run dev
```

If the project provides `.env.example`, copy it to `.env` and fill in local settings; `.env` is usually listed in `.gitignore` and holds API keys or database passwords, so it must never be committed. To match CI, use the same language version and test commands as `CONTRIBUTING.md`; only continue editing once all local checks pass.

:::tip[💡 Tip]
Include the issue number in the branch name (e.g. `fix/issue-42-typo`) so it is easy to cross-reference discussions, follow-ups and PR descriptions. If you need to switch tasks mid-way, commit or stash and `git checkout main`; switching back later resumes seamlessly.
:::

:::warning[⚠️ Common mistakes]
Committing `.env`, API tokens, `node_modules` or build output is one of the most common beginner errors. If you accidentally commit a secret, **deleting the file is not enough** because it remains in commit history; rotate the credential at the service provider immediately and follow the project's process for cleaning history.
:::

:::example[📝 Example 1: Creating a branch for a README typo fix]
**Question**: Ana claimed an issue to "fix a typo in the README" and has finished forking, cloning and syncing. Write her complete steps from creating a branch to confirming the project runs locally.

**Steps**:

1. Switch to the synced `main`: `git checkout main`.
2. Create and switch to a new branch: `git checkout -b fix/issue-42-typo`.
3. Install dependencies per README: `npm install`.
4. Run tests to confirm a green starting point: `npm test`.
5. Start the dev server and check `http://localhost:4321`: `npm run dev`.

**Answer**: Confirm main is up to date, run `git checkout -b fix/issue-42-typo`, then `npm install`, `npm test`, `npm run dev`. Getting a clean baseline running before editing ensures any later error comes from your change rather than an existing environment problem.
:::

:::example[📝 Example 2: Reading an unfamiliar project's config files]
**Question**: Hua clones a Python project for the first time and finds `README.md`, `pyproject.toml`, `.env.example` and `.gitignore`, but no `package.json`. How should he install and configure it?

**Steps**:

1. Read `README.md` and `CONTRIBUTING.md` for the recommended Python version and install command.
2. Seeing `pyproject.toml` instead of `package.json` identifies a Python project using `pip` or `uv`, not `npm`.
3. Copy `.env.example` to `.env` and fill in required local variables.
4. Confirm `.gitignore` ignores `.env`, then run the documented tests (e.g. `pytest`).

**Answer**: This is Python, not Node.js. Follow `README.md` to install with `pip install -e ".[dev]"` (or the documented method), copy `.env.example` to `.env` and check it is ignored, then run `pytest`. With different ecosystems always trust the project's config files and docs rather than a fixed template.
:::

:::quiz[🧠 Quiz 3-3]
**1. Why create an isolated branch for each issue instead of editing `main` directly?**
- [x] It isolates changes, keeps main aligned with upstream, and makes the PR show only this task's diff
- [ ] Because Git forbids commits on main
- [ ] Because branches automatically pass CI checks

> Explanation: Branches separate work from the main line, allow parallel issues, keep main synchronisable, and make PR diffs clear and controllable.

**2. What is the correct way to handle a `.env.example` file?**
- [x] Copy it to `.env`, fill in local settings, and ensure `.env` is ignored by `.gitignore`
- [ ] Rename it to `.env` and commit it
- [ ] Put real API keys into `.env.example` and commit

> Explanation: `.env.example` is a template of variable names; actual values belong in a local, uncommitted `.env` to prevent leaking secrets.

**3. What is the most reliable first step with an unfamiliar project?**
- [x] Read `README.md` and `CONTRIBUTING.md`, then install dependencies and run tests as documented
- [ ] Try `npm install` and `npm run dev` blindly
- [ ] Change a random line to see whether it breaks

> Explanation: Every project differs in language, version and commands; reading the docs first lets you set up with the right tools and versions.
:::

## 3-4 Troubleshooting Common Environment Problems

Even when you follow the docs, first-time setup can hit permission, version or dependency issues. The key is not memorising every error message but **following a stable order**: read the full error first, then check layer by layer — **location → version → dependencies → configuration → permissions**. Most problems can be located this way.

| Symptom or error | Likely cause | Diagnostic command | Direction to fix |
| --- | --- | --- | --- |
| `Permission denied (publickey)` | SSH key not set up or not added to GitHub | `ssh -T git@github.com` | Configure an SSH key and add it to GitHub, or use an HTTPS URL |
| `remote: Permission to ORG/PROJECT denied` | Pushed to upstream, or cloned the wrong URL | `git remote -v` | Confirm `origin` is your fork and push to `origin` |
| `fatal: not a git repository` | Not in the project root | `pwd`, `ls -a` | `cd` into the directory containing `.git` |
| `command not found: npm` / `node` | Runtime missing or PATH not set | `node -v`, `npm -v` | Install the right version, manage with nvm, or reopen the terminal |
| `Cannot find module` / `ModuleNotFoundError` | Dependencies missing or version mismatch | `npm install` / `pip install -e ".[dev]"` | Reinstall in the project root per docs; clear cache if needed |
| `failed to push some refs` | Remote has commits your local lacks | `git fetch upstream`, `git status` | Sync and rebase/merge, then push again |
| `CONFLICT (content)` | Same lines edited on both sides | `git status` | Resolve manually, remove conflict markers, then add and commit |
| Local tests pass but CI is red | Language version, OS difference or missing committed file | `git status`, `node -v` | Align with CI config and commit any missing files |

Before asking for help, collect diagnostics with the commands below — it helps you find clues faster and lets others see the situation at a glance:

```bash
# Gather diagnostics before asking for help
pwd
git status
git remote -v
git log --oneline -5
node -v
npm -v

# Test SSH authentication to GitHub
ssh -T git@github.com
```

When asking an open-source community, **providing complete information is a courtesy** and directly affects how quickly you get help. Instead of "it doesn't run", paste "the exact command, the full error message, OS and tool versions, and what you already tried". Also check that the output contains no token, password or private `.env` value, and redact anything sensitive before posting.

| Information to include | Example |
| --- | --- |
| Exact command | `git push origin main` |
| Full error text (not just one line) | `remote: Permission to ORG/PROJECT.git denied to xiaohua` |
| OS and versions | Windows 11, Node.js 22.11, Git 2.47 |
| Steps already tried | Checked `git remote -v`; origin points to my fork |
| Relevant config or branch state | Output of `git status` and `git branch -vv` |

:::tip[💡 Tip]
Build the reflex of running `git status` first. The most common beginner confusions — wrong directory, wrong branch, uncommitted changes, untracked files — are almost all visible immediately in that one command, far more effectively than reinstalling the environment.
:::

:::warning[⚠️ Common mistakes]
Pasting terminal output into a public issue without checking for access tokens, private URLs or `.env` contents can leak secrets. Another common error is retrying the same command repeatedly without reading the error: stopping to understand the first line usually resolves it faster than five more attempts.
:::

:::example[📝 Example 1: Troubleshooting Permission denied (publickey)]
**Question**: Ana runs `git clone git@github.com:XIAOHUA/PROJECT.git` and gets `Permission denied (publickey)`. Write her diagnostic and resolution steps in order.

**Steps**:

1. Confirm it is an SSH authentication issue: `ssh -T git@github.com`; if it still fails, your local key is not accepted by GitHub.
2. Check for an existing local key: `ls ~/.ssh`; if none, generate one with `ssh-keygen -t ed25519`.
3. Add the public key (`~/.ssh/id_ed25519.pub`) to SSH keys in GitHub account settings.
4. Run `ssh -T git@github.com` again to confirm the welcome message, then retry the clone.
5. If SSH is inconvenient for now, clone via HTTPS and set up a personal access token as GitHub documents.

**Answer**: The SSH key is missing or not registered on GitHub. Check, add the public key, and re-verify the connection; alternatively switch to HTTPS with credentials. The point is to read the error type (`publickey`) first rather than assuming the repository URL is wrong.
:::

:::example[📝 Example 2: Local tests pass but CI is red]
**Question**: Hua's local `npm test` all pass, but CI fails at the test step after he opens a PR. How can he find the cause methodically?

**Steps**:

1. Read the CI error log to see whether install, type check, lint or tests failed.
2. Use `git status` and `git diff` to check whether a file was forgotten in the commit (e.g. a new test or config).
3. Compare versions: check the Node.js version in CI config (e.g. `.github/workflows/ci.yml`) against local `node -v`.
4. Compare OS and environment variables; use `nvm use` to match CI's version and rerun if needed.
5. Reproduce the failure locally, fix it, and push only after it passes again.

**Answer**: First locate the failing stage in the CI log, then check "missing committed file → language version mismatch → OS or environment differences". The usual culprits are different Node.js versions locally and in CI, or forgetting `git add` on a new file. Align the environment and reproduce the red light before fixing, rather than pushing repeatedly and hoping.
:::

:::quiz[🧠 Quiz 3-4]
**1. When `Permission denied (publickey)` appears, which command is best to confirm the issue first?**
- [x] `ssh -T git@github.com`
- [ ] `git log --oneline`
- [ ] `npm install`

> Explanation: This error relates to SSH authentication; `ssh -T git@github.com` directly tests whether your local key is accepted, distinguishing key problems from URL problems.

**2. What is the most likely cause of `remote: Permission to ORG/PROJECT denied`?**
- [x] Trying to push to upstream without write access, or `origin` points to upstream
- [ ] Insufficient local disk space
- [ ] The branch name is too long

> Explanation: This permission denial means the remote you are pushing to is not your fork; verify `origin` with `git remote -v` and push to your fork.

**3. What should you do before pasting an error message into a public issue?**
- [x] Check and redact tokens, passwords and private environment variables in the output
- [ ] Paste the entire `.env` file to help others analyse
- [ ] Post only a short summary without the original error text

> Explanation: Publishing secrets creates a leak risk; redact them while still including the full error and environment details so helpers can diagnose effectively.
:::

:::try[🧪 Try It]
Pick an open-source project you are genuinely interested in and walk through the whole cycle: press Fork → copy your fork's URL and run `git clone` → add the `upstream` remote → verify both with `git remote -v` → create a `docs/` or `fix/` branch from synced `main` → install dependencies and run the tests per `README.md`. Record the `git remote -v` output and test results as your baseline for future PRs.
:::

:::challenge[🔥 Challenge]
Simulate an "upstream moved ahead" scenario: make a small, main-safe commit on your branch, switch back to `main`, run `git fetch upstream` to see whether `upstream/main` advanced, and compare the history graphs of `git merge` and `git pull --rebase` (use `git log --oneline --graph`). Then deliberately reproduce a local environment error (e.g. run `git status` in a nonexistent directory, or push with the wrong remote), and without looking at the answers, diagnose it in order — location → version → dependencies → configuration → permissions — writing down your reasoning.
:::

:::key[🔑 Key Terms]
**Fork**: a remote repository copy under your own account on GitHub. **Upstream repository**: the authoritative original project, target of Pull Requests. **Origin**: the remote alias created by clone, pointing to your fork for a contributor. **Clone**: downloading a remote repository locally with the working tree and full history. **Remote**: an alias for a remote repository recorded locally. **Fetch**: download remote updates without changing the working directory. **Pull**: fetch plus automatic merge. **Rebase**: replay local commits on top of another branch's latest progress. **Branch**: an isolated line of development. **Dependency**: an external library required by the project. **`.env.example` / `.env`**: environment variable template and local actual settings file. **SSH key**: key-pair authentication with GitHub. **Non-fast-forward**: the remote has commits your local lacks, so you must sync before pushing.
:::

:::exam[🏆 Exam: Chapter 3]
**1. Which statement about Fork is correct?**
- [x] It creates a remote copy under your account containing code and history
- [ ] It automatically grants push permission to the original project
- [ ] It also copies the original project's issues and stars

> Explanation: A fork is a cloud copy with code and commit history; it grants no upstream write access and does not copy community state such as issues, PRs or stars.

**2. What is the correct route for changes to get back to upstream from upstream, your fork and local?**
- [x] Push from local to your fork, then open a Pull Request from the fork to upstream
- [ ] Push directly from local to upstream
- [ ] Your fork automatically syncs commits to upstream

> Explanation: Forks and upstream do not auto-sync; contributors push to their fork and request a merge through a Pull Request.

**3. Which repository should `git clone` point to so your own changes can be pushed?**
- [x] Your own fork
- [ ] The upstream repository
- [ ] Any collaborator's local folder

> Explanation: Cloning your fork makes `origin` a writable remote; cloning upstream causes later pushes to be rejected.

**4. How are remote aliases normally set up to both fetch upstream updates and push your own work?**
- [x] `origin` points to your fork, `upstream` points to the original project
- [ ] `origin` points to the original project, `upstream` points to your fork
- [ ] One remote pointing to the original project is enough

> Explanation: `origin` is created automatically by clone for pushing to your fork; `upstream` is added manually for fetching and syncing.

**5. Which command only downloads upstream updates without changing the current working directory?**
- [x] `git fetch upstream`
- [ ] `git pull upstream main`
- [ ] `git merge upstream/main`

> Explanation: `fetch` only updates remote-tracking branches and is safe; `pull` and `merge` both modify the current branch and working directory.

**6. If you accidentally cloned upstream, what is the simplest remedy?**
- [x] Use `git remote set-url origin` to point to your fork, then add `upstream`
- [ ] Delete your disk and reinstall the OS
- [ ] Change the upstream repository's URL

> Explanation: Remote aliases are just configuration; update `origin` and add `upstream` — no need to start over.

**7. Why sync `main` before opening a Pull Request?**
- [x] So your change builds on the latest upstream progress, reducing merge conflicts
- [ ] So CI skips tests automatically
- [ ] Because Git forbids branching from an old main

> Explanation: Syncing early avoids developing on stale code and lowers the chance of conflicts with other merged changes.

**8. What is the main benefit of an isolated branch for an issue?**
- [x] Isolates changes, keeps main aligned with upstream, and focuses the PR diff
- [ ] Branches merge into upstream automatically
- [ ] Branches replace tests

> Explanation: Branches keep tasks independent, keep main clean and synchronisable, and let reviewers see exactly what changed.

**9. A project provides `.env.example`. Which practice is safe?**
- [x] Copy to `.env`, fill in local values, and confirm `.env` is in `.gitignore`
- [ ] Put real keys in `.env.example` and commit
- [ ] Force-add `.env` to version control for team sharing

> Explanation: `.env.example` holds variable names only; real secrets stay in a local, uncommitted `.env`. Committed secrets must be rotated immediately.

**10. Local tests pass but CI is red. What is the most reasonable first step?**
- [x] Read the CI error log to locate the failing stage, then check missing committed files and version differences
- [ ] Re-push repeatedly without looking, hoping for luck
- [ ] Disable CI checks

> Explanation: The log tells you whether install, lint or tests failed; compare `git status`, language versions and OS differences to fix with evidence.
:::
