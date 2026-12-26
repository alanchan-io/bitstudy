---
title: 'GitHub Actions in Depth'
order: 3
level: 3
minutes: 26
summary: 'Design GitHub Actions workflows in depth: set precise triggers, split jobs and steps, speed things up with matrix and cache, pass outputs with artifacts, manage secrets and deployment environments securely, and control permissions, cost and debugging.'
---

:::note[📌 Chapter overview]
This chapter assumes you already know that workflow files live in `.github/workflows/` and that you have written a basic CI workflow. The focus is no longer “how do I make it run?” but “how do I design it to be reliable, fast, secure and cheap?”: triggers should be precise, dependencies between jobs should be clear, repeated work should be handled with matrix and cache, sensitive data should use secrets and environment protection, permissions should be narrowed to the minimum scope, and when something goes wrong you should be able to pinpoint the problem quickly from the log.
:::

## 3-1 Workflow design: triggers, jobs and steps

A workflow has three layers: the **trigger** decides when it runs, a **job** is a set of work that runs on its own virtual machine, and a **step** is a single task executed in order within a job. Think through these three layers first when designing, and the file will not grow messier over time.

**Write trigger conditions precisely.** Common triggers include `push`, `pull_request`, `workflow_dispatch` (manual trigger) and `schedule` (scheduled runs, with cron using UTC). You can narrow the scope further with `branches`, `paths` and `types`, so that editing a document does not trigger the whole expensive test suite:

```yaml
name: CI
on:
  push:
    branches: [main]
    paths: ['src/**', 'package.json', '.github/workflows/ci.yml']
  pull_request: {branches: [main]}
  workflow_dispatch:   # 手動觸發，可再加 inputs 讓操作者選參數
  schedule: [{cron: '0 2 * * 1'}]   # 每週一 UTC 02:00

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: 20, cache: npm}
      - run: npm ci && npm test
```

- Be careful with `paths` filtering: if a check is set as a required check in branch protection and it does not run because the paths do not match, the PR may wait forever for that check and never be mergeable. In that case, let the workflow always trigger and use a condition inside the job to skip the heavy work.
- By default, `pull_request` triggers when a PR is opened, when new commits are pushed, and when it is reopened; other moments (such as adding a label) must be listed explicitly with `types`. `schedule` only runs on the default branch and may be delayed, so it is not suitable for work that must be precise to the minute. `workflow_dispatch` combined with `inputs` can serve as a manual control panel, suitable for deployments, data repairs and other work where a person needs to choose the parameters.

**Use `needs` to express dependencies between jobs.** Jobs with no dependency relationship run in parallel; a job that declares `needs` waits until all of its prerequisite jobs have succeeded before starting. Running “test” and “build” in parallel and deploying only at the end can shorten the total time considerably:

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm test}]
  deploy:
    needs: [lint, test]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "lint 與 test 都通過，開始部署"}]
```

Each job runs on a fresh virtual machine and they do not share a filesystem; to pass data between them you must use artifacts (section 3-2) or job outputs. Job outputs are good for passing small strings, such as a version number produced by the build:

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    outputs: {version: "${{ steps.meta.outputs.version }}"}
    steps:
      - id: meta
        run: echo "version=1.2.3" >> "$GITHUB_OUTPUT"
  release:
    needs: build
    runs-on: ubuntu-latest
    steps: [{run: 'echo "發布版本 ${{ needs.build.outputs.version }}"'}]
```

**There are two kinds of steps: `uses` and `run`.** `uses` references a ready-made action (for example `actions/checkout@v4`), while `run` executes a shell command directly. A step can take a condition with `if`, set environment variables with `env`, and specify a working directory with `working-directory`. Multi-line commands use the `run: |` block syntax. **Expressions and contexts** (`${{ github.ref }}`, `${{ github.event_name }}`, `${{ runner.os }}`) let you obtain information at run time; after `if:` you may omit the `${{ }}`.

There are three design principles: **one workflow does one thing** (keep CI, deployment and scheduled cleanup separate); **fail fast**, putting cheap checks first or running them in parallel; and **reproducibility**, pinning action versions (to a commit SHA when strictness matters) and not depending on undeclared versions of preinstalled tools.
:::tip[💡 Tip]
Extract commonly used step combinations into a composite action (under `.github/actions/`), or extract a whole workflow into a reusable workflow (triggered with `workflow_call`), so several repositories can share the same CI logic and you only change it in one place.
:::
:::warning[⚠️ Common mistake]
Writing a string incorrectly or forgetting the quotes in an `if` condition is a common cause of a workflow “silently not running”. For example, `if: github.ref == 'refs/heads/main'` is correct; writing `refs/head/main` or omitting the `refs/heads/` prefix means the condition is never true, so the job is skipped without any error. When troubleshooting, first check the Actions page to see whether the job shows as skipped.
:::
:::example[📝 Example 1: Designing trigger conditions]
**Problem**: A project wants CI to run on pushes to `main`; CI to run when a PR is opened; a full regression test to run every night at 18:00 UTC; and maintainers to be able to trigger it manually. Write the `on` block.

**Steps**:

1. Limit both `push` and `pull_request` with `branches: [main]`.
2. Use cron in `schedule` to express 18:00 UTC every day: `'0 18 * * *'`, and add `workflow_dispatch` for manual triggering.

**Solution**:

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 18 * * *'
  workflow_dispatch:
```
:::
:::example[📝 Example 2: Parallelism and dependencies]
**Problem**: A workflow has four jobs: `lint`, `test`, `build` and `deploy`. Requirements: the first three run in parallel, `deploy` must wait until all three have succeeded, and it only runs on the `main` branch. Write the job skeleton.

**Steps**:

1. `lint`, `test` and `build` do not declare `needs`, so they naturally run in parallel.
2. `deploy` declares `needs: [lint, test, build]` and adds `if: github.ref == 'refs/heads/main'`.

**Solution**:

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm test}]
  build:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run build}]
  deploy:
    needs: [lint, test, build]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "deploy"}]
```
:::
:::quiz[🧠 Quiz 3-1]
**1. When two jobs do not declare `needs` between them, how do they run?**
- [x] In parallel, each on its own virtual machine
- [ ] In sequence, in the order they appear in the file
- [ ] Only the first one runs

> Explanation: Jobs run in parallel by default; you must declare dependencies explicitly with `needs` for a job to wait for its prerequisites to succeed.

**2. Which time zone does the cron time in a `schedule` trigger use?**
- [x] UTC
- [ ] The repository owner's local time zone
- [ ] The time zone of the region where the virtual machine is located

> Explanation: GitHub Actions schedules are always calculated in UTC, so watch out for the time difference when converting to local time.

**3. What is the best way to pass a version-number string between jobs?**
- [x] Job outputs together with `$GITHUB_OUTPUT`
- [ ] Read the other job's filesystem directly
- [ ] Write the version number into the commit message and parse it

> Explanation: Each job runs on a fresh virtual machine and they do not share files; use outputs for small strings and artifacts for larger files.

**4. If a required check does not run because of `paths` filtering, what may happen to the PR?**
- [x] It waits forever for that check and cannot be merged
- [ ] GitHub automatically marks that check as passed
- [ ] The PR is closed automatically

> Explanation: A check required by branch protection stays in a waiting state if it never runs; the fix is to always trigger the workflow and skip conditionally inside the job.
:::

## 3-2 Matrix, cache and artifacts

When the same test suite has to run on several versions and several operating systems, copying the job over and over is the worst approach. A **matrix** lets you expand one definition into many job combinations:

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      max-parallel: 4
      matrix:  # 以下組合相乘展開
        os: [ubuntu-latest, windows-latest, macos-latest]
        node: [18, 20, 22]
        exclude: [{os: macos-latest, node: 18}]
        include: [{os: ubuntu-latest, node: 22, experimental: true}]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: "${{ matrix.node }}", cache: npm}
      - run: npm ci && npm test
```

- `fail-fast: false` means that when one combination fails, the other combinations still run to completion (the default `true` cancels the remaining combinations); `max-parallel` limits how many combinations run at once; `exclude` removes combinations you do not need, and `include` adds combinations or extra fields to them.
- The number of combinations multiplies: 3 operating systems × 3 versions = 9 jobs. Be restrained when designing and only test combinations you genuinely support, otherwise both cost and waiting time will balloon.

**Cache speeds up repeated downloads.** Every run starts on a fresh virtual machine, and re-downloading dependencies is often the slowest step. Many `setup-*` actions have a built-in cache option, such as `cache: npm` in `actions/setup-node`; when you need finer control, use `actions/cache`:

```yaml
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: "${{ runner.os }}-npm-${{ hashFiles('package-lock.json') }}"
          restore-keys: "${{ runner.os }}-npm-"
      - run: npm ci
```

The `key` is the cache's identifying string, and `hashFiles` is commonly used to fold the lock file's contents into it: if the lock file is unchanged you get a full cache hit; if it changes, the key differs, so the prefix in `restore-keys` is used to find the most recent old cache and fill in the difference. Keep three things in mind: first, cache is a **speed-up, not a correctness guarantee**, and the workflow must still run correctly when no cache exists; second, caches have a size limit and an eviction policy, and caches that go unused for a long time are cleared; third, **never put sensitive data in the cache**, because anyone who can trigger the workflow may be able to read it.

**Artifacts save and pass files.** For build outputs, test reports, coverage reports and other files that you want to “keep after the run to look at, or hand to the next job”, upload with `actions/upload-artifact` and download with `actions/download-artifact`:

```yaml
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/, retention-days: 7}
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/}
      - run: echo "部署 dist/ 的內容"
```

Cache and artifacts are easy to confuse, so remember the division of labour: **cache is for speeding up the next run (dependencies), while an artifact is an output of this run (build results, reports)**. You can also set `if: always()` on an artifact so that reports are still uploaded when tests fail, making later troubleshooting easier; `retention-days` controls how many days they are kept, avoiding unlimited accumulation.
:::tip[💡 Tip]
Upload logs and screenshots automatically when tests fail: add `if: failure()` to the upload-artifact step, so it takes up no space normally but the evidence is complete when something goes wrong.
:::
:::warning[⚠️ Common mistake]
Hard-coding the `key` as a fixed string (for example `key: npm-cache`) leaves the cache stuck with the contents from the very first run; after dependencies are updated you still cannot read the new versions, leading to “works locally, weird in CI” problems. The key must include something that reflects content changes, such as `hashFiles` of the lock file.
:::
:::example[📝 Example 1: Counting matrix combinations]
**Problem**: A matrix defines `os: [ubuntu-latest, windows-latest]` and `python: ['3.11', '3.12', '3.13']`, and `exclude`s the `windows-latest` + `3.11` combination. How many jobs are produced in total?

**Steps**:

1. Base combinations: 2 × 3 = 6.
2. `exclude` removes 1 combination, so 6 − 1 = 5.

**Solution**: 5 jobs.
:::
:::example[📝 Example 2: Cache or artifact?]
**Problem**: For each of the following three kinds of files, is cache or artifact appropriate? A. Downloaded npm package cache; B. The built `dist/`, to be handed to the deploy job; C. Screenshot reports from failed tests.

**Steps**:

1. A exists to speed up the next run → cache.
2. B and C are outputs and evidence from this run, to be passed between jobs or kept for inspection → artifacts (C can add `if: failure()`).

**Solution**: Use cache for A, and artifacts for B and C.
:::
:::quiz[🧠 Quiz 3-2]
**1. What does `fail-fast: false` do?**
- [x] When one matrix combination fails, the other combinations still run to completion
- [ ] It makes all combinations run faster
- [ ] It automatically re-runs once on failure

> Explanation: By default, fail-fast cancels the remaining combinations; setting it to false lets you see the results of all combinations in one go.

**2. Why should the cache `key` include `hashFiles('package-lock.json')`?**
- [x] So a new key is produced when the lock file changes, avoiding a stale dependency cache
- [ ] To make the key look more professional
- [ ] Because a key cannot contain a fixed string

> Explanation: The key must reflect content changes; when the lock file changes you use a new cache, and with restore-keys you can still partially hit the old cache.

**3. What should you use to hand build outputs to the next job for deployment?**
- [x] `actions/upload-artifact` and `actions/download-artifact`
- [ ] Cache, because it is faster
- [ ] Commit the outputs back to the repository

> Explanation: Artifacts are the mechanism for passing this run's outputs between jobs; cache is for speeding up future runs.

**4. Which of the following should not be put in the cache?**
- [x] A deployment access token
- [ ] Downloaded dependencies
- [ ] Intermediate compiler outputs

> Explanation: The cache may be readable by people who can trigger the workflow, so sensitive data belongs in secrets, not in the cache.
:::

## 3-3 Secrets, environments and deployment approval

Deployments need sensitive data such as tokens, passwords and signing keys. **Secrets** are GitHub's encrypted storage: you create them in the repository (or organization, or environment) settings, reference them in a workflow with `${{ secrets.NAME }}`, and their values are automatically masked in the run log.

```yaml
    steps:
      - name: 部署
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

- **Never write sensitive data into code or workflow files**, and do not `echo` it out for testing either; masking is not foolproof, and encoded or split values may bypass it. Pass it to commands through `env` rather than embedding it directly in the `run` string.
- Distinguish **secrets** (sensitive) from **vars** (non-sensitive settings such as the deployment region or a feature toggle, referenced with `${{ vars.NAME }}` and publicly viewable). PRs from forks **cannot access secrets**; this is a deliberate security design, so do not design a flow that requires “fork PRs must also deploy”.

**Environments make deployment targets first-class citizens.** After creating environments such as `staging` and `production` in the repository settings, a job can declare `environment: production` and gain three kinds of protection:

1. **Required reviewers**: someone must approve before the job runs, which suits production deployments.
2. **Wait timer** and **deployment branch restrictions**: after approval, wait a while longer before running (leaving a window to cancel), and only allow specific branches or tags to deploy to that environment.

An environment also has its own dedicated secrets and vars, so the `production` token cannot be read by a `staging` job; an environment can also have a URL, so a link is shown on the PR and repository pages after deployment completes:

```yaml
  deploy-production:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: {name: production, url: https://example.com}
    steps:
      - uses: actions/download-artifact@v4
        with: {name: dist}
      - name: 部署到正式環境
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

When secrets share a name, the precedence is: the environment level overrides the repository level, and the repository level overrides the organization level.

A more advanced approach is **OIDC (OpenID Connect)**: the workflow obtains a short-lived identity token from GitHub and exchanges it with a cloud provider for temporary credentials, so there is no long-lived cloud key to store at all. To enable it, add `id-token: write` to the job's `permissions` and use the login action provided by the cloud provider. Prefer OIDC whenever you can, because with no long-lived key there is no key leakage or rotation to worry about.
:::tip[💡 Tip]
Split “build” and “deploy” into two jobs and pass the output between them with an artifact. That way you do not need to rebuild while waiting for deployment approval, and what the approver sees is exactly the output that is about to be deployed.
:::
:::warning[⚠️ Common mistake]
Printing secrets in a step for debugging (even only part of one) is a very dangerous habit. The right approach is to check “whether it is set” rather than “what the value is”, for example by printing its length or only whether it is empty; if you really suspect the value is wrong, just re-enter it on the settings page.
:::
:::example[📝 Example 1: Secrets or vars?]
**Problem**: For each of the following settings, should it go in secrets or vars? A. A deployment token; B. The deployment region `ap-east-1`; C. A database password; D. A toggle for whether the new interface is enabled.

**Steps**:

1. A and C are sensitive credentials → secrets; B and D are non-sensitive settings that do no harm if public → vars.

**Solution**: Use secrets for A and C; use vars for B and D.
:::
:::example[📝 Example 2: Designing production environment protection]
**Problem**: A team requires that only the `main` branch can deploy to production, that a maintainer must approve before deployment, and that the production token cannot be read by other jobs. Explain how to set this up.

**Steps**:

1. Create a `production` environment, allow only `main` as a deployment branch, and set the required reviewers to the maintainers.
2. Store the token as a secret dedicated to the `production` environment, and have the deployment job declare `environment: production`.

**Solution**: Combine the environment's branch restriction, required reviewers and environment-specific secret to achieve this.
:::
:::quiz[🧠 Quiz 3-3]
**1. Why can a workflow triggered by a PR from a fork not access secrets?**
- [x] To stop strangers from obtaining the repository's sensitive credentials through a PR
- [ ] Because forks have slower networks
- [ ] Because secrets can only be used with scheduled triggers

> Explanation: This is a deliberate security design; code in a fork PR is untrusted and must not touch sensitive data.

**2. Where should a non-sensitive setting value (such as the deployment region) be stored?**
- [x] In vars, referenced with `${{ vars.NAME }}`
- [ ] In secrets, because that is safer
- [ ] Hard-coded into every command

> Explanation: Vars are designed for non-sensitive settings and can be viewed publicly; secrets should hold only genuinely sensitive data.

**3. What do an environment's required reviewers do?**
- [x] Someone must approve before the job runs, which suits production deployments
- [ ] They automatically review code quality
- [ ] They make the job run faster

> Explanation: Required reviewers are a deployment approval mechanism; the job pauses and waits for the designated people to approve.

**4. What is the advantage of OIDC over a long-lived cloud key?**
- [x] It uses a short-lived token to obtain temporary credentials, so there is no long-lived key to store or rotate
- [ ] It runs faster
- [ ] It needs no network connection

> Explanation: OIDC lets a workflow exchange a short-lived identity for temporary credentials, eliminating the risk of a long-lived key leaking.
:::

## 3-4 Permissions, cost and debugging

**Narrow permissions to the minimum scope.** Every job receives an automatically generated `GITHUB_TOKEN`, and its default permissions may be broader than needed. Declare `permissions` at the workflow or job level and grant only what is necessary:

```yaml
permissions: {contents: read}

jobs:
  release:
    runs-on: ubuntu-latest
    permissions: {contents: write, pull-requests: write}  # 建 release、留言
    steps: [{uses: actions/checkout@v4}, {run: echo "建立 release"}]
```

Give read-only CI only `contents: read`; only open up more in a job when it needs to comment, create a release or push a package. The smaller the permissions, the more limited the damage if a third-party action misbehaves or is compromised. For the same reason, third-party actions should be pinned to a version, and to a full commit SHA when strictness matters, so that a moved tag cannot quietly swap in different code.

**Concurrency prevents runs from trampling each other.** When the same PR is pushed to several times in a row, the old CI has not finished before the new one starts, wasting resources and potentially letting deployments overwrite each other. Use `concurrency` to serialize runs in the same group or cancel the old ones:

```yaml
concurrency: {group: "ci-${{ github.ref }}", cancel-in-progress: true}
```

The `group` is the grouping key: runs on the same branch belong to the same group. `cancel-in-progress: true` means a new run cancels the old run in the same group when it starts, which suits CI; deployments usually set it to `false` so that a deployment in progress runs to completion and new ones queue up, avoiding a deployment being cut off halfway.
**Timeouts prevent endless waiting.** A job can run for up to 6 hours by default, so one stuck command can burn a large number of minutes for nothing. Set `timeout-minutes` on jobs and key steps so anomalies fail early:
```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - {run: npm test, timeout-minutes: 10}
```

**Cost mainly comes from run minutes.** Actions minutes for private repositories have quotas and billing, and different operating systems have different multipliers (Linux is cheapest, then Windows, then macOS), so: do not use macOS for anything that can run on Linux; keep matrix combinations restrained; use `paths` filtering to skip unrelated changes; use cache to shorten every run; and use concurrency to cancel outdated runs. Public repositories usually get standard runners for free, but you should still avoid pointless waste, because waiting time is itself a cost.

**Debugging starts with the log.** On the Actions page you can expand the log step by step, and failed steps are marked in red. Useful debugging techniques include:

- **Re-run failed jobs**: re-run only the failed parts, which suits temporary network faults; but if it only passes after re-running every time, the tests are unstable, and you should fix the tests rather than develop a re-running habit.
- **Enable debug logging and inspect the context**: add `ACTIONS_STEP_DEBUG: true` to secrets or vars for a detailed log; temporarily add a step that prints non-sensitive context such as `github.event_name` and `github.ref` to confirm your conditions behave as expected.
- **Reproduce locally and validate the YAML first**: run the step commands one by one on your own machine to distinguish command errors from environment differences; indentation errors are a common reason a workflow fails to start, so check with an editor YAML extension or `actionlint` before pushing.
:::tip[💡 Tip]
Give every step a clear `name`. Seeing “Run unit tests” in the log makes it much easier to locate the failure than seeing a long command, and team members can follow the flow more easily too.
:::
:::warning[⚠️ Common mistake]
Setting `permissions` to `write-all`, or not declaring it at all, is the most common overly broad permissions problem. In particular, for workflows that handle external input (such as automatically commenting based on issue contents), overly broad permissions could be exploited to tamper with the repository. The principle is: read-only by default, and open up write access item by item only in the jobs that need it.
:::
:::example[📝 Example 1: Choosing concurrency settings]
**Problem**: A is CI for a PR and B is a production deployment. What `concurrency` settings suit each of them?

**Steps**:

1. CI only cares about the latest commit, so old runs can be cancelled → use the branch or PR number as the `group`, with `cancel-in-progress: true`; a deployment must not be interrupted → use the environment name as the `group`, with `cancel-in-progress: false`.

**Solution**: Cancel old runs for CI; queue and wait for deployments.
:::
:::example[📝 Example 2: CI ran for 5 hours before failing]
**Problem**: A job occasionally gets stuck for hours before timing out and failing, wasting a large number of minutes. How should this be improved?

**Steps**:

1. Based on the normal run time (for example 8 minutes), set `timeout-minutes: 15` on the job and a shorter timeout on the suspect step.
2. Enable debug logging or upload a log artifact on failure, find the stuck command and fix the root cause.

**Solution**: Stop the bleeding with a timeout first, then find the cause of the hang from the log.
:::
:::quiz[🧠 Quiz 3-4]
**1. What is the purpose of `permissions: contents: read`?**
- [x] To narrow the GITHUB_TOKEN to read-only, reducing the damage if a third-party action misbehaves
- [ ] To make the workflow run faster
- [ ] To make the repository read-only so nobody can push

> Explanation: Permissions control what the token used by that run can do; least privilege is a basic security principle.

**2. Why is `cancel-in-progress` usually set to `false` for production deployments?**
- [x] To avoid cancelling a deployment halfway through; new deployments queue up and wait
- [ ] Because deployments cannot use concurrency
- [ ] To make deployments run faster

> Explanation: CI can cancel old runs, but interrupting a deployment can leave things in an inconsistent state, so deployments should queue.

**3. What problem does `timeout-minutes` mainly solve?**
- [x] Failing early when a command gets stuck, instead of wasting hours of minutes
- [ ] Automatically speeding things up when the network is slow
- [ ] Making schedules more punctual

> Explanation: A job can run for as long as 6 hours by default; a reasonable timeout exposes anomalies early and controls cost.

**4. If a workflow never starts at all and there is no record of it on the Actions page, what should you suspect first?**
- [x] A YAML syntax or indentation error, so the file cannot be parsed
- [ ] The repository has too few stars
- [ ] Your computer's time zone setting is wrong

> Explanation: If YAML parsing fails, the workflow is never registered; checking with an editor extension or actionlint before pushing avoids this.
:::
:::try[🧪 Try it]
1. In a practice repository, create a CI workflow that triggers on pushes to `main` and on `pull_request`, with lint and test as two parallel jobs.
2. Turn the test job into a matrix covering at least two versions, and set `fail-fast: false`.
3. Add cache for the dependencies, with the key including `hashFiles` of the lock file, and compare the run times of two executions.
4. Create a `staging` environment with yourself as a required reviewer, add a deployment job that declares that environment, push, and complete the approval flow on the Actions page.
5. Add `permissions: contents: read`, `concurrency` and `timeout-minutes` to the workflow, push twice in a row, and observe whether the old run is cancelled.
:::
:::challenge[🔥 Challenge]
1. Extract the common CI steps into a composite action or reusable workflow so two repositories can share them, and think about how versions should be managed.
2. Design a release workflow that “only runs when a tag is pushed”: build, produce an artifact and create a release, and explain which permissions need to be opened up.
3. Estimate how many jobs a workflow with a matrix of 3 operating systems × 4 versions produces on each trigger; if each job averages 5 minutes, discuss how to reduce cost through trimming combinations and using cache.
:::
:::key[🔑 Key terms]
**workflow**: An automation flow definition, stored in `.github/workflows/`. **trigger**: The event that starts a workflow, such as `push`, `pull_request` or `schedule`. **job**: A set of work that runs on its own virtual machine; dependencies are declared with `needs`. **step**: A single task executed in order within a job, of either the `uses` or `run` kind. **matrix**: A mechanism that expands one definition into multiple version / operating system combinations. **cache**: Stored content such as dependencies, used to speed up the next run. **artifact**: An output file from this run, which can be passed between jobs and downloaded for inspection. **secrets**: Encrypted sensitive values, automatically masked in the log. **vars**: Non-sensitive setting values. **environment**: A deployment target where you can set approval, wait time and branch restrictions. **OIDC**: Exchanging a short-lived identity token for temporary cloud credentials, with no long-lived key to store. **permissions**: A declaration limiting the scope of the `GITHUB_TOKEN`. **concurrency**: A mechanism controlling whether runs in the same group are serialized or old runs are cancelled. **timeout-minutes**: The maximum run time for a job or step.
:::
:::exam[🏆 Chapter 3 test]
**1. Which trigger suits “deploy only when a maintainer presses a button manually”?**
- [x] `workflow_dispatch`
- [ ] `push`
- [ ] `schedule`

> Explanation: `workflow_dispatch` provides manual triggering and can be combined with inputs so the operator can choose parameters.

**2. Job A must wait until job B succeeds before running. How should this be written?**
- [x] Declare `needs: B` in A
- [ ] Just write A after B
- [ ] Declare `after: B` in A

> Explanation: Jobs run in parallel by default; dependencies must be declared explicitly with `needs`.

**3. A matrix has 2 operating systems × 3 versions. With no trimming, how many jobs does it produce?**
- [x] 6
- [ ] 5
- [ ] 3

> Explanation: Matrix combinations multiply: 2 × 3 = 6.

**4. How do cache and artifacts divide the work?**
- [x] Cache speeds up the next run, while artifacts save this run's outputs
- [ ] Cache saves outputs, while artifacts speed up the next run
- [ ] The two are exactly the same, just with different names

> Explanation: Dependencies go in the cache; build results and reports go in artifacts.

**5. What is the safest way to pass a sensitive token in a workflow?**
- [x] Pass it into the command through `env`, without printing it or writing it to a file
- [ ] Write it directly in the `run` command string
- [ ] Write it into the code and exclude it with `.gitignore`

> Explanation: Passing it through an environment variable avoids shell expansion and exposure in process listings; sensitive data never goes into version control.

**6. What should you use when a production deployment needs human approval first?**
- [x] An environment's required reviewers
- [ ] Adding `sleep` to the command to wait
- [ ] Splitting the deployment job into two

> Explanation: An environment's required reviewers pause the job while it waits for approval, which is the standard deployment approval mechanism.

**7. What is the recommended `permissions` setting for read-only CI?**
- [x] `contents: read`
- [ ] `write-all`
- [ ] Do not declare it; the default is safest

> Explanation: The least-privilege principle: read-only by default, opening up write access item by item in a job only when needed.

**8. The same PR is pushed to repeatedly and the old CI has not finished yet. What is the best way to handle this?**
- [x] Group runs with `concurrency` and set `cancel-in-progress: true`
- [ ] Just wait for the old CI to finish
- [ ] Delete the PR and open a new one

> Explanation: CI only cares about the latest commit, so cancelling outdated runs saves time and minutes.

**9. Which of the following best reduces Actions cost for a private repository?**
- [x] Use Linux runners, keep matrix combinations restrained, and make good use of cache and path filtering
- [ ] Switch everything to macOS runners
- [ ] Merge all jobs into one extra-long job

> Explanation: Minutes multiplied by the operating system rate are the main cost; reducing combinations, shortening run time and skipping unrelated triggers are the most effective measures.

**10. Tests occasionally fail but pass when re-run. What is the right attitude?**
- [x] Treat them as unstable tests, find the root cause and fix it
- [ ] Just get into the habit of re-running every time
- [ ] Delete that test

> Explanation: Re-running only handles occasional infrastructure faults; repeated instability means the test or the code has a problem that must be fixed.
:::
