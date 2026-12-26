---
title: 'GitHub Actions: Automated Checks and Deployment'
order: 8
level: 2
minutes: 24
summary: 'Learn what workflows, jobs, steps, and runners are in GitHub Actions, how to read a workflow YAML file, and the safety principles behind free allowances, secrets, and third-party actions.'
---

:::note[📌 Chapter overview]
GitHub Actions is the automation service built into GitHub: when something happens in a repository (for example, someone pushes new code or opens a Pull Request), GitHub automatically runs the steps you wrote in advance on a temporary computer. This chapter breaks down its four core terms, walks you through a workflow file line by line, and explains the free allowance and the safety points to watch.
:::

## 8-1 What Actions is: workflow, job, step, and runner

Imagine hiring an assistant who never gets tired: every time someone pushes new code, the assistant automatically downloads the project, runs the tests, checks whether any links are broken, and posts the results back for everyone to see. **GitHub Actions** is that assistant, and you use a configuration file to tell it what to do.

First, let us distinguish the four core terms:

| Term | What it is | Analogy |
| --- | --- | --- |
| **workflow** | An automation configuration file that defines "when to act and what to do" | A complete task sheet |
| **job** | A unit of work inside a workflow, executed on one machine | A major item on the task sheet |
| **step** | Each small action executed in order inside a job | Each step within a major item |
| **runner** | The computer that actually executes a job | The machine that does the work |

They are nested inside one another: a workflow contains one or more jobs, each job contains multiple steps, and a job runs on a runner. Different jobs run in **parallel** by default (they start at the same time), while the steps within a single job run **in order**, and when an earlier step fails, the later steps usually stop.

Workflows live in the `.github/workflows/` folder of the repository, with the extension `.yml` or `.yaml`. A repository can have several workflows — for example, one that runs tests and one that deploys a website — without interfering with each other.

When a workflow starts is decided by its **trigger**. Common ones include:

- **`push`**: when someone pushes code to a specified branch.
- **`pull_request`**: when someone opens or updates a Pull Request, which is ideal for checks before merging.
- **`workflow_dispatch`**: started manually by clicking a button on the GitHub website.
- **`schedule`**: run at set times on a schedule (using cron syntax, with times in UTC).

The results appear in the repository **Actions** tab and also below the Pull Request page: a green tick means everything passed, a red cross means some step failed, and clicking through shows the full log of every step. This means "does the code work?" no longer depends on a gut feeling — every change is verified automatically.

:::tip[💡 Tip]
Just remember one sentence: a workflow is the task sheet, a job is a major item, a step is a small step, and a runner is the computer doing the work. With that, you can make sense of any configuration file you see.
:::

:::warning[⚠️ Common mistakes]
Putting the workflow file in the repository root or in a folder with an arbitrary name. GitHub only reads `.yml` / `.yaml` files inside `.github/workflows/`; a file in the wrong place simply never runs, and GitHub does not warn you about it.
:::

:::example[📝 Example 1: Telling the four terms apart]
**Question**: A configuration file says "when code is pushed to main, first download the code, then run the tests, and finally upload a report", and it runs on an Ubuntu machine. What do workflow, job, step, and runner each correspond to?

**Steps**:

1. The whole configuration file is one workflow.
2. "The whole set of work executed on the Ubuntu machine" is one job, and the Ubuntu machine is the runner.
3. Downloading the code, running the tests, and uploading the report are three steps executed in order inside the job.

**Answer**: The workflow is the configuration file, the job is the whole set of work, the steps are the three small actions, and the runner is the Ubuntu machine.
:::

:::example[📝 Example 2: Which trigger should you choose?]
**Question**: A team wants "every Pull Request to run the tests automatically before merging". What trigger should the workflow use? Why not `push`?

**Steps**:

1. The required timing is "when a PR is opened or updated", which corresponds to the `pull_request` trigger.
2. With `push`, the workflow only runs when code is pushed to a branch; the branch of a PR from a fork is not in this repository, so the checks may not happen as expected.
3. With `pull_request`, the check results are shown directly on the PR page, making it easy for reviewers to judge whether it can be merged.

**Answer**: Choose `pull_request`, so the checks follow the PR and appear on the PR page.
:::

:::quiz[🧠 Quiz 8-1]
**1. Where should a workflow file be placed?**
- [x] In the `.github/workflows/` folder
- [ ] In the repository root
- [ ] In the bio on your profile page

> Explanation: GitHub only reads `.yml` / `.yaml` files inside `.github/workflows/`.

**2. What is a runner?**
- [x] The computer that actually executes a job
- [ ] A programming language
- [ ] The reviewer of a Pull Request

> Explanation: Jobs run on runners, and GitHub provides Linux, Windows, macOS, and other environments.

**3. How do the steps within a single job run?**
- [x] In order, and when an earlier step fails the later ones usually stop
- [ ] All at the same time
- [ ] One is picked at random to run

> Explanation: Steps run in sequence; it is different jobs that run in parallel by default.

**4. Which trigger lets you start a workflow manually by clicking a button on the GitHub website?**
- [x] `workflow_dispatch`
- [ ] `push`
- [ ] `schedule`

> Explanation: `workflow_dispatch` provides a manual run button in the Actions tab.
:::

## 8-2 Reading a workflow YAML file

Workflows are written in **YAML** format: indentation indicates hierarchy, and `key: value` indicates a setting. Indentation must use spaces (not tabs), and items at the same level must align. Here is a minimal but complete example; let us read it line by line:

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
      - name: Download the code
        uses: actions/checkout@v4
      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: Run the tests
        run: python -m pytest
```

Explained section by section:

- **`name: CI`**: the display name of the workflow, shown in the Actions tab; if omitted, the file name is used.
- **`on:`**: the triggers. Here it starts on "a push to the `main` branch" or "any Pull Request".
- **`jobs:`**: the units of work are defined below this. `test` is the identifier of this job (you choose the name yourself).
- **`runs-on: ubuntu-latest`**: specifies the runner operating system. Here it uses the latest Ubuntu provided by GitHub; you could also choose `windows-latest` or `macos-latest`.
- **`steps:`**: the list of steps; each `-` is one step, executed in order.
- **`uses:`**: references a ready-made action written by someone else, called an **action**. `actions/checkout@v4` downloads the repository code onto the runner — it is the first step of almost every workflow, because otherwise the runner is empty. `@v4` is the version number.
- **`with:`**: parameters passed to the action; here it specifies the Python version.
- **`run:`**: runs a command directly on the runner, just like typing in a terminal.

So this workflow means: when someone pushes to main or opens a PR, GitHub starts an Ubuntu computer, downloads the code, installs Python 3.12, and runs the tests; if everything passes it shows a green tick, and if any step fails it shows a red cross and keeps a log.

The most common stumbling block when reading YAML is indentation: two spaces too many or too few completely changes the meaning, or causes an error outright. If a workflow does not run after you edit it, first check the indentation and the space after each colon.

:::tip[💡 Tip]
When you edit a workflow file on the GitHub website, the interface provides syntax hints; you can also start from a template in the Actions tab and change just a few things, instead of writing from scratch.
:::

:::warning[⚠️ Common mistakes]
Forgetting the `actions/checkout` first step and running the tests directly, so the runner does not have your code at all and the commands naturally fail. A runner is a brand-new empty machine, so the code must be downloaded again on every run.
:::

:::example[📝 Example 1: When does this workflow run?]
**Question**: A workflow has the trigger setting `on: push: branches: [main]`. A colleague pushes code to the `feature/login` branch and opens a PR. Will the workflow run?

**Steps**:

1. The only trigger is "a push to main".
2. Pushing to `feature/login` does not match the branch condition.
3. Opening a PR is not in the trigger list either (there is no `pull_request`).

**Answer**: It will not run. To check on PRs, you need to add a `pull_request:` trigger.
:::

:::example[📝 Example 2: The difference between `uses` and `run`]
**Question**: What is the difference between these two steps?
A. `uses: actions/setup-python@v5`
B. `run: python -m pytest`

**Steps**:

1. `uses` references an action written by someone else to complete a whole task for you (installing Python).
2. `run` executes a command you wrote directly on the runner (running the tests).
3. In practice the two are often mixed: use actions to prepare the environment, and `run` to execute your own commands.

**Answer**: A borrows a ready-made action; B issues your own command.
:::

:::quiz[🧠 Quiz 8-2]
**1. What does YAML use to indicate hierarchy?**
- [x] Indentation (spaces)
- [ ] Curly braces
- [ ] Full stops

> Explanation: YAML uses indentation to indicate hierarchy, and indentation errors are a common cause of workflow failures.

**2. What does `actions/checkout@v4` do?**
- [x] Downloads the repository code onto the runner
- [ ] Deletes the repository
- [ ] Sends a notification email

> Explanation: A runner is a brand-new empty machine, so the code must be downloaded before it can be tested or built.

**3. What does `runs-on: ubuntu-latest` specify?**
- [x] The operating system environment in which the job runs
- [ ] The repository branch
- [ ] The time of execution

> Explanation: `runs-on` decides the runner operating system, such as Ubuntu, Windows, or macOS.

**4. What is written after `run:` in a step?**
- [x] A command to execute directly on the runner
- [ ] The name of a reviewer
- [ ] A website URL

> Explanation: `run` executes a command, while `uses` references a ready-made action.
:::

## 8-3 Common uses: running tests, checking links, and deploying Pages automatically

Actions has many uses, but at the introductory stage the three most common correspond exactly to "checking quality" and "publishing automatically".

**1) Running tests (CI).** Every push or PR automatically runs the test suite, making sure new code has not broken old features. This practice of "integrating frequently and verifying automatically" is called **Continuous Integration (CI)**. The check results below the PR page mentioned in Chapter 6 mostly come from Actions. Making tests a required check before merging prevents broken code from entering `main`.

**2) Checking links and formatting.** Documentation sites and blogs dread broken links most of all. You can schedule a ready-made link-checking action, or run one on every push, to scan all Markdown files; if a dead link is found, the workflow fails and notifies the maintainers. In the same way, you can automatically check code formatting, spelling, or file structure, so that "rules" are enforced by a machine rather than relying on people to remember them.

**3) Deploying GitHub Pages automatically.** Pages, introduced in Chapter 7, has two publishing sources, and "GitHub Actions" suits websites that need to be built first: the workflow builds the source files into the final website (for example with a static site generator), then deploys the result to Pages. The flow looks roughly like this:

```yaml
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build the website
        run: ./build.sh
      - name: Deploy to Pages
        uses: actions/deploy-pages@v4
```

(In practice, deployment also needs steps such as uploading the built output, plus permission settings; GitHub provides ready-made templates on the Pages settings page, so just pick one.) This practice of "building and going live automatically after a push" is called **Continuous Deployment (CD)**, and CI and CD together are known as CI/CD.

When choosing a use, remember: Actions suits work that "must be done on every change and follows fixed steps". Things that need human judgement (such as deciding whether an article is well written) should not be forced into automation; automation is responsible for checking and publishing, and people are responsible for decisions.

:::tip[💡 Tip]
Start with a minimal workflow: only run the tests, only check one thing, and add more steps slowly once it passes reliably. Cramming in too many features at once makes it hard to find which step caused a failure.
:::

:::warning[⚠️ Common mistakes]
Ignoring a failed workflow and merging the PR anyway. A red cross means some check did not pass; you should first click into the log to see the error message and fix it before merging, otherwise the automated checks lose their meaning.
:::

:::example[📝 Example 1: Is this CI or CD?]
**Question**: Are the following two workflows CI or CD?
A. Running all the tests automatically when a PR is opened
B. Building and deploying the website automatically after merging into main

**Steps**:

1. The purpose of A is to verify code quality, which is Continuous Integration (CI).
2. The purpose of B is to publish the finished product automatically, which is Continuous Deployment (CD).

**Answer**: A is CI and B is CD.
:::

:::example[📝 Example 2: Automated checks for a documentation site]
**Question**: A documentation site often ends up with broken links, and the maintainers want an automatic check whenever someone pushes documentation, marking it as failed if a dead link is found. How should the workflow be designed?

**Steps**:

1. Choose `push` as the trigger (it can be limited to the main branch), and optionally add `pull_request` to check before merging.
2. The steps first use `actions/checkout` to download the documentation, then a link-checking action to scan the Markdown files.
3. When the check fails, the workflow shows a red cross, and the maintainers can see from the log which link is broken.

**Answer**: Trigger on push / PR, run checkout, then check the links, so dead links are caught before merging.
:::

:::quiz[🧠 Quiz 8-3]
**1. What is the core idea of CI (Continuous Integration)?**
- [x] Every change is verified automatically, so problems are found early
- [ ] Integrating code only once a year
- [ ] Quality can be guaranteed without writing tests

> Explanation: CI relies on frequent integration and automated tests, so problems are found as soon as they appear.

**2. Where do the check results shown below a PR page usually come from?**
- [x] Workflows run by GitHub Actions
- [ ] Comments from visitors
- [ ] Browser bookmarks

> Explanation: Results from workflows triggered by `pull_request` are shown on the PR page.

**3. When is it suitable to deploy Pages with Actions?**
- [x] When the website needs to be built first (for example with a static site generator) before publishing
- [ ] When the website is just one ready-made HTML file
- [ ] When you do not want anyone to see the website

> Explanation: When a build step is needed, use Actions to build and then deploy; ready-made files can simply be published from a branch.

**4. When a workflow shows a red cross, what is the right thing to do?**
- [x] Click into the log to see the error message, fix it, and then merge
- [ ] Ignore it and merge directly
- [ ] Delete the repository

> Explanation: A red cross means a check failed; first look at the log to find the cause and fix it.
:::

## 8-4 Free allowances, safety, and secrets

Actions is useful, but two aspects must be understood first: **allowances** and **safety**.

**Free allowances.** For public repositories, the standard runners provided by GitHub are usually free and do not count against minutes; private repositories have a monthly allowance of free minutes, beyond which you are charged according to your plan (see the official GitHub pricing page for the actual figures, as plans change). Minutes are consumed at different multipliers for different operating systems, and macOS runners are usually the most expensive. In addition, workflow runs have a time limit, and stuck runs are stopped automatically; you can also set `timeout-minutes` yourself to stop a runaway workflow from wasting your allowance.

**Secrets.** Some automation needs keys, such as a token for deploying to another service or a password for calling an external API. These values **must never be written directly into a workflow file or any other repository file**, because repository contents may be visible to anyone (especially in a public repository), and once a value enters the version history, it can still be found in old records even after the file is deleted.

The correct approach is to use **secrets**: go to the repository **Settings → Secrets and variables → Actions** and add a secret (a name plus a value), then reference it in the workflow with `${{ secrets.NAME }}`:

```yaml
      - name: Deploy
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
        run: ./deploy.sh
```

The value of a secret is automatically masked in run logs (shown as `***`), and people browsing the repository cannot see the original text either. Pull Requests from forks do not get access to secrets by default; this is to stop strangers from doing harm with your keys, so do not relax this protection for convenience.

**The risks of third-party actions.** An action referenced by `uses:` is code written by someone else; it runs on your runner and can access your code and your secrets. Before using one, note the following:

1. **Prefer official actions or well-known maintainers** (for example, official actions starting with `actions/`), and check whether the repository is still maintained.
2. **Pin the version**: write a version number such as `@v4`; for stricter requirements, pin to a full commit SHA, so you do not automatically follow along if the upstream is tampered with.
3. **Least privilege**: add settings such as `permissions: contents: read` to the workflow, granting only the permissions that are necessary rather than leaving everything open by default.
4. **Beware of dangerous triggers**: triggers such as `pull_request_target` run outside code in a "privileged" context; beginners should avoid them, or fully understand the risks before using them.

:::warning[⚠️ Common mistakes]
Writing an API key directly in a workflow file, thinking "I can just delete it later". Once it has been pushed, the key is in the version history, and in a public repository that means publishing the key to the whole world; the correct approach is to put it in secrets, and a key that has already leaked must be revoked and replaced immediately.
:::

:::try[🧪 Try it]
1. In a practice repository, create `.github/workflows/ci.yml` using the example from 8-2 (you can replace the test command with `echo "Hello, Actions"`).
2. After pushing, go to the Actions tab, watch the workflow run, and open each step to look at its log.
3. Deliberately change the command to one that fails (for example `exit 1`), push it, and observe the red cross and the error log.
4. Change the workflow back to the correct version, and try starting it manually on the website with `workflow_dispatch`.
:::

:::challenge[🔥 Challenge]
1. Add `permissions: contents: read` to your workflow and confirm it still runs normally; think about which kinds of work would need higher permissions.
2. Add a scheduled trigger (`schedule`) so the workflow runs a link check or the tests automatically once a week, and note that cron times are in UTC — work out what time that is in your time zone.
3. Check the third-party actions you have used: who maintains them, have they been updated recently, and are the versions pinned? Make a list of the ones you are willing to trust, with your reasons.
:::

:::key[🔑 Key terms]
**GitHub Actions**: the automation service built into GitHub. **workflow**: an automation configuration file, placed in `.github/workflows/`. **job**: a unit of work within a workflow, executed on one machine. **step**: each small action executed in order within a job. **runner**: the computer that actually executes a job. **trigger**: the event that decides when a workflow starts, such as `push` or `pull_request`. **action**: a ready-made action written by someone else that can be referenced with `uses:`. **YAML**: the configuration format used by workflows, which indicates hierarchy through indentation. **CI**: Continuous Integration, verifying every change automatically. **CD**: Continuous Deployment, building and publishing automatically. **secrets**: a mechanism for storing keys securely, referenced with `${{ secrets.NAME }}`. **`permissions`**: a setting that limits the scope of a workflow's permissions. **`workflow_dispatch`**: a trigger for starting a workflow manually.
:::

:::example[📝 Example 1: Where should a key be stored?]
**Question**: Xiaohua's deployment workflow needs an API key. He writes the key directly in the `.yml` file and pushes it to a public repository. What is wrong with this, and how should he fix it?

**Steps**:

1. Anyone can see the files in a public repository, so the key is effectively published.
2. Even if he deletes it afterwards, the key remains in the version history and must be revoked and replaced immediately.
3. The correct approach: store the new key in Settings → Secrets and variables → Actions, and reference it in the workflow with `${{ secrets.NAME }}`.

**Answer**: The key has leaked; it must be revoked and replaced, and secrets should be used to store it instead.
:::

:::example[📝 Example 2: Evaluating a third-party action]
**Question**: Xiaomei finds two actions with the same function: A is maintained by the official `actions` organisation and updated monthly; B is published by a personal account, has not been updated for two years, and has sparse documentation. Which should she choose? What else should she watch out for?

**Steps**:

1. A is actively maintained and comes from a trustworthy source, so the risk is lower.
2. B has not been updated for a long time; it may have unpatched security problems, and its contents are hard to verify.
3. Whichever she chooses, she should pin the version and use `permissions` to limit the workflow's permissions.

**Answer**: Choose A, pin the version, and set least-privilege permissions.
:::

:::quiz[🧠 Quiz 8-4]
**1. Where should an API key be stored?**
- [x] In the repository secrets (Settings → Secrets and variables → Actions)
- [ ] Written out directly in the workflow file
- [ ] At the bottom of the README

> Explanation: Secrets mask the original key; writing it into a file publishes it and leaves it in the version history.

**2. How do you reference a secret in a workflow?**
- [x] `${{ secrets.NAME }}`
- [ ] Paste the original key directly
- [ ] Use the file name instead

> Explanation: Reference it with `${{ secrets.NAME }}`; the actual value is automatically masked in run logs.

**3. Which of the following statements about free allowances is correct?**
- [x] Standard runners are usually free for public repositories, and private repositories have a monthly allowance of free minutes
- [ ] All repositories are completely free with no limits
- [ ] Actions can only be used if you pay

> Explanation: Public and private repositories are billed differently; see the official pricing page for the actual figures.

**4. Which of the following is a correct safety habit before using a third-party action?**
- [x] Choose a trustworthy maintainer, pin the version, and set least-privilege permissions
- [ ] Just pick any one that runs
- [ ] Open all your secrets up to it

> Explanation: A third-party action runs on your runner, so its source, version, and permissions all need checking.
:::

:::exam[🏆 Final exam: Chapter 8]
**1. Where are GitHub Actions workflow files placed?**
- [x] `.github/workflows/`
- [ ] The repository root
- [ ] Your profile page

> Explanation: GitHub only reads YAML files inside `.github/workflows/`.

**2. Which of the following correspondences is correct?**
- [x] A workflow contains jobs, a job contains steps, and a job runs on a runner
- [ ] A step contains a workflow, and a workflow runs on a job
- [ ] A runner contains steps, and a step contains jobs

> Explanation: The hierarchy is workflow → job → step, and the runner is the computer that executes the job.

**3. Which trigger runs a workflow when a Pull Request is opened?**
- [x] `pull_request`
- [ ] `schedule`
- [ ] `workflow_dispatch`

> Explanation: `pull_request` triggers when a PR is opened or updated, and the results appear on the PR page.

**4. What does the YAML format use to indicate hierarchy?**
- [x] Indentation
- [ ] Curly braces
- [ ] Semicolons

> Explanation: YAML uses space indentation to indicate hierarchy, and indentation errors are a common cause of failure.

**5. What must almost every workflow do as its first step?**
- [x] Use `actions/checkout` to download the code onto the runner
- [ ] Delete the main branch
- [ ] Email everyone a notification

> Explanation: A runner is a brand-new empty machine, so the code must be downloaded first.

**6. What is the difference between `uses:` and `run:`?**
- [x] `uses` references a ready-made action, while `run` executes a command directly
- [ ] The two are exactly the same
- [ ] `run` can only be used on Windows

> Explanation: `uses` borrows an action written by someone else; `run` executes a command you wrote yourself.

**7. What does CI mean?**
- [x] Continuous Integration: every change is verified automatically
- [ ] Cancelling all tests
- [ ] Printing the code out

> Explanation: CI relies on frequent integration and automated tests to find problems early.

**8. After a key leaks into a public repository, what is the correct way to handle it?**
- [x] Revoke the key and replace it immediately, and use secrets from then on
- [ ] Deleting the file is enough
- [ ] Rename the repository

> Explanation: The key has entered the version history and been made public, so it must be revoked and replaced.

**9. What is the correct way to reference a secret?**
- [x] `${{ secrets.NAME }}`
- [ ] Write the key in a comment
- [ ] Use your own password instead

> Explanation: Secrets are referenced through `${{ secrets.NAME }}`, and the original text is masked in logs.

**10. Which of the following is not a safety principle for using third-party actions?**
- [x] Give it every permission to avoid errors
- [ ] Prefer official actions or well-known maintainers
- [ ] Pin the version and set least-privilege permissions

> Explanation: Permissions should be minimised; a trustworthy source and version pinning are the correct principles.
:::
