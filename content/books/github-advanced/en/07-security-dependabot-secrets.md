---
title: 'Security: Dependabot, Secret Scanning and Permissions'
order: 7
level: 3
minutes: 26
summary: 'Learn to manage security risks in a GitHub repository: read Dependabot alerts, configure version updates, handle leaked secrets, and apply the principle of least privilege to tokens, Actions permissions and two-factor authentication.'
---

:::note[📌 Chapter overview]
Most security problems in a project do not come from code you wrote yourself. They come from three places: known vulnerabilities in third-party packages you use, secrets accidentally committed to the repository, and account and token permissions granted too broadly. This chapter introduces three lines of defence built into GitHub: Dependabot watches your dependencies, secret scanning intercepts and finds leaked secrets, and the principle of least privilege keeps the damage as small as possible even when something does go wrong.
:::

## 7-1 Dependency risk and Dependabot alerts

Modern projects are rarely written from scratch. A website may use dozens of direct dependencies, and each of those packages in turn depends on other packages, called **transitive dependencies**. Added together, the third-party code a project actually runs is often far more than the code its authors wrote. If just one of those packages turns out to have a security vulnerability, the whole project can be affected. That is **dependency risk**, part of what is known as supply-chain risk.

GitHub provides three features that work together for this:

- **Dependency graph**: automatically parses manifest files such as `package.json`, `requirements.txt` and `Gemfile.lock`, and lists every package and version the project uses, under "Insights → Dependency graph" in the repository.
- **Dependabot alerts**: compares the dependency graph against the GitHub Advisory Database, and raises an alert on the "Security" tab when a version you use has a known vulnerability.
- **Dependabot security updates**: when enabled, Dependabot automatically opens a pull request that upgrades the vulnerable package to a fixed version.

Every alert contains several important pieces of information, and you should check each one as you read it:

| Field | Meaning | How to judge it |
| --- | --- | --- |
| Severity | Critical / High / Moderate / Low | Deal with Critical and High first |
| Vulnerable versions | The range of affected versions | Check whether you fall within the range |
| Patched version | The fixed version | Your upgrade target |
| CVE / GHSA ID | The public identifier of the vulnerability | Look up the details and impact |
| Dependency | Whether it is a direct or transitive dependency | Transitive ones usually mean upgrading the parent package |

The standard process for handling an alert is:

1. **Check the severity and the conditions for exploitation first**: the vulnerability description explains what conditions trigger it, for example "when processing untrusted input". If your project does not use that feature at all, the risk is lower, but it should still go into your remediation plan.
2. **Upgrade to the fixed version**: prefer merging the security update PR that Dependabot opened; if there is no automatic PR, update the manifest by hand and regenerate the lock file.
3. **Run tests before merging**: an upgrade can bring incompatible changes, so merge only after CI passes.
4. **Mitigate first if you cannot upgrade right away**: for example, temporarily disable the related feature or restrict where input can come from, and leave a note and a deadline on the alert.
5. **Dismiss only with a reason**: GitHub lets you close an alert for reasons such as "false positive" or "risk is acceptable", but state the reason clearly; do not dismiss alerts just to make the list look clean.

One more situation deserves special attention: **there is no fixed version**. Then you may need to switch to a different package, move to a new version of the parent package, or avoid the problematic usage in your own code. The alert page and the security advisory usually suggest what to do.

To enable these features, turn on Dependency graph, Dependabot alerts and Dependabot security updates under "Settings → Code security" in the repository. Alerts are enabled by default for public repositories; private repositories need them turned on manually (some advanced features depend on your plan).

:::tip[💡 Tip]
Add the "Security" tab to your weekly routine checks, and subscribe to email or notifications for alerts. Vulnerabilities are often exploited soon after they are published, so dealing with an alert on the day it appears is far safer than clearing a month's worth at once.
:::

:::warning[⚠️ Common mistake]
Dismissing an alert as soon as you see it, or upgrading only the manifest without updating the lock file. The first hides the risk instead of solving it; the second leaves the version actually installed at the vulnerable one, and the alert will not go away.
:::

:::example[📝 Example 1: Which alert should you handle first?]
**Problem**: A repository shows three alerts at once: A. High severity, in a package that processes files uploaded by users; B. Low severity, in a package used only by a local development tool; C. Critical severity, but the affected feature is not enabled in the project. Which one should you handle first?

**Steps**:

1. Look at severity first: C is Critical, A is High and B is Low.
2. Then look at the conditions for exploitation: A processes untrusted input, so its real exposure is the highest; C's feature is not enabled, so its short-term risk is lower; B is used only in the development environment.
3. So fix A first, schedule C immediately after (so it is not forgotten if the feature is enabled later), and handle B as part of routine updates.

**Answer**: Handle A first, then C, and B last. Severity and actual exposure have to be judged together.
:::

:::example[📝 Example 2: What if a transitive dependency is vulnerable?]
**Problem**: An alert says the vulnerable package is a transitive dependency, and it is not in your `package.json` at all. What should you do?

**Steps**:

1. On the alert page or in the dependency graph, check which direct dependency brought it in.
2. First check whether that direct dependency has a new version that uses a fixed transitive dependency; if so, upgrade the direct dependency.
3. If not, use your package manager's override mechanism (for example npm's `overrides`) to pin a safe version, and record the reason in the PR description.
4. After upgrading, regenerate the lock file, confirm the alert disappears, and run the tests.

**Answer**: Fix a transitive dependency by upgrading the parent package or overriding the version, rather than ignoring it because "I didn't install it directly".
:::

:::quiz[🧠 Quiz 7-1]
**1. Where does Dependabot alerts get its data, and how does it compare?**
- [x] It compares the package versions in the dependency graph against the GitHub vulnerability database
- [ ] It scans the code for typos
- [ ] It checks the commit message format

> Explanation: Dependabot first learns which packages and versions you use from the dependency graph, then compares them against the Advisory Database and raises an alert when a known vulnerability matches.

**2. Which of the following is a transitive dependency?**
- [x] A package that a package you installed itself depends on
- [ ] A package mentioned in the README
- [ ] A package used only in tests

> Explanation: Packages listed directly in the manifest are direct dependencies; packages those packages bring in are transitive dependencies, and they carry risk just the same.

**3. You receive a High severity alert. What is the better first step?**
- [x] Check the affected versions, the fixed version and the triggering conditions, then plan the upgrade
- [ ] Dismiss it immediately to make the list clean
- [ ] Delete the whole repository

> Explanation: First understand the impact and the fixed version, then upgrade and test; dismissal is only for false positives or risks you have assessed as acceptable.

**4. After upgrading a package, the alert still does not disappear. What is the most common cause?**
- [x] The lock file was not updated, so the version actually installed is still the vulnerable one
- [ ] A GitHub server outage
- [ ] An incorrect branch name

> Explanation: The manifest states a version range, while the lock file pins the actual version; both must be updated before the alert clears.
:::

## 7-2 Configuring Dependabot version updates

The security updates from the previous section open a PR only when there is a vulnerability. **Dependabot version updates**, by contrast, check all your dependencies on a schedule and proactively open PRs to upgrade packages to the latest version, so the project does not fall too far behind and make future upgrades painful. The configuration file lives at `.github/dependabot.yml` in the repository.

A basic example looks like this:

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

Here is what each item means:

- **`package-ecosystem`**: the package ecosystem, for example `npm`, `pip`, `bundler`, `cargo` or `github-actions`. Write one entry for each ecosystem the project uses; `github-actions` keeps the action versions in your workflows up to date, which is easy to forget.
- **`directory`**: the directory containing the manifest file. In a monorepo with several subprojects, write one entry per directory.
- **`schedule.interval`**: how often to check: `daily`, `weekly` or `monthly`. For most projects `weekly` is enough; checking more often only creates PR noise.
- **`open-pull-requests-limit`**: the maximum number of update PRs open at the same time, so dozens of PRs do not flood in at once.
- **`labels`**: labels to apply automatically, which makes filtering and automation easier.

Advanced settings give you more control over updates:

```yaml
    groups:
      minor-and-patch:
        update-types:
          - "minor"
          - "patch"
    ignore:
      - dependency-name: "some-package"
        versions: [">= 3.0.0"]
    commit-message:
      prefix: "chore(deps)"
```

- **`groups`**: combine updates for several packages into a single PR, for example bundling all minor and patch updates together, which greatly reduces the number of PRs; major updates stay in their own PRs for individual review.
- **`ignore`**: temporarily ignore a package or a version range, for example when a new version is known to be incompatible. Ignoring should come with a reason and be reviewed regularly, not left in place forever.
- **`commit-message.prefix`**: makes Dependabot's commits follow your team's message conventions.

Principles for handling update PRs:

1. **Let CI be the gatekeeper**: an update PR must pass tests before merging; if the project has no tests, at least start it manually once to confirm the main features work.
2. **Review major updates one by one**: read the package's release notes and check for breaking changes.
3. **Do not leave them sitting**: a PR left open grows older and accumulates conflicts; if you do not want an update, use the `@dependabot ignore` command or configure `ignore`, and record the reason.
4. **You can give commands in PR comments**: for example `@dependabot rebase` updates the branch, and `@dependabot recreate` regenerates the PR.

Note that version updates and security updates are two independent switches. Even without a `dependabot.yml`, as long as security updates are enabled you will still receive fix PRs when a vulnerability appears; conversely, configuring only version updates without enabling alerts leaves you without vulnerability notifications. Enable both together.

:::tip[💡 Tip]
Use `groups` to bundle minor and patch updates into one PR, and review major updates separately. That usually adds only one or two PRs a week, so the team does not start ignoring Dependabot because of the noise.
:::

:::warning[⚠️ Common mistake]
Setting `schedule.interval` to `daily` without an `open-pull-requests-limit`, so PRs clog up the repository and the team simply turns Dependabot off. The frequency and the limit have to match the speed at which the team can actually review.
:::

:::example[📝 Example 1: Write the configuration for a Python project]
**Problem**: A Python project has its `requirements.txt` in the root directory. You want updates checked once a week, with at most 3 PRs open at a time. Write the `dependabot.yml`.

**Steps**:

1. The file always goes at `.github/dependabot.yml` and starts with `version: 2`.
2. Set the ecosystem to `pip` and the directory to `/`.
3. Set the schedule to `weekly` and the limit to `3`.

**Answer**:

```yaml
version: 2
updates:
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 3
```
:::

:::example[📝 Example 2: What if there are too many update PRs?]
**Problem**: The team complains that there are more than a dozen Dependabot PRs every week and they cannot keep up. What can you adjust?

**Steps**:

1. Use `groups` to combine minor and patch updates into a single PR.
2. Change `schedule.interval` to `weekly` or even `monthly` (security updates are unaffected and still open PRs immediately).
3. Set `open-pull-requests-limit` to control how many are open at once.
4. Use `ignore` for packages that cannot be upgraded for now, and record the reason.

**Answer**: Grouping, a lower frequency, a limit and ignoring special cases together bring the noise down to a manageable level.
:::

:::quiz[🧠 Quiz 7-2]
**1. Where does the Dependabot version updates configuration file go?**
- [x] `.github/dependabot.yml`
- [ ] `README.md`
- [ ] `.gitignore`

> Explanation: The configuration file always lives at `.github/dependabot.yml`, and Dependabot reads it automatically.

**2. What is `package-ecosystem: "github-actions"` for?**
- [x] Updating the action versions used in workflows
- [ ] Updating your GitHub account settings
- [ ] Deleting old workflows

> Explanation: Actions are dependencies too; they can go out of date or contain vulnerabilities, so they belong under Dependabot management.

**3. What problem does the `groups` setting mainly solve?**
- [x] Combining several updates into one PR to reduce the number of PRs
- [ ] Splitting team members into groups
- [ ] Encrypting the package manifest

> Explanation: Grouping bundles similar updates together, for example all minor and patch updates into a single PR for review.

**4. How do version updates and security updates relate to each other?**
- [x] They are two independent features and should both be enabled
- [ ] You can only choose one of them
- [ ] Version updates automatically replace security updates

> Explanation: Security updates fix known vulnerabilities immediately; version updates keep you current on a schedule. The two complement each other, and you need both.
:::

## 7-3 Secret scanning and handling leaks (revoke, rotate, purge history)

A **secret** is any credential that should not be public: an API key, an access token, a password, a private key, a database connection string, and so on. Once a secret is committed to Git, the problem is far bigger than with an ordinary file, because Git keeps the complete history: even if the next commit deletes it, anyone can retrieve it from an old commit. With a public repository, assume the secret was scanned and collected by automated programs the moment it was pushed.

GitHub's line of defence is **secret scanning**, which works at two moments:

- **Push protection**: checks the content at the moment you run `git push`; if it detects a secret in a known format, it rejects the push outright and tells you where the secret is. This is the ideal interception point, because the secret never reaches the remote at all.
- **Secret scanning alerts**: continuously scans the repository's entire history and new commits, and raises an alert on the "Security" tab when it finds a suspected secret, including the secret type, where it appears, and whether it is still valid (validity checks are supported for some types).

It recognises the secret formats of many services, such as GitHub tokens, cloud service keys and payment service keys. It cannot detect custom-format passwords, so you cannot rely on it alone; prevention still depends on habit: always keep secrets in environment variables or in GitHub **Actions secrets** / **Codespaces secrets**, and list files such as `.env` in `.gitignore`.

If a secret has already leaked, the order in which you act matters enormously. **The first step is always to revoke, not to delete the file**:

1. **Revoke**: immediately go to the service that issued the secret and invalidate the old one. Once this is done, the leaked secret no longer works, which buys you time for everything that follows.
2. **Rotate**: generate a new secret and update it everywhere it is used (your local `.env`, Actions secrets, server configuration), then confirm the service works.
3. **Check the usage records**: look at the service's access logs to see whether the old secret was used abnormally while it was exposed; if it was, report it through the service's process and widen your checks.
4. **Purge history**: use a tool such as `git filter-repo` to remove the secret from every commit, then force push. This stops the secret from spreading further and lets the alert be closed, but be aware: it rewrites the hash of every commit, so all collaborators must re-clone or synchronize carefully, and copies that have already been forked or downloaded cannot be recalled.
5. **Close the alert and record what happened**: mark the outcome on the secret scanning alert, and write down the cause and the preventive measures.

Why can the order not be reversed? Because purging history takes time and cannot guarantee that no copies exist; as long as the old secret is still valid, anyone who has it can use it. Revoking is the only action that stops the bleeding immediately.

You should also distinguish **secrets from variables**: Actions variables are plain-text settings (such as a deployment environment name), while secrets are sensitive values stored encrypted and masked when displayed during a run. Putting a secret in a variable, or writing it directly in a workflow file, is the same as publishing it.

:::tip[💡 Tip]
Write your `.gitignore` (including `.env`, `*.pem` and credential files) as soon as you create a new repository, and enable push protection under "Settings → Code security". Intercepting a secret at push time is far easier than purging history afterwards.
:::

:::warning[⚠️ Common mistake]
Discovering a leaked secret and simply making a new commit that deletes it, then assuming everything is fine. The secret in the old commit still exists and may still be valid; the right approach is to revoke and rotate first, then purge history if needed.
:::

:::example[📝 Example 1: An API key pushed to a public repository]
**Problem**: You accidentally committed a `.env` file containing an API key and pushed it to a public repository, and only noticed five minutes later. List the steps to handle it.

**Steps**:

1. Immediately revoke the key in the API service's dashboard.
2. Generate a new key, update it locally and in Actions secrets, and confirm the program works.
3. Check the service's usage records for any abnormal calls.
4. Add `.env` to `.gitignore` and remove the file from the repository; assess whether you need to purge history with `git filter-repo` and notify collaborators.
5. Record the outcome on the secret scanning alert.

**Answer**: Revoke → rotate → check the records → remove the file and purge history → record what happened. Deleting the file comes after revoking, because stopping the bleeding comes first.
:::

:::example[📝 Example 2: Push protection blocks a push]
**Problem**: When you run `git push`, GitHub rejects the push and the message points to a file containing a suspected token. What should you do?

**Steps**:

1. Do not rush to bypass the protection; open the file and line number the message points to and check.
2. If it really is a secret: remove it from the file, use an environment variable or secrets instead, fix the relevant commit (for example with `git commit --amend` or an interactive rebase), then push again. Also consider whether this secret has appeared anywhere else, and rotate it directly if necessary.
3. Only if you are sure it is a false positive (for example a dummy string used in an example) should you follow the link in the message, explain the reason, and allow the push.

**Answer**: Confirm first, remove the secret and switch to secrets; bypass the protection only for a confirmed false positive, and do not get into the habit of skipping it unconditionally.
:::

:::quiz[🧠 Quiz 7-3]
**1. After a secret leaks, what is the first thing you should do?**
- [x] Revoke the old secret at the issuing service
- [ ] Delete the file containing the secret and commit
- [ ] Make the repository private

> Explanation: Revoking immediately invalidates the leaked secret; deleting the file or making the repository private does nothing to stop someone who already has the secret from using it.

**2. Why does deleting the file alone not solve a secret leak?**
- [x] The secret is still stored in old commits in the Git history
- [ ] The file restores itself automatically
- [ ] GitHub does not allow deleting files

> Explanation: Git keeps the complete history, so anyone can retrieve the secret from an old commit; you must revoke and rotate, and purge history if necessary.

**3. When does push protection act?**
- [x] It checks at the moment of `git push` and blocks pushes containing secrets
- [ ] It scans once a month
- [ ] It checks only when a PR is merged

> Explanation: Push protection intercepts a secret before it reaches the remote, which makes it the cheapest line of defence.

**4. What is the difference between Actions secrets and variables?**
- [x] Secrets are stored encrypted and masked in output; variables are plain-text settings
- [ ] The two are exactly the same
- [ ] Variables are more secure

> Explanation: Secrets must go in secrets; variables are for non-sensitive settings, and putting a secret there is the same as publishing it.
:::

## 7-4 Least privilege: tokens, Actions permissions and two-factor authentication

The **principle of least privilege** sums up the whole chapter: every account, token and automated process should be given only the minimum permissions needed to do its job. That way, even if a credential leaks or a process goes wrong, the damage stays within a small area.

A **personal access token (PAT)** is a credential programs use to access GitHub, and there are two kinds:

| Type | Characteristics | Recommendation |
| --- | --- | --- |
| Fine-grained PAT | Can be limited to specific repositories and individual permissions (read-only or read/write), and must have an expiry date | Prefer this |
| Classic PAT | Organised by scope, with coarser ranges (for example `repo` covers all repositories) | Use only when a tool does not support fine-grained tokens |

Principles when creating a token: select only the repositories you need, choose read-only over read/write wherever possible, set a short expiry (for example 30 to 90 days), and create a separate token for each purpose so they can be revoked individually. A token is shown only once, at creation, and should be stored in a password manager or in secrets, never written into code. Delete tokens immediately when they have not been used for a long time or their purpose has ended.

The **`GITHUB_TOKEN` in GitHub Actions** is a temporary token generated automatically each time a workflow runs, and it expires when the run ends. Its default permissions can be broader than necessary, so declare them explicitly in the workflow:

```yaml
permissions:
  contents: read
  pull-requests: write
```

List only the permissions you need; everything else automatically becomes `none`. For example, a workflow that only runs tests needs just `contents: read`; only one that comments on PRs needs `pull-requests: write` as well. You can also change the default permissions to read-only under "Settings → Actions → General" in the repository, so every workflow has to request write access explicitly. Note also that PRs from forks do not receive secrets by default and their `GITHUB_TOKEN` is read-only; that is a design that protects the repository, so do not loosen it for convenience.

**Account-level protection** matters just as much, because a compromised account means every repository is in trouble at once:

- **Two-factor authentication (2FA)**: enable it under "Settings → Password and authentication", preferably with an authenticator app or a passkey, and keep your recovery codes safe. An organization can require all members to enable 2FA (covered in the next chapter).
- **Review authorizations regularly**: check the OAuth apps and GitHub Apps you have authorized and remove ones you no longer use; before installing a new app, check whether the permissions it requests are reasonable.
- **SSH key management**: use a separate key for each device, and remove keys one by one when a device is lost or retired; protect private keys with a passphrase.
- **Commit signing**: sign commits with a GPG or SSH key so GitHub shows them as Verified, proving the commits really came from you.

Put together, these practices form a complete defence: the account has 2FA, tokens are narrowly scoped and expire, Actions permissions are declared item by item, secrets never enter the repository, and someone is watching for dependency vulnerabilities. If any one layer is breached, the others still limit the damage.

:::tip[💡 Tip]
Put a `permissions:` block at the top of every workflow file, starting read-only and adding items only as needed. Writing it in the file means permission changes go through code review, so nobody can quietly widen them.
:::

:::warning[⚠️ Common mistake]
For convenience, creating a classic PAT that never expires and has every permission, then sharing it everywhere. If it leaks, you have handed over your whole account; and a shared token makes it impossible to tell which purpose went wrong, or to revoke just one of them.
:::

:::example[📝 Example 1: Creating a token for a deployment script]
**Problem**: A deployment script needs to read the contents of a private repository and create releases. How should you create its token?

**Steps**:

1. Choose a fine-grained PAT.
2. Limit the repository scope to that repository only.
3. Grant only read/write access to Contents (needed to create releases), and nothing else.
4. Set the expiry to 90 days, and note the rotation date in your calendar.
5. Store the token in the deployment environment's secrets, not in the script.

**Answer**: Use a fine-grained PAT limited to one repository, limited permissions and a limited lifetime, stored in secrets.
:::

:::example[📝 Example 2: How much permission should a workflow get?]
**Problem**: One workflow only runs tests on PRs, and another automatically creates and pushes a release tag after merging. How should `permissions` be set for each?

**Steps**:

1. The test workflow only needs to read the code: `contents: read`.
2. The release workflow needs to push a tag: `contents: write`.
3. Neither needs any other permission, and anything not listed automatically becomes `none`.

**Answer**: Give the test workflow `contents: read` and the release workflow `contents: write`; grant permissions item by item according to the job, rather than write access to everything.
:::

:::quiz[🧠 Quiz 7-4]
**1. What does the principle of least privilege mean?**
- [x] Grant only the minimum permissions needed to do the job
- [ ] Giving everyone administrator access is more convenient
- [ ] Broader permissions are safer

> Explanation: The narrower the permissions, the smaller the damage when a credential leaks or a process goes wrong.

**2. What advantage does a fine-grained PAT have over a classic PAT?**
- [x] It can be limited to specific repositories and individual permissions, with an expiry date
- [ ] It never expires
- [ ] It does not need to be kept safe

> Explanation: A fine-grained PAT can narrow its scope to a single repository and the necessary permissions, which is the recommended choice today.

**3. After declaring `permissions: contents: read` in a workflow, what happens to the other permissions you did not list?**
- [x] They automatically become none
- [ ] They keep their default write access
- [ ] They all become administrator

> Explanation: As soon as you declare a permissions block, anything not listed is none and must be requested item by item.

**4. Which of the following is basic account-level protection?**
- [x] Enabling two-factor authentication (2FA) and keeping the recovery codes safe
- [ ] Writing your password in the README for easy reference
- [ ] Sharing one SSH private key across all your devices

> Explanation: 2FA means an attacker still struggles to sign in even if your password leaks; recovery codes make sure you do not lock yourself out.
:::

:::try[🧪 Try it]
1. Open one of your own repositories and check under "Settings → Code security" whether the dependency graph, Dependabot alerts, secret scanning and push protection are enabled.
2. Add a `.github/dependabot.yml` that checks for updates weekly for your project's ecosystem, and include `github-actions`.
3. Check "Settings → Developer settings" on your account, delete tokens you no longer use, and convert long-lived tokens to fine-grained ones with expiry dates.
4. Add a `permissions:` block to a workflow, keeping only the permissions it truly needs.
5. Confirm that two-factor authentication is enabled on your account, and store the recovery codes somewhere safe.
:::

:::challenge[🔥 Challenge]
1. Configure `groups` for Dependabot so minor and patch updates are bundled and major updates are separate, then observe how the number of PRs changes over a week.
2. Audit your repository's Actions secrets and variables, and confirm no secret has been put in variables by mistake and no credential is hard-coded in a workflow file.
3. Think about it: if a workflow with `contents: write` executes code from a PR, what risks could that create? Which settings could reduce those risks?
:::

:::key[🔑 Key terms]
**Dependency risk**: vulnerabilities in third-party packages affecting your project. **Dependency graph**: the package list GitHub builds automatically. **Dependabot alerts**: alerts raised when a known vulnerability is found. **Security updates**: automatic PRs that fix vulnerable packages. **Version updates**: scheduled upgrades to new versions, configured in `dependabot.yml`. **Transitive dependency**: a package brought in by another package. **Secret scanning**: scanning the repository for leaked secrets. **Push protection**: intercepting secrets at push time. **Revoke / rotate**: invalidating an old secret and issuing a new one. **Principle of least privilege**: granting only the minimum permissions needed. **Fine-grained PAT**: a personal access token with a limited scope and lifetime. **`GITHUB_TOKEN`**: the temporary token available while Actions runs. **Two-factor authentication (2FA)**: an extra layer of verification beyond your password.
:::

:::exam[🏆 Chapter 7 exam]
**1. Where does a project's dependency risk mainly come from?**
- [x] Known vulnerabilities in third-party packages, including transitive dependencies
- [ ] Having too many commits
- [ ] Branch names being too long

> Explanation: A project usually runs more third-party code than its own, so a vulnerability in any one package can affect the whole project.

**2. What do Dependabot security updates do?**
- [x] Automatically open a PR upgrading the vulnerable package to a fixed version
- [ ] Automatically delete vulnerable files
- [ ] Block all PRs

> Explanation: Security updates generate a fix PR in response to an alert; you review it, let tests pass, and merge.

**3. An alert shows Critical severity, but the affected feature is not enabled. What is the better handling?**
- [x] Schedule the upgrade and record the reason, rather than ignoring it outright
- [ ] Dismiss it immediately with no explanation
- [ ] Delete the repository

> Explanation: A disabled feature only means lower short-term risk; enabling it later, or upgrading other packages, could still expose you, so schedule the fix.

**4. What is `open-pull-requests-limit` in `dependabot.yml` for?**
- [x] Limiting how many update PRs are open at the same time
- [ ] Limiting the number of repository members
- [ ] Limiting commit size

> Explanation: Controlling the number of PRs stops update noise from clogging the repository, so the team keeps reviewing them.

**5. Which setting combines minor and patch updates into a single PR?**
- [x] `groups`
- [ ] `ignore`
- [ ] `schedule`

> Explanation: `groups` bundles similar updates together; `ignore` skips updates and `schedule` sets the frequency.

**6. After a secret leaks, what is the correct order of handling?**
- [x] Revoke → rotate → check the records → purge history
- [ ] Purge history → revoke → rotate
- [ ] Delete the file → nothing else is needed

> Explanation: Revoking stops the bleeding first, rotating restores the service, checking the records establishes the impact, and purging history comes last to stop further spread.

**7. Why can purging Git history not fully recall a leaked secret?**
- [x] Copies that have already been forked or downloaded cannot be recalled
- [ ] GitHub does not allow force pushes
- [ ] Purging history deletes the whole repository

> Explanation: Once copies have spread they cannot be taken back, which is why revoking the secret itself is the key step and purging history is only a supporting measure.

**8. When push protection blocks a push, what should the first step be?**
- [x] Confirm whether the flagged content really is a secret
- [ ] Bypass the protection unconditionally
- [ ] Turn off secret scanning

> Explanation: Confirm whether it is genuine first; if it is a secret, remove it and use secrets instead, and only allow the push with an explanation for a confirmed false positive.

**9. When creating a personal access token, which approach is safer?**
- [x] Use a fine-grained PAT limited by repository, permissions and expiry date
- [ ] Create a classic PAT that never expires and share it across all your tools
- [ ] Write the token into your code for convenience

> Explanation: Limiting scope and lifetime minimises the damage from a leak; a shared token that never expires carries the highest risk.

**10. For a workflow that only runs tests, how should `permissions` be set?**
- [x] `contents: read` is enough
- [ ] Grant write access to everything
- [ ] No setting is needed; the defaults are safest

> Explanation: Tests only need to read the code; explicitly declaring read-only access avoids overly broad default permissions.
:::
