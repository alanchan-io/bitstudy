---
title: 'Security & Dependency Management'
order: 7
level: 3
minutes: 20
summary: 'Build a security baseline for your open-source project: set up private vulnerability reporting and SECURITY.md, assess dependency and supply-chain risks, apply least privilege to secrets and tokens, and run a clear advisory and patch workflow.'
---

:::note[📌 Chapter Overview]
A widely used open-source project is part of the software supply chain itself. This chapter starts with how outsiders can report a vulnerability safely, then covers dependency risk control, least privilege for secrets and tokens, and how to publish a security advisory once a fix is ready. You will come away with a practical security workflow rather than a loose checklist.
:::

## 7-1 Vulnerability Reporting & Private Disclosure

The key difference between a security vulnerability and an ordinary bug is that **the more people who know about it, the greater the risk**. If someone posts step-by-step reproduction instructions for remote code execution (RCE) or cross-site scripting (XSS) in a public issue, then before a maintainer can ship a fix, every user of that version and every potential attacker sees the details at once. The vulnerability effectively becomes a public exploit recipe. A project's first security task is therefore not writing clever defensive code, but **providing a private, clearly documented, and actively monitored channel for reports**.

The most common approach is a `SECURITY.md` file in the repository root that states three things: which versions are supported (only the latest, or older long-term support releases as well), how to report, and roughly how long a reply takes. GitHub's built-in **Report a vulnerability** (Private Vulnerability Reporting, or PVR) lets a reporter submit a private advisory draft visible only to maintainers and the reporter; once fixed, it can be published as a public security advisory with one click, making it the lowest-friction entry point. If a project needs an additional channel, a dedicated address such as `security@example.org` works, provided someone actually checks it regularly—an unmonitored inbox is worse than none.

After a private report arrives, maintainers should follow a predictable process: acknowledge receipt and give the reporter a contact, reproduce and assess severity (commonly with a CVSS score and a high/medium/low rating), develop the fix and a regression test, decide whether to backport to older versions, and finally publish an advisory and credit the reporter. This "fix privately, disclose publicly" approach is called **coordinated disclosure**. An industry default coordination window is around 90 days, but a project can commit to a shorter target in `SECURITY.md`, such as a fix within 30 days. Reporters, in turn, practice **responsible disclosure**: withhold details until a fix is released, do not exploit the flaw, and give maintainers a reasonable window. When both sides know the rules, a vulnerability becomes a problem to solve together rather than a public standoff.

| Aspect | Public issue report | Private disclosure (PVR / security email) |
| --- | --- | --- |
| Who can see it | Every visitor and search crawler | Only maintainers and the reporter |
| Leak risk | High; reproduction steps exposed before a fix | Low; details published only after a fix |
| Suitable for | Ordinary bugs, doc errors, feature requests | Injection, privilege escalation, leaked secrets |
| Tracking & advisory | Requires manual consolidation | Can be converted directly into a Security Advisory |
| Incentive for reporters | Simple, but easily misused | Enables coordinated credit and a CVE ID |

A minimal `SECURITY.md` states supported versions, the reporting channel, and response times in one place:

```md
# Security Policy

**Supported Versions**
| Version | Supported |
| ------- | --------- |
| 2.x     | Yes       |
| 1.x     | Security fixes only |
| < 1.0   | No        |

**Reporting a Vulnerability**
Please do NOT open a public issue for security problems.
Use GitHub "Report a vulnerability" (Private Vulnerability Reporting)
or email security@example.org with:
- Affected version and component
- Steps to reproduce / minimal PoC
- Potential impact

We will acknowledge within 3 business days and aim to publish a fix
within 30 days. Credit is given upon request.
```

:::tip[💡 Quick Tip]
Link to `SECURITY.md` prominently from the README and remind contributors in CONTRIBUTING that "security issues must not be filed as public issues." If the reporting entry point is buried, reporters will open a public issue anyway, creating the very risk you wanted to avoid.
:::

:::warning[⚠️ Common Mistake]
When vulnerability details appear in a public issue, do not keep discussing them in that thread or ask the reporter to "paste more details." Contact the reporter privately, ask an admin to hide or delete the issue, and move the conversation to a private channel before search engines or crawlers cache the details.
:::

:::example[📝 Example 1: Responding to vulnerability details in a public issue]
**Problem**: Someone posted a reflected XSS reproduction URL and payload for the admin console in a public issue, along with a screenshot. As a maintainer, what should you do from first step to last?

**Steps**:

1. Do not reply with technical details in the public thread, and do not post your own test results.
2. Contact the reporter privately, invite them to submit full details via Private Vulnerability Reporting or the security email, and offer credit.
3. Ask someone with permission to hide or delete the public issue so crawlers stop indexing the payload.
4. Reproduce in a private environment, assess scope and CVSS, develop the fix, and add a regression test.
5. Publish the security advisory after the fix is released, crediting the reporter with their consent.

**Solution**: The priority is "stop the bleeding first, coordinate privately, disclose last." A public issue may already be cached, so the first move is not to rush a patch but to stop the details from spreading, move the conversation into a private channel, and complete the fix and advisory through coordinated disclosure.
:::

:::example[📝 Example 2: Defining supported versions and response times]
**Problem**: A project currently maintains 3.x (current), 2.x (still used by enterprises), and 1.x (end of life). How should the "Supported Versions" and response-time sections of `SECURITY.md` be written?

**Steps**:

1. State which versions still receive security fixes: 3.x fully supported, 2.x critical security fixes only, 1.x unsupported with an upgrade recommendation.
2. Name the reporting channel: GitHub PVR first, with a dedicated security email as backup.
3. Set a realistic timetable: acknowledge within 3 business days and aim for a fix within 30 days, adjusted by severity.

**Solution**: The support table can read "3.x: Yes; 2.x: Critical security fixes only; 1.x: No," while the timing line reads "We acknowledge within 3 business days and target a fix within 30 days." The point is to promise only what you can deliver: an honest, dependable window earns more cooperation than "we fix everything in 24 hours" that you cannot honor.
:::

:::quiz[🧠 Quiz 7-1]
**1. Why is a public issue a poor place to report a security vulnerability?**
- [x] Details are exposed before a fix, giving users and attackers the reproduction steps at once
- [ ] Public issues cannot attach screenshots
- [ ] Public issues automatically encrypt the code

> Explanation: Risk grows with the number of people who know; posting publicly reveals the attack method before a fix exists, so reports must go through a private channel.

**2. What is the main benefit of GitHub's Private Vulnerability Reporting (PVR)?**
- [x] Private submission that can be turned into a public advisory once fixed
- [ ] Automatically patches every dependency
- [ ] Replaces code review and testing

> Explanation: PVR keeps the report and fix discussion private and integrates with Security Advisory, reducing both friction and leak risk.

**3. What is the practice of "fix privately, then disclose publicly" called?**
- [x] Coordinated disclosure
- [ ] Semantic versioning (SemVer)
- [ ] Continuous integration (CI)

> Explanation: Coordinated disclosure means the reporter and maintainer finish the fix privately, then agree on a disclosure date so users have time to upgrade.
:::

## 7-2 Dependencies & Supply Chain Risks

Few modern projects avoid third-party packages. When you add a library to `package.json`, `pyproject.toml`, or `Cargo.toml`, you inherit not only its code but its dependency tree, its maintainers, and the accounts and build pipelines through which it is published. That is **supply chain** risk: an attacker need not target your repository directly; they can go after an upstream component you trust.

The risks fall into several layers. First, **known vulnerabilities**: a direct or transitive dependency has a reported CVE while your lockfile still pins an affected version. Second, **malicious or impersonating packages**: typosquatting (`lodahs` masquerading as `lodash`), dependency confusion (registering a public package with the same name as an internal one), or maintainer accounts that are compromised or bought. Third, **build and install scripts**: hooks such as `postinstall` run arbitrary commands at install time and can steal secrets from environment variables. Fourth, **dependency rot**: too many unmaintained libraries make patching slow or impossible.

Control starts with "fewer and clearer." Before adding a dependency, ask whether it is truly needed, whether its license is compatible, whether it is actively maintained, and how many transitive dependencies it brings. Next, **commit and lock your lockfile** (`package-lock.json`, `poetry.lock`, `Cargo.lock`) so CI and local installs resolve identical versions, removing the uncertainty of "it happened to pull a newer version on someone else's machine." Then scan regularly: `npm audit` for npm, `pip-audit` for Python, `cargo audit` for Rust, and ecosystem-agnostic OSV-Scanner; on GitHub, Dependabot or Renovate can open update PRs automatically. For projects that need auditing, generating an **SBOM** (Software Bill of Materials) lists every component and version so downstream users can quickly assess whether an incident affects them.

| Risk type | Common cause | Primary defense |
| --- | --- | --- |
| Known vulnerability | Outdated dependency with a CVE | Lock the lockfile, scan regularly, automated update PRs |
| Typosquatting / impersonation | Similar names or name squatting | Verify package name and publisher, restrict package scopes |
| Supply-chain injection | Compromised upstream account or malicious release | Review update diffs, delay adopting new releases, SBOM |
| Install-script attack | `postinstall` runs arbitrary commands | Disable unnecessary lifecycle scripts, isolate CI |
| Dependency rot | Outdated or abandoned libraries | Minimal dependencies, evaluate alternatives |

Having Dependabot check dependencies and GitHub Actions versions weekly is a low-cost, high-value first step:

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
    groups:
      dev-dependencies:
        dependency-type: "development"
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

:::tip[💡 Quick Tip]
Add `npm audit --audit-level=high` or an equivalent scan to CI, and keep the lockfile under version control. Automated checks paired with pinned versions let you answer "are we affected?" the moment a vulnerability is published.
:::

:::warning[⚠️ Common Mistake]
Do not auto-merge every dependency update PR, and do not jump across major versions while ignoring breaking changes. Above all, never let CI execute an unfamiliar package's `postinstall` without isolation—that hands your CI secrets to the upstream author.
:::

:::example[📝 Example 1: A transitive dependency is flagged as high risk]
**Problem**: `npm audit` reports a high-severity vulnerability in a package you never installed directly. How do you determine the impact and handle it?

**Steps**:

1. Run `npm audit --json` or `npm ls <package>` to trace which dependency path pulled it in.
2. Check the advisory's affected version range and confirm whether the version in your lockfile is vulnerable.
3. If a direct or parent package has a fixed release, update that parent and regenerate the lockfile.
4. If upstream has no fix yet, evaluate temporary mitigations (disable the affected feature, add an override, or switch to an alternative) and track the upstream issue.
5. Add a regression test to confirm the update did not break existing behavior.

**Solution**: Locate the path before attempting a fix; never just delete the lockfile and reinstall. Transitive dependencies are fixed by updating a direct dependency; if upstream has no fix, document the risk and mitigation rather than pretending it does not exist.
:::

:::example[📝 Example 2: Designing a dependency-update cadence]
**Problem**: A maintainer wants to patch vulnerabilities promptly without drowning in update PRs. Propose a practical Dependabot configuration and review strategy.

**Steps**:

1. Schedule weekly checks per ecosystem and cap concurrent PRs with `open-pull-requests-limit`.
2. Use `groups` to combine dev-dependencies into a single PR, reducing review overhead.
3. Prioritize security fixes; merge routine feature updates once CI passes and the diff has been reviewed.
4. Review the dependency list periodically (e.g., monthly) and remove packages no longer used.

**Solution**: As in the `dependabot.yml` above, group dev dependencies, set a weekly schedule, and limit open PRs; pair that with the discipline of "security fixes first, everything else after CI and diff review" to keep dependencies healthy at a sustainable cost.
:::

:::quiz[🧠 Quiz 7-2]
**1. Why should a lockfile be committed to version control?**
- [x] So local and CI installs resolve identical dependency versions, removing uncertainty
- [ ] So packages automatically upgrade to the latest version
- [ ] To replace the license declaration file

> Explanation: A lockfile pins exact versions and integrity hashes for reproducible builds; upgrades should be decided explicitly through a PR and review, not left to chance on each install.

**2. Which of the following is most likely a supply-chain attack?**
- [x] Installing a typosquatted malicious package whose `postinstall` steals environment variables
- [ ] Forgetting to add comments to your own code
- [ ] Misspelling a link in the documentation

> Explanation: Attacking an upstream via an impersonating package and install script is a textbook supply-chain attack; the risk is not in your own repository's code.

**3. What is the main purpose of an SBOM?**
- [x] Listing all components and versions to assess the blast radius of a vulnerability
- [ ] Automatically fixing every CVE
- [ ] Serving as a code-style linter

> Explanation: An SBOM is a transparent inventory of components that lets downstream projects quickly check whether a supply-chain incident affects them.
:::

## 7-3 Secrets, Tokens & Least Privilege

CI needs credentials to publish packages, deploy docs, and call cloud APIs. The issue is not whether to use secrets, but **how much power they have, how long they live, and what happens if they leak**. The **principle of least privilege** says each credential should receive only the minimum scope and shortest lifetime needed for its task, so that even a leaked token confines the damage to a manageable range.

Start by inventorying common credentials: GitHub Personal Access Tokens (PATs, classic and fine-grained), Deploy Keys, SSH private keys, cloud service account keys, and built-in tokens such as `GITHUB_TOKEN`. The iron rule is **never hardcode a secret or commit it to version control**. Beyond using environment variables and CI Secrets, add guardrails: keep local credential files out of git with `.gitignore`, and run secret-scanning tools (gitleaks, trufflehog, or GitHub Secret Scanning with Push Protection) to catch suspected secrets on commit or push. Push Protection blocks a secret before it ever reaches the remote, which is far better than cleaning up afterward.

Tools are not a silver bullet, though. Once a secret truly leaks, **the first action is to revoke and rotate it, not merely delete the file or rewrite git history**. Commits in a public repository may already be cloned or cached by crawlers; even a force push cannot guarantee the leaked copy is gone. The correct sequence is: revoke the old credential at the issuer → issue a new one and update every consumer → audit for misuse → clean history and notify collaborators if needed. At the same time, tighten scope: use fine-grained PATs limited to specific repositories and permissions, set top-level `permissions: contents: read` in GitHub Actions workflows and grant extra rights only to the jobs that write, and prefer short-lived OIDC credentials for cloud deployments to eliminate long-lived keys entirely.

| Credential / mechanism | Recommended practice | Avoid |
| --- | --- | --- |
| `GITHUB_TOKEN` | Top-level `contents: read`, add rights per job | Granting `write-all` by default |
| PAT | Fine-grained, repo-scoped, with an expiry | Classic PAT with full `repo` scope |
| Cloud access | Exchange OIDC for short-lived credentials | Storing long-lived Access Keys in Secrets |
| Local development | Environment variables and `.gitignore` | Committing `.env` to version control |
| Leak response | Revoke, rotate, then audit for misuse | Deleting a file or rewriting history alone |

Here is a GitHub Actions example that tightens permissions: read-only by default, with `id-token: write` added only to the job that publishes via OIDC:

```yaml
name: CI
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-latest
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - run: npm test
```

:::tip[💡 Quick Tip]
When deploying to AWS, GCP, or Azure, configure an OIDC trust relationship so CI exchanges a short-lived token for access. Without long-lived keys, there is nothing to rotate and far less to worry about leaking.
:::

:::warning[⚠️ Common Mistake]
The most dangerous misconception is "I deleted the commit containing the secret, so we are safe." A public repository's history may already be cached or cloned; the right move is to **revoke the secret at the issuer first**, then consider cleaning git history. Reversing that order leaves the leak active.
:::

:::example[📝 Example 1: Setting least privilege for CI]
**Problem**: One test workflow only needs checkout and to run tests, while a separate release workflow needs OIDC to publish to a package registry. How should `permissions` be configured?

**Steps**:

1. Set `permissions: contents: read` at the workflow top level so every job defaults to read-only.
2. The test job needs no extra rights and inherits the default.
3. Add `permissions: contents: read` and `id-token: write` only to the release job.
4. Avoid `permissions: write-all` or omitting the top-level block, which may inherit higher account defaults.

**Solution**: As shown in the YAML above, use the "read-only at top level, widen per job" pattern. Even if a third-party Action is compromised, its access is confined to the rights listed for that job and cannot affect the entire repository.
:::

:::example[📝 Example 2: Finding a token in an old commit]
**Problem**: A scanner reveals that a still-valid cloud Access Key was accidentally committed three months ago. List the complete response steps.

**Steps**:

1. Immediately disable or revoke the Access Key in the cloud console to cut off external use.
2. Issue a new key, update CI Secrets and every consumer, and confirm services still work.
3. Review cloud audit logs for signs of misuse (unusual usage, resource creation, permission changes).
4. Enable Push Protection and secret scanning to prevent a repeat.
5. Use a tool such as `git filter-repo` to clean history and notify collaborators who cloned the repo, recognizing that public copies cannot be fully retracted.

**Solution**: The core is "revoke first, clean up second." Revocation makes the leak ineffective immediately and is the only action that truly stops the damage; cleaning history only lowers the chance someone picks it up later and never replaces revocation.
:::

:::quiz[🧠 Quiz 7-3]
**1. How is least privilege put into practice in CI?**
- [x] Default to read-only at the top level and grant extra rights only to jobs that need them
- [ ] Give every job `write-all` for convenience
- [ ] Put secrets in public environment variables

> Explanation: Tightening permissions limits the blast radius of a leaked credential or a compromised third-party Action; "grant everything for convenience" is a classic security debt.

**2. A valid secret has been pushed to a public repository. What is the first action?**
- [x] Revoke the secret at the issuer and rotate a new one immediately
- [ ] Quietly delete the file and force push
- [ ] Wait a few days to see whether anyone abuses it

> Explanation: Public history may already be copied, and only revocation immediately invalidates the leaked credential; deleting a file or rewriting history cannot guarantee safety.

**3. Compared with a long-lived key, what is the main advantage of OIDC?**
- [x] It issues short-lived credentials, removing the need to store long-lived keys in CI
- [ ] It makes code run faster
- [ ] It auto-formats YAML

> Explanation: OIDC replaces static keys with short-lived, scoped tokens, greatly reducing leak risk and rotation burden.
:::

## 7-4 Security Advisories & Patch Workflow

Fixing a vulnerability does not finish the job. Users need to know "which versions are affected, which version to upgrade to, and what to do in the meantime," while downstream maintainers and security researchers need a trustworthy source of information. The final step of a security fix is therefore a **clear, consistent, and timely security advisory**.

A complete remediation workflow has several stages: reproduce and define the scope privately, develop the fix and a regression test, then decide the release strategy—whether the fix lands in the next patch release or must also be backported to older major versions still under support. If the flaw is severe and signs of public awareness exist, consider notifying key downstream projects or distro maintainers in advance so they can prepare before coordinated disclosure. At publication time, a GitHub Security Advisory (GHSA) provides a draft, CVSS score, affected and patched version ranges, and an option to request a CVE ID. The advisory should include at least a summary, affected versions, patched versions, severity, mitigations, credit, and a timeline.

Judging the timing is the hardest part: disclose too early and users are exposed before a fix exists; disclose too late and insiders may already be circulating details, or the reporter may lose patience and go public. A robust approach is to **prepare the fix branch, tests, and advisory draft first, then choose the disclosure moment**, publishing the advisory as soon as the patched release is available so the gap between "vulnerability known" and "fix available" is as short as possible. After publication, review the process: how long report-to-reply took, whether there were secrets or workflow gaps, and what documentation needs updating—turning each incident into a faster response next time.

| Stage | Key actions | Output |
| --- | --- | --- |
| Confirm & triage | Reproduce, define versions, score CVSS | Private Advisory draft |
| Fix & test | Develop the fix, add regression test | Fix commit and tests |
| Backport & verify | Decide backports, verify older versions | Fix branches for each supported version |
| Coordinate & publish | Notify downstream, release versions and advisory | GHSA / CVE, patched releases |
| Review | Retrospective on timing and gaps | Updated SECURITY.md and workflow |

:::tip[💡 Quick Tip]
Before disclosing a fix, prepare the GHSA draft, advisory text, and patched release together, and schedule a synchronized publication. This avoids the awkward gap of "code is fixed but the advisory lags" or "advisory is out but the package is not."
:::

:::warning[⚠️ Common Mistake]
Avoid two extremes: fixing only `main` while forgetting to backport to older major versions still under support, leaving those users exposed; and going silent after a report until the reporter loses patience and discloses details independently, derailing the entire remediation schedule.
:::

:::example[📝 Example 1: Scheduling a cross-version security fix]
**Problem**: A project maintains both 3.x (current) and 2.x (still supported), and a high-severity vulnerability is found in 3.x. Plan the sequence from fix to advisory.

**Steps**:

1. On a private branch, fix and test 3.x, then determine CVSS and the affected version range.
2. Check whether 2.x is also affected; if so, backport the fix to the 2.x branch and run its tests.
3. Publish patched releases separately (e.g., 3.2.1 and 2.9.4) and fill in affected and patched ranges for each in the GHSA draft.
4. Once both releases are live, publish the GHSA synchronously, request a CVE if appropriate, and credit the reporter.
5. Remind users on even older versions in the advisory to upgrade or apply mitigations.

**Solution**: The key is "prepare fixes for every supported version first, then disclose once." Publishing the advisory right after releasing only 3.2.1 leaves 2.x users exposed with no fix available, creating risk rather than reducing it.
:::

:::example[📝 Example 2: What a security advisory should contain]
**Problem**: You are publishing an advisory for a fixed path-traversal vulnerability. List the minimum elements it should include and explain how they relate.

**Steps**:

1. Summary: one or two sentences on the nature and potential impact, without leaking directly exploitable details.
2. Affected and patched versions: clear ranges (e.g., `< 2.4.0` affected, `>= 2.4.0` fixed).
3. Severity: a CVSS score and high/medium/low rating.
4. Mitigations: temporary workarounds for users who cannot upgrade immediately.
5. Credit and timeline: thank the reporter and record report, fix, and disclosure dates.

**Solution**: A good advisory serves three audiences at once: users ask "should I upgrade and to which version," downstream maintainers look at the impact range, and researchers look at credit and timeline. Stating version ranges and patched versions clearly is the advisory's core value.
:::

:::quiz[🧠 Quiz 7-4]
**1. What is the most likely consequence of fixing a security issue only on `main`?**
- [x] Older major versions still under support receive no fix, leaving those users exposed
- [ ] The new version becomes slower
- [ ] Tests disappear automatically

> Explanation: Supported older versions also need backports; once the advisory is published, users of those versions will try to upgrade, and with no matching fix they have no remedy.

**2. When should a GHSA (GitHub Security Advisory) draft be prepared?**
- [x] After the fix and tests are ready, just before public disclosure
- [ ] The moment the report arrives, published immediately
- [ ] Not at all; changing the code is enough

> Explanation: Preparing the draft and advisory text ahead of time and publishing together with the patched release minimizes the window between "known vulnerability" and "available fix."

**3. Which information in a security advisory best helps users decide whether to upgrade?**
- [x] The affected version range and the patched version
- [ ] The maintainer's personal preferences
- [ ] The project's star count

> Explanation: Clear version ranges let users immediately tell whether they are affected and which version to upgrade to; that is the core of an advisory.
:::

:::try[🧪 Try It]
Add a `SECURITY.md` to a project you maintain or know well, stating supported versions, the private reporting channel, and an expected response time. Then add `npm audit` (or the equivalent scan for its ecosystem) to CI, see how many known risks show up, and try tracing the dependency path of one of them.
:::

:::challenge[🔥 Challenge]
Run a "vulnerability drill": ask a partner to play the reporter and submit a mock vulnerability through a private channel (for example, an unvalidated input). Walk through the entire flow—acknowledgment, triage, fix, regression test, and GHSA draft plus advisory—then review how long each step took and what information was unclear, and update `SECURITY.md` accordingly.
:::

:::key[🔑 Key Terms]
**Private Vulnerability Reporting**: a report channel visible only to maintainers and the reporter. **Coordinated disclosure**: fixing privately, then agreeing on a public disclosure date. **Responsible disclosure**: the reporter withholds details and allows reasonable time for a fix. **CVSS / CVE**: a severity scoring standard / a public vulnerability identifier. **SECURITY.md**: a policy file stating supported versions, reporting channels, and response times. **Supply chain**: the full chain of trust from upstream packages through build and release. **SBOM**: a software bill of materials listing all components and versions. **Lockfile**: a file pinning exact dependency versions. **Least privilege**: granting only the minimum rights needed to do a job. **Rotation**: revoking an old credential and issuing a new one. **Backport**: applying a fix to an older release branch. **GHSA**: GitHub Security Advisory, a mechanism for advisories and fix coordination.
:::

:::exam[🏆 Chapter 7 Exam]
**1. A vulnerability appears in a public issue. What should a maintainer do first?**
- [x] Stop discussing it in the public thread, contact the reporter privately, and move to a private channel
- [ ] Immediately post a link to the fix commit in the public thread
- [ ] Close the issue and pretend it was not seen

> Explanation: Stop the bleeding first so details are not cached by search engines; move the conversation to a private channel and follow coordinated disclosure.

**2. What should `SECURITY.md` never omit?**
- [x] Supported versions, the reporting channel, and expected response times
- [ ] The maintainer's birthday and hobbies
- [ ] Every developer's phone number

> Explanation: These three items tell a reporter whether it is worth reporting, where to send it, and how long to expect a reply—the core of a security policy.

**3. Which practice best reduces the risk of malicious code in a dependency?**
- [x] Review update diffs, restrict install scripts, and minimize unnecessary dependencies
- [ ] Delete the lockfile and reinstall every time
- [ ] Auto-merge all dependency update PRs

> Explanation: Minimal dependencies, review, and isolated install environments let you detect an upstream compromise and limit the damage.

**4. Which statement about the lockfile is correct?**
- [x] It should be committed so installs are reproducible
- [ ] It should be added to `.gitignore` to save space
- [ ] It is only used locally and never in CI

> Explanation: A lockfile pins exact versions and hashes; it is the basis of reproducible builds and vulnerability inventory and must be shared with CI.

**5. What technique does typosquatting use?**
- [x] Publishing a malicious package with a name nearly identical to a legitimate one
- [ ] Encrypting your local disk
- [ ] Tampering with DNS settings

> Explanation: Attackers lure developers into installing a similar-sounding name, then run malicious code on install—a supply-chain risk.

**6. Which permission setup is safest in GitHub Actions?**
- [x] Top-level `contents: read`, adding rights per job as needed
- [ ] Omitting `permissions` so the system grants the highest rights
- [ ] Setting `write-all` on every job

> Explanation: Read-only by default with per-job widening limits the impact of a leaked credential or a compromised third-party Action.

**7. A secret has been pushed to a public repository. What is the correct first action?**
- [x] Revoke the secret at the issuer and rotate a new one
- [ ] Only delete the file and force push
- [ ] Rewrite the commit author's name

> Explanation: Public history may already be copied; only revocation immediately invalidates the leaked secret, and cleaning history cannot replace it.

**8. What is the advantage of OIDC over a long-lived key in CI?**
- [x] It provides short-lived credentials, so no long-lived Access Key needs to be stored
- [ ] It makes dependency installation faster
- [ ] It auto-generates a CHANGELOG

> Explanation: OIDC replaces static keys with short-lived, scoped tokens, reducing leak risk and rotation burden.

**9. A security fix affects an older major version that is still supported. What should you do?**
- [x] Backport the fix and publish a patched release for that version as well
- [ ] Fix only the latest version and ask older users to port it themselves
- [ ] End support for the old version silently, with no advisory

> Explanation: Every supported version should receive a fix; once the advisory is public, users of the older version will have no remedy if no patch exists.

**10. What should a useful security advisory state most clearly?**
- [x] The affected version range, the patched version, and mitigations
- [ ] Only "please upgrade soon," with no version numbers
- [ ] Full exploits that can be used directly

> Explanation: Clear version information lets users tell whether they are affected and which version to upgrade to, without publishing directly exploitable details.
:::
