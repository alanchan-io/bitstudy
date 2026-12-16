---
title: 'Automation and Beyond: Hooks, GitHub Actions, Large Files and Secret Safety'
order: 9
level: 3
minutes: 25
summary: 'Use Git hooks to run checks before every commit, GitHub Actions to run tests in the cloud, Git LFS and submodules to handle large files and external projects, and learn how to keep secrets out of GitHub.'
---

:::note[📌 Key points of this chapter]
So far, every action has been something you run by hand. This chapter looks at how Git becomes *automatic*: **hooks** check your work before a commit, and **GitHub Actions** run tests in the cloud on every push. You will also meet **Git LFS** and **submodules** for large files and external projects, and finish with the most important safety habit of all — never letting passwords or keys into version control.
:::

## 9-1 Git hooks: scripts that run at the right moment

A **hook** is a script placed in `.git/hooks/` that Git runs automatically when a particular event happens. Common hooks:

| Hook | When it runs | Typical use |
| --- | --- | --- |
| `pre-commit` | Before `git commit` | Run checks and block the commit if something is wrong |
| `commit-msg` | After the commit message is written | Check whether the message format follows convention |
| `pre-push` | Before `git push` | Run the tests before pushing |
| `post-commit` | After a commit finishes | Notifications, logging, and so on |

For example, to stop yourself from accidentally committing a file containing `API_KEY`, create `.git/hooks/pre-commit`:

```bash
#!/bin/sh
if grep -rn "API_KEY=" --include="*.py" .; then
  echo "Error: API_KEY found in your files. Remove it before committing."
  exit 1
fi
exit 0
```

`exit 1` (a non-zero code) means failure, so Git stops the commit. On macOS and Linux you also need to make the script executable:

```bash
chmod +x .git/hooks/pre-commit
```

On Windows, the Git Bash that ships with Git for Windows can run shell scripts too. Files inside `.git/hooks/` **are not tracked by version control**, so you cannot share them with teammates directly. Teams usually:

- put hooks in a `.githooks/` folder in the project, commit them, and ask everyone to run `git config core.hooksPath .githooks`; or
- manage them with a tool such as Husky (Node) or pre-commit (Python).

:::tip[💡 Tip]
Hooks are local only — they *stop you from making mistakes*, they do not *protect the server*. The real quality gate still has to come from server-side checks such as GitHub Actions (next section).
:::

:::warning[⚠️ Common mistakes]
The `pre-commit` script needs correct line endings and encoding, and it must be executable; otherwise Git ignores it and does not tell you. If a hook seems not to work, check that the file is in `.git/hooks/`, the name matches exactly, and you ran `chmod +x`.
:::

:::example[📝 Example 1: Which hook should you use?]
**Question**: Xiaohua wants to make sure every commit message follows the `type: description` format. Which hook should he use?

**Steps**:

1. What needs checking is the commit message, not the file content.
2. The message already exists by the `commit-msg` stage.
3. So use a `commit-msg` hook that reads the message file and validates the format.

**Answer**: a `commit-msg` hook.
:::

:::example[📝 Example 2: The hook blocked the commit]
**Question**: Xiaomei runs `git commit` and sees "Error: API_KEY found in your files. Remove it before committing." The commit did not succeed. What should she do?

**Steps**:

1. The `pre-commit` hook blocked the commit.
2. She needs to change the code to read `API_KEY` from an environment variable, or add that file to `.gitignore`.
3. After fixing it, run `git add` and `git commit` again.

**Answer**: remove the key from the file (read it from an environment variable, or ignore the file with `.gitignore`), then `git add` and commit again.
:::

:::quiz[🧠 Quiz 9-1]
**1. When does the `pre-commit` hook run?**
- [x] Before `git commit` writes the commit
- [ ] After `git push` finishes
- [ ] When you turn on the computer

> Explanation: pre-commit runs just before the commit actually happens, so `exit 1` can stop a problematic commit.

**2. Which hook is suited to checking the commit message format?**
- [x] `commit-msg`
- [ ] `pre-push`
- [ ] `post-commit`

> Explanation: `commit-msg` runs after the message is entered, which is exactly when you can validate its format.

**3. Why are scripts in `.git/hooks/` not suitable for sharing directly with a team?**
- [x] They are not tracked by version control
- [ ] Because Git forbids more than one person from using hooks
- [ ] Because they can only run once

> Explanation: the `.git` folder is never committed, so teams put hooks in a project folder and set `core.hooksPath`, or use tools such as Husky / pre-commit.

**4. How do you stop the operation from continuing inside a hook script?**
- [x] Exit with a non-zero status code (for example `exit 1`)
- [ ] Delete the `.git` folder
- [ ] Print an empty message

> Explanation: Git judges success or failure by the exit code; non-zero means failure and aborts the operation.
:::

## 9-2 GitHub Actions: run tests automatically in the cloud

**GitHub Actions** is GitHub's automation service: you configure "when files are pushed, or when someone opens a PR, run certain commands on a computer in the cloud". The most common use is **continuous integration (CI)**: running tests, code checks and builds automatically.

Action configuration files live in the project's `.github/workflows/` folder with a `.yml` extension. For example, `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v4
      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: Install dependencies
        run: pip install -r requirements.txt
      - name: Run tests
        run: python -m pytest
```

Taking it piece by piece:

- `on:`: when to trigger. Here it means "when something is pushed to main" and "on any PR".
- `jobs:`: the work to do; each job runs on its own machine in the cloud.
- `runs-on: ubuntu-latest`: the operating system to use.
- `steps:`: the steps to run in order; `uses:` means "run a ready-made action", `run:` means "run a command".

After you push, go to the repository's **Actions** tab on GitHub to see the record and result of each run (a green check or a red cross). If you mark this check as "Required" in branch protection rules, a PR cannot be merged when the check fails — that is the most effective quality gate there is.

:::tip[💡 Tip]
Find a suitable workflow example with a search engine or in other projects on GitHub, then change the names and commands and it is ready to use. Official pages for common `uses` actions on the GitHub Actions Marketplace include examples.
:::

:::warning[⚠️ Common mistakes]
The hidden cost of Actions is *usage*: free accounts have a monthly minute limit (public repositories are usually free). Also, **do not put passwords or keys in the yml file**. When you need a secret, add it under the repository's Settings → Secrets and variables, and read it in the workflow with `${{ secrets.NAME }}`.
:::

:::example[📝 Example 1: When will it run?]
**Question**: Xiaomei's workflow is configured with `on: [push, pull_request]`. She commits and pushes on a branch. Will Actions run?

**Steps**:

1. The events listed under `on:` include `push` and `pull_request`.
2. She pushes to a branch, which matches the `push` event.
3. So it runs once; later, when she opens a PR, it runs again because of `pull_request`.

**Answer**: yes — once for the push, and once for the PR event.
:::

:::example[📝 Example 2: The tests failed]
**Question**: Xiaohua's PR shows a red cross with "CI / test failed". How should he find the cause?

**Steps**:

1. Open the Actions tab, or click "Details" on the PR page.
2. Expand the failed job and step to read the error message.
3. Run the same command locally (for example `python -m pytest`), reproduce the problem, fix it, commit and push.

**Answer**: open the failed job to read the log, reproduce and fix it locally, then push again.
:::

:::quiz[🧠 Quiz 9-2]
**1. Where should a GitHub Actions configuration file go?**
- [x] In the `.github/workflows/` folder
- [ ] In the `docs/` folder
- [ ] In `.git/hooks/` and named workflow

> Explanation: workflow files live in `.github/workflows/*.yml`; GitHub only reads them after they are pushed.

**2. What is the `on:` section of a workflow file for?**
- [x] Setting which events trigger this workflow
- [ ] Choosing which editor to open
- [ ] Naming the author

> Explanation: `on:` lists the trigger events (such as push or pull_request); jobs run only after one of them fires.

**3. Why set "checks must pass before merging" on a PR?**
- [x] To make sure changes with failing tests never reach main
- [ ] To make PRs slower
- [ ] So that commits are no longer needed

> Explanation: marking the CI check as Required blocks problematic code at the quality gate.

**4. What is the right way for a workflow to use a secret?**
- [x] Store the secret in GitHub Secrets and reference it in the yml with `${{ secrets.NAME }}`
- [ ] Write the secret straight into the yml file and commit it
- [ ] Paste the secret into the PR description

> Explanation: Secrets are stored securely and never appear in logs; committing a secret into the repo exposes it publicly.
:::

## 9-3 Large files, submodules and .gitattributes

**Git LFS (Large File Storage)**: Git is good at text files. Images, videos, design files and data files are large binaries, and storing a fresh copy on every change makes a repository balloon. Git LFS stores the content of large files elsewhere and leaves only a pointer in the repository, so large files can be managed properly.

How to use it:

```bash
git lfs install
git lfs track "*.psd"
git add .gitattributes
git commit -m "Configure Git LFS for PSD files"
```

The third line matters: `.gitattributes` records which files are managed by LFS and must be committed too. After that, use `git add`, `git commit` and `git push` as usual; `git lfs ls-files` lists the files currently managed.

**Submodule**: lets your project *reference* another Git repository, such as a shared component library or documentation.

```bash
git submodule add https://github.com/example/shared-lib.git libs/shared-lib
git commit -m "Add shared-lib as a submodule"
```

This creates a `.gitmodules` file in the project that records the submodule's URL and path. When someone else clones the project, they need `--recurse-submodules` to download the submodule as well:

```bash
git clone --recurse-submodules <url>
# For a project you already cloned:
git submodule update --init --recursive
```

**`.gitattributes` and line endings**: Windows uses CRLF, macOS and Linux use LF, and mixing them makes Git think every line changed. `.gitattributes` can standardise this:

```gitattributes
* text=auto
*.sh text eol=lf
*.bat text eol=crlf
```

`* text=auto` lets Git detect text files and normalise line endings automatically.

:::tip[💡 Tip]
Before uploading a large file, ask: **does this file need to be in version control?** If it can be downloaded again from somewhere else (videos, package archives, database dumps), it usually belongs in cloud storage or on a release page rather than in the repo.
:::

:::warning[⚠️ Common mistakes]
If you commit a large file before setting up LFS, LFS will not retroactively move the old file versions; you need extra tools to convert them. Also, submodules confuse newcomers (after cloning, the submodule content is missing). Unless you really need to share another repo, copying the files or using a package manager is simpler.
:::

:::example[📝 Example 1: Should she use LFS?]
**Question**: Xiaomei's project will include 20 high-resolution PSD design files, 50 MB each. Should she use plain Git or Git LFS?

**Steps**:

1. These are large binary files, and every change stores another copy.
2. Plain Git would make the repository grow very quickly.
3. Git LFS stores the content separately and leaves only a pointer in the repo.

**Answer**: use Git LFS — `git lfs track "*.psd"` and commit `.gitattributes`.
:::

:::example[📝 Example 2: Why did every line change?]
**Question**: Xiaohua edited a one-line source file on Windows, but `git diff` shows every line in the file as changed. What could be the cause?

**Steps**:

1. The Windows editor may have converted LF to CRLF.
2. Git sees a different line-ending character on every line, so it shows them all as modified.
3. Setting `* text=auto` in `.gitattributes` and aligning your editor's line-ending setting fixes it.

**Answer**: inconsistent line endings (CRLF vs LF); standardise them with `* text=auto` in `.gitattributes`.
:::

:::quiz[🧠 Quiz 9-3]
**1. What is Git LFS mainly for?**
- [x] Managing large binary files so the repository does not balloon
- [ ] Speeding up internet downloads
- [ ] Checking the commit message format

> Explanation: Git LFS stores large file content separately and leaves only a pointer in the repo, which suits images, videos and similar files.

**2. Which file must be committed together with Git LFS?**
- [x] `.gitattributes`
- [ ] `node_modules`
- [ ] `README.md`

> Explanation: `.gitattributes` records which file types are managed by LFS and has to go into version control too.

**3. What option should someone add when cloning a project that contains a submodule?**
- [x] `--recurse-submodules`
- [ ] `--all-tags`
- [ ] `--force`

> Explanation: `--recurse-submodules` downloads the submodule content too; for an existing clone, use `git submodule update --init`.

**4. What does `* text=auto` in `.gitattributes` do?**
- [x] Lets Git detect text files and normalise line endings
- [ ] Turns every file into a binary
- [ ] Creates a new branch automatically

> Explanation: `text=auto` tells Git to handle line endings in text files automatically, avoiding fake differences from CRLF and LF being mixed.
:::

## 9-4 Using Git safely: never push secrets to GitHub

This section is the most important safety habit. **A commit is not private**: once it is pushed to GitHub (especially a public repository), anyone can see every file you have and the full history of every change.

**Things that must never enter version control:**

- `.env` files, passwords in configuration files, API keys, tokens
- Private key files (for example `id_rsa`, `id_ed25519`, `.pem`, `.p12`)
- Database backups, customers' personal data
- Internal URLs or host login details

**Prevention first** (far easier than fixing things afterwards):

1. Put these files in `.gitignore` from the very start of the project.
2. Check with `git status` and `git diff --staged` before you commit.
3. Never hard-code keys in your code; read them from environment variables instead:

```python
import os
api_key = os.environ["API_KEY"]
```

4. Add a `pre-commit` hook, or use GitHub's Secret scanning / Push protection, to block them before pushing.

**What if you did commit a secret by mistake?** Handle it in this order:

1. **Go to the service's dashboard immediately, revoke the key, and replace it.** This is the most important step — even if you delete the file, the key may still be usable by someone else. Once a key has leaked, treat it as no longer safe.
2. **Remove the file from the latest commit** (if you have not pushed yet). If it is already pushed, you need to **rewrite history**:

```bash
# Requires git-filter-repo (https://github.com/newren/git-filter-repo)
git filter-repo --path .env --invert-paths
git push --force
```

3. **Tell your team and the platform**: let everyone know they need to pull again, and check whether there are any unusual usage records.
4. **Add `.gitignore`** so it cannot happen again.

GitHub also offers **secret scanning** and **push protection** (free on public repositories), which detect keys in common formats and block them before you push. And note that `git rm secret.txt` followed by a new commit only removes the file from the *latest* version — **the old commits still show the content** — so step 1 (replacing the key) is always the first move.

:::tip[💡 Tip]
Remember the priority when a secret leaks: **replace the key first, clean up the history second.** Even if the cleanup fails and the history stays, a revoked key can no longer be used by anyone.
:::

:::warning[⚠️ Common mistakes]
Committing a key, immediately running `git rm` and pushing, and then relaxing — that is dangerous. The key still exists in the old commit. Deleting a file is neither deleting history nor invalidating the key.
:::

:::example[📝 Example 1: What is the first step?]
**Question**: Xiaohua accidentally pushed a `.env` file containing a database password to a public GitHub repository. What should he do first?

**Steps**:

1. The key is public now; anyone who sees it could use it.
2. The first step is to go to the database service dashboard and change the password (so the old one stops working).
3. Only then clean up the Git history and add `.gitignore`.

**Answer**: change that password / key immediately so the old one stops working; cleaning up history comes afterwards.
:::

:::example[📝 Example 2: Is deleting the file enough?]
**Question**: After committing and pushing `secret.txt`, Xiaomei immediately runs `git rm secret.txt`, commits, and pushes. She says "the file is deleted, so the API key in it is fine now". Is she right?

**Steps**:

1. `git rm` only creates a new commit that removes the file.
2. The old commit is still in the history; anyone can use `git log` or `git show` to see the original content.
3. So the key must be treated as leaked and replaced.

**Answer**: no. The original file is still in the history; replace the key immediately, then rewrite history with a tool.
:::

:::quiz[🧠 Quiz 9-4]
**1. Which of these files is the least appropriate to commit?**
- [x] A `.env` file containing an API key
- [ ] The project's `README.md`
- [ ] The program's source code

> Explanation: configuration files such as `.env` often hold passwords and keys; pushing them exposes them publicly.

**2. You accidentally pushed a key to a public repository. What is the first step?**
- [x] Go to the service dashboard immediately, revoke the key and issue a new one
- [ ] Pretend it never happened
- [ ] Rename the repository

> Explanation: revoking the key is the most important and most effective remedy; cleaning up history comes afterwards.

**3. Does running `git rm secret.txt` and committing make the old key disappear from history?**
- [x] No — the old commit still contains the file content
- [ ] Yes — Git clears all records automatically
- [ ] Only for private repositories

> Explanation: `git rm` only affects the latest version; commits in the history still show the content, so you need a tool such as filter-repo to rewrite history.

**4. What is the best way to avoid writing secrets into a project?**
- [x] Keep passwords in environment variables and add the related files to `.gitignore`
- [ ] Write the password in a code comment
- [ ] Put the password on the last line of the README

> Explanation: storing secrets in environment variables, together with `.gitignore` and checking tools, prevents leaks at the source.
:::

:::try[🧪 Try it]
1. Create `.git/hooks/pre-commit` in your repository so it prints a line "Checking…" and ends with `exit 0`; commit and see whether it fires (remember `chmod +x`).
2. Add `.github/workflows/hello.yml` to your GitHub repository with `on: [push]`, `actions/checkout@v4` followed by `run: echo "Hello Actions"`, then push and check the Actions tab.
3. Add `.gitattributes` to your project with `* text=auto` and commit it.
4. Check whether your project's `.gitignore` already includes rules such as `.env` and `*.key`.
:::

:::challenge[🔥 Challenge]
1. Write a `pre-commit` hook that prints a reminder (without blocking the commit) when `TODO` appears in staged files, and try keeping it in a version-controlled `.githooks` folder enabled with `git config core.hooksPath .githooks`.
2. Add a step to your GitHub Actions workflow that runs your program (for example `python3 hello.py`) automatically and look at the log output.
3. Open GitHub's Settings → Code security, look at the secret scanning and push protection options, and discuss why "preventing beforehand" is easier than "cleaning up afterwards".
:::

:::key[🔑 Key terms]
**hook**: a script Git runs automatically at a particular event. **`pre-commit`**: the hook that runs before a commit and can block problematic commits. **`commit-msg`**: the hook that checks the commit message. **`git config core.hooksPath`**: points Git at a custom hooks folder. **GitHub Actions**: GitHub's automation service. **workflow**: the yml configuration in `.github/workflows/`. **continuous integration (CI)**: automatically running tests and checks on every push. **Secrets**: GitHub's mechanism for storing sensitive values. **Git LFS**: the tool for managing large files. **submodule**: referencing another Git repository inside your project. **`.gitattributes`**: a file that sets file attributes such as line endings. **`git filter-repo`**: a tool for rewriting history and removing sensitive files. **secret scanning / push protection**: GitHub features that detect and block leaked keys.
:::

:::exam[🏆 Chapter 9 exam]
**1. What is the purpose of the `pre-commit` hook?**
- [x] Run checks before a commit so problematic commits can be blocked
- [ ] Send a notification after a push
- [ ] Create a new repository automatically

> Explanation: pre-commit runs before the commit and is commonly used to check formatting and stop secrets from being committed.

**2. What is the better way to share a hook with a team?**
- [x] Keep it in a project folder (such as `.githooks`) and set `core.hooksPath`
- [ ] Put it directly in `.git/hooks`, because it syncs automatically
- [ ] Email it to everyone to copy by hand

> Explanation: `.git/hooks` is not under version control, so teams put the script in the repo and configure the hooks path.

**3. Which folder holds GitHub Actions configuration files?**
- [x] `.github/workflows/`
- [ ] `.git/hooks/`
- [ ] `docs/`

> Explanation: workflow files go in `.github/workflows/` with a `.yml` extension.

**4. What does `on: pull_request` in a workflow mean?**
- [x] Run when someone opens or updates a PR
- [ ] Run when someone likes the repository
- [ ] Run only when a user presses a button manually

> Explanation: `on:` sets the trigger events; `pull_request` means it runs on PR-related activity.

**5. Why are large binary files suited to Git LFS?**
- [x] So every change does not store a full copy of the large file in history and balloon the repository
- [ ] Because Git does not support text files
- [ ] Because LFS encrypts files automatically

> Explanation: LFS stores large file content separately and leaves a pointer in the repo, keeping the repository size under control.

**6. What is a common use case for a submodule?**
- [x] Referencing another Git repository from within your project
- [ ] Backing up your project to a USB drive
- [ ] Generating documentation automatically

> Explanation: a submodule lets a project point to a specific commit of another repo, often used for shared components or docs.

**7. What does `*.sh text eol=lf` in `.gitattributes` mean?**
- [x] Force `.sh` files to use LF line endings
- [ ] Delete every `.sh` file
- [ ] Treat `.sh` files as binary

> Explanation: `eol=lf` sets LF line endings for those files, avoiding fake differences across platforms.

**8. Which of these should never appear in a Git repository?**
- [x] Your private key file
- [ ] The project's build configuration
- [ ] The project's README

> Explanation: private keys must stay secret; if pushed, treat them as leaked and replace them immediately.

**9. You accidentally pushed an API key to a public repo. What is the right order of handling it?**
- [x] Revoke and replace the key first, then clean up Git history
- [ ] Clean up the history first; the key does not need replacing
- [ ] Wait until someone notices

> Explanation: revoking the key is what stops the damage; cleaning history prevents future exposure, but the order cannot be reversed.

**10. Why do you need a force push after rewriting history with `git filter-repo`?**
- [x] Because history was rewritten, so local and remote histories no longer match
- [ ] Because filter-repo deletes the remote automatically
- [ ] Because all tags must be cleared

> Explanation: rewriting history produces new commit ids, so only a force push can overwrite the old remote history; tell your team to pull again too.

**11. What does GitHub's push protection feature do?**
- [x] Detects secret keys before you push and blocks the push
- [ ] Writes commit messages for you automatically
- [ ] Creates branches automatically

> Explanation: secret scanning and push protection check for leaked keys before the push goes through, blocking them at the source.
:::
