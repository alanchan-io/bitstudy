---
title: 'Branch Protection and CODEOWNERS'
order: 2
level: 3
minutes: 26
summary: 'Understand why main needs protecting, configure required checks and required reviews, write CODEOWNERS to assign reviewers automatically, and strike a balance between exceptions, bypass permissions and governance.'
---

:::note[📌 Chapter highlights]
Branch protection turns team agreements from “everyone remembers to follow them” into “the system enforces them automatically”. This chapter explains the difference between rulesets and classic branch protection, the trade-offs in configuring required checks and required reviews, CODEOWNERS matching rules and automatic assignment behaviour, and how to design exceptions and bypass permissions so the protection mechanism itself does not become a delivery bottleneck.
:::

## 2-1 Why protect main: rulesets and branch protection

`main` is usually the deployment source, the release baseline, and the starting point for every branch. Any unreviewed direct push, force push or deletion can put the production environment into an unknown state, or leave other members’ branches without a common baseline. The purpose of protecting `main` is not to restrict development, but to ensure every change entering the main line passes the agreed quality gates and is traceable and reversible.

An unprotected main line commonly faces three kinds of risk:

- **Direct pushes**: unreviewed changes enter the main line directly, skipping both checks and discussion.
- **Force pushes rewriting history**: already-merged commits are overwritten, other members’ local history no longer matches the remote, and tracing becomes difficult.
- **Deletion or renaming**: automation workflows, deployment configuration and external links all break at once.

GitHub provides two mechanisms: **branch protection rules** and the newer **rulesets**. Both can require PRs, reviews and checks, but their scope and management differ:

| Aspect | Branch protection rules | Rulesets |
| --- | --- | --- |
| Applies to | Branches (matched by name pattern) | Branches and tags; at organization level, across repositories |
| Managed in | Repository Settings → Branches | Repository or organization Settings → Rules |
| How they combine | With several rules, the strictest applies | Several rulesets can be evaluated together |
| Enforcement mode | Takes effect directly | Can first be set to evaluate mode to observe the impact |
| Exception list | Administrators can choose whether they are restricted | A bypass list can name specific roles or teams |

A ruleset’s evaluate mode is especially suited to the early stages of adoption: the rules only record “which operations would be blocked if this took effect” without actually blocking them, so the team can observe the scope of impact first, fix the configuration, and then enable it formally. Organization-level rulesets can be applied to many repositories at once, ensuring newly created repositories automatically have basic protection instead of each repository being configured separately and some being missed.

When designing the scope of protection, first take stock of which branches genuinely need protecting: usually `main`, release branches (such as `release/*`), and long-term maintenance branches. Feature branches do not need the same level of protection, or everyday development is hindered. Name patterns should be precise; for example, when protecting `main`, do not mistakenly use an overly broad wildcard that ends up requiring review on every branch.

The recommended order for introducing protection rules is from lenient to strict: first require merging through PRs and forbid force pushes and deletion, observe for a while, then add required reviews and required checks. Enabling every strict rule at once easily blocks all merges because of a configuration error, which in turn pushes the team to switch protection off.

:::tip[💡 Tip]
When introducing a ruleset, run it in evaluate mode for one to two weeks first, review the recorded violations, and only switch to formal enforcement once you have confirmed the rules match the team’s actual workflow.
:::

:::warning[⚠️ Common mistake]
Protecting only `main` while allowing administrators to bypass it completely with no record at all. Exceptions need a clear list and reasons, or the protection rules fail exactly when they are needed most.
:::

:::example[📝 Example 1: Choosing a protection mechanism]
**Question**: An organization has thirty repositories and wants newly created repositories to automatically have main-line protection, with the impact observable before adoption. Should it choose branch protection rules or rulesets?

**Steps**:

1. Applying uniformly across repositories is a capability of organization-level rulesets.
2. Evaluate mode lets you observe the impact without actually blocking anything.
3. Branch protection rules must be configured in each repository one by one, so some are easily missed.

**Answer**: Use organization-level rulesets, introduced first in evaluate mode.
:::

:::example[📝 Example 2: Is the protection scope too broad?]
**Question**: An administrator sets the protection pattern to `*`, and as a result no feature branch can be pushed to directly, so the team complains the process has slowed down. Where is the problem?

**Steps**:

1. `*` matches every branch, so feature branches are also brought under strict protection.
2. Protection should focus on key branches such as `main` and release branches.
3. Fix the pattern to `main` and `release/*`, and leave feature branches with ordinary permissions.

**Answer**: The protection pattern is too broad; narrow it to the key branches.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is the main purpose of protecting `main`?**
- [x] Ensuring changes entering the main line pass the agreed gates and are traceable
- [ ] Forbidding everyone from developing new features
- [ ] Making the repository impossible to copy

> Explanation: Protection is the automatic enforcement of quality gates, not a restriction on development itself.

**2. Which of the following is not an advantage of rulesets over branch protection rules?**
- [x] They can write code automatically
- [ ] They can be applied across repositories at organization level
- [ ] They provide an evaluate mode for observing impact

> Explanation: The advantages of rulesets lie in management scope and how they are introduced, not in writing code.

**3. What is the recommended order for introducing protection rules?**
- [x] From lenient to strict, gradually adding review and check requirements
- [ ] Enable all the strictest rules at once
- [ ] Forbid all merges first, then slowly open up

> Explanation: Gradual introduction avoids a configuration error blocking all work and reduces team pushback.

**4. Which branch usually does not need the same level of protection as `main`?**
- [x] A short-lived feature branch
- [ ] The release branch `release/1.0`
- [ ] A long-term maintenance branch

> Explanation: Feature branches need development flexibility; strict protection should focus on key branches.
:::

## 2-2 Configuring required checks and required reviews

The core of protection rules is two kinds of gate: **required status checks** ensure automated verification passes, and **required reviews** ensure human judgement is done. Missing either leaves a gap in the gate: checks without review can let a design error merge on all-green; review without checks forces reviewers to verify manually what could be automated.

When configuring required checks, the key is choosing checks that are “stable and representative”:

- **Choose only key checks**: the build, core tests and necessary static analysis are usually enough; making every experimental job required means unstable checks block merges.
- **Mind check names**: required checks are matched by name, so after a workflow is renamed the old name will wait forever; the configuration must be updated in step.
- **Handle path conditions**: if a check only triggers when certain paths change, an untriggered PR may sit in a waiting state; the check should report a result on every PR, or the workflow should provide a default success path.
- **Require the branch to be up to date**: you can require the branch to be in sync with the main line before merging, ensuring checks run on the latest integrated state; the cost is repeatedly updating the branch when the main line changes often.

Required review configuration includes several important options:

| Option | Effect | Trade-off |
| --- | --- | --- |
| Number of required approvals | At least how many reviewers must approve | More people means stricter, but longer waits |
| Dismiss stale approvals on new commits | Old approvals expire when new commits are pushed | Prevents swapping content after approval, but even small fixes need re-review |
| Require CODEOWNERS review | The owners of the relevant areas must approve | Ensures expert judgement, but the list needs maintaining |
| Prevent authors approving their own PR | Authors cannot approve their own PR | Avoids self-endorsement |

The number of approvals should match the team size: for a small team, requiring one approval is usually enough; a high-risk repository may require two, one of them from CODEOWNERS. If the required number exceeds what the team can supply, PRs wait for a long time and people eventually look for ways around it, hollowing out the protection.

“Dismiss stale approvals on new commits” deserves special mention. Without it, an author can obtain approval, then push unreviewed changes and merge directly; with it, any new commit invalidates the approval and review must happen again. A compromise is to enable dismissal but allow reviewers to quickly re-approve small fixes that only touch formatting or documentation. Some teams also require that “the last push must be approved by someone else”, ensuring the final version has been seen by another person.

After configuring, actually test it: open a test PR and confirm the merge button really is blocked when checks have not passed or approval has not been obtained, and that merging works normally once the conditions are met. Looking only at the settings screen without verifying behaviour is a common form of false security.

:::tip[💡 Tip]
Keep a list document for the required checks, recording each check’s purpose, owner and expected run time. When a check fails or runs slowly, the team can quickly find who handles it.
:::

:::warning[⚠️ Common mistake]
Making an unstable experimental check required, so PRs are often blocked by failures unrelated to the change. Required checks should include only stable, key verification.
:::

:::example[📝 Example 1: A check that waits forever]
**Question**: A PR’s required check keeps showing as waiting, but the workflow never runs. What are the possible causes and how should it be handled?

**Steps**:

1. The check name may no longer match the configuration because the workflow was renamed.
2. Or the workflow has path conditions and this change did not trigger the check.
3. Update the required check name in step, and make the check report a result on every PR.

**Answer**: The check name or trigger conditions are inconsistent; fix the configuration and workflow so they agree.
:::

:::example[📝 Example 2: Setting the number of approvals]
**Question**: A three-person team sets the number of required approvals to three, and as a result PRs often cannot be merged by anyone. How should this be adjusted?

**Steps**:

1. Authors cannot approve their own PR, so only two people can actually approve, and three can never be reached.
2. The number of approvals must be smaller than the number of people who can review, with margin for leave.
3. Change it to one required approval, and for high-risk changes use CODEOWNERS to require the area owner.

**Answer**: Lower the number of approvals to what the team size can sustain.
:::

:::quiz[🧠 Quiz 2-2]
**1. What is the relationship between required checks and required reviews?**
- [x] The former verifies automated matters and the latter provides human judgement; they complement each other
- [ ] The two do exactly the same thing, so choose either
- [ ] Required checks can replace all review

> Explanation: Automated checks and human review verify different aspects; missing either leaves a gap.

**2. After a workflow is renamed, what problem can occur with required checks?**
- [x] The old name in the configuration waits forever for a result
- [ ] The checks automatically become stricter
- [ ] The PR merges automatically

> Explanation: Required checks are matched by name, so renaming must be accompanied by updating the protection settings.

**3. What does “dismiss stale approvals on new commits” prevent?**
- [x] Pushing unreviewed changes after obtaining approval and merging directly
- [ ] The author editing the PR description
- [ ] Reviewers leaving comments

> Explanation: Dismissing stale approvals ensures the content finally merged really was reviewed.

**4. What is the most likely consequence of setting the number of approvals too high?**
- [x] PRs wait for a long time and the team looks for ways around it
- [ ] Code quality improves automatically
- [ ] Checks run faster

> Explanation: When a gate exceeds what the team can sustain, the protection mechanism gets hollowed out.
:::

## 2-3 Writing CODEOWNERS and automatically assigning reviewers

The **CODEOWNERS** file maps repository paths to owners or teams. When a PR modifies a matching path, GitHub automatically requests review from those owners; if the protection rules enable “require CODEOWNERS review”, approval from the relevant owners becomes a necessary condition for merging. Its value is turning “who should look at this part” from word of mouth into automatic triage, which is indispensable in large repositories and cross-team collaboration.

The file can live in the repository root, the `docs/` directory, or the `.github/` directory, and its name is fixed as `CODEOWNERS`. The basic format is one rule per line: a path pattern followed by one or more owners, who can be user accounts, teams or email addresses:

```text
# Global default owners
*               @org/core-team

# Documentation is owned by the docs team
/docs/          @org/docs-team

# The payments module needs the payments team and the security team
/src/payments/  @org/payments-team @org/security-team

# A specific file
/src/payments/tax.ts  @org/finance-team

# Matching by extension
*.md            @org/docs-team
```

The matching rules have several key properties. First, **the last matching rule wins**: in the example above, `/src/payments/tax.ts` matches both the payments directory rule and the specific-file rule, and the later specific-file rule takes precedence, so when designing, put general rules first and special rules later. Second, path patterns broadly follow `.gitignore` syntax: starting with `/` means relative to the repository root, ending with `/` means a directory, `*` matches a single level, and `**` matches multiple levels. Third, owners must have write access to the repository, or that rule line is ignored; team names use the `@organization/team` format.

The automatic assignment behaviour also needs understanding: when a PR is opened or converted to Ready, GitHub works out the owners from the changed files and sends review requests. If a PR modifies several areas, several groups of owners are requested at once. If the author is also an owner, they are not requested to review their own PR. Owners can be removed from a review request, but if the protection rules require CODEOWNERS review, removing the request does not lift the approval requirement; the relevant owners still have to approve.

Common problems in maintaining CODEOWNERS include: rules becoming invalid after an owner leaves or a team is dissolved, rules no longer matching after paths are renamed, and rules so fine-grained that every PR requests too many people. Recommended practice: use teams rather than individuals as owners to avoid a single point of dependency; review the file regularly and remove dead rules; and keep rule granularity at the directory or module level, singling out only truly sensitive files.

CODEOWNERS can also work with label automation: area labels by path for filtering, and review requests by owner for judgement — the two divide the work differently. Labels answer “what type is this”, while CODEOWNERS answers “who is responsible for it”.

:::tip[💡 Tip]
Use teams rather than individuals as CODEOWNERS owners. When membership changes, you only adjust the team members instead of editing the file line by line, and you avoid PRs nobody can approve while a single owner is on leave.
:::

:::warning[⚠️ Common mistake]
Writing a special rule before a general rule, so it is overridden by the general rule that follows. CODEOWNERS follows the last matching rule, so special rules must come later.
:::

:::example[📝 Example 1: Determining the owner]
**Question**: The CODEOWNERS content is as follows, and a PR modifies `/src/payments/tax.ts`. Who is requested to review?

```text
/src/payments/        @org/payments-team
/src/payments/tax.ts  @org/finance-team
```

**Steps**:

1. Both rules match the file’s path.
2. CODEOWNERS follows the last matching rule.
3. So the owner is the finance team, not the payments team.

**Answer**: `@org/finance-team` is requested to review.
:::

:::example[📝 Example 2: A rule that does not take effect]
**Question**: A CODEOWNERS line names `@new-member`, but when a PR modifies the matching path, no review is requested automatically. What is the likely cause?

**Steps**:

1. Owners must have write access to the repository.
2. If that member only has read access, the rule line is ignored.
3. Grant write access, or name a team that has the access instead.

**Answer**: The owner lacks sufficient access and the rule is ignored; grant write access or use a team instead.
:::

:::quiz[🧠 Quiz 2-3]
**1. Where can the CODEOWNERS file live?**
- [x] In the repository root, the `docs/` directory, or the `.github/` directory
- [ ] In each member’s personal folder
- [ ] In the branch name

> Explanation: GitHub looks for a file named CODEOWNERS in these three locations.

**2. When several CODEOWNERS rules match at once, which one wins?**
- [x] The last matching rule
- [ ] The first matching rule
- [ ] All rules take effect at once and the headcounts add up

> Explanation: The last match wins, so special rules should be written after general rules.

**3. What condition must a CODEOWNERS owner meet?**
- [x] Write access to the repository
- [ ] A paid account
- [ ] Being the repository’s creator

> Explanation: GitHub ignores owner rules for people without sufficient access.

**4. What is the main benefit of using teams rather than individuals as owners?**
- [x] Membership changes need no line-by-line file edits, and single points of dependency are avoided
- [ ] Review is necessarily faster
- [ ] Protection rules are not needed

> Explanation: Team ownership lowers maintenance cost and waiting caused by leave.
:::

## 2-4 Exceptions, bypass permissions and governance balance

Every protection mechanism needs an exception channel: an emergency production fix, an automated bot commit, or an error in the protection rules themselves — with no way around at all, the team gets locked out by its own rules; but if exceptions are too loose, protection exists in name only. The core of governance is building an exception design between the two that is **visible, auditable and minimal in scope**.

Common exception situations and how to handle them:

| Situation | Recommended handling | Notes |
| --- | --- | --- |
| Emergency fix | Go through a fast-track PR, add review and records afterwards | Do not push to the main line directly |
| Automated commits | Put the bot account on the bypass list | Limit which rules it can bypass |
| Rules configured wrongly | An administrator temporarily adjusts the rules | Restore them immediately afterwards and record it |
| Large migration | A dedicated branch with its own rules | Remove the exception once the migration is done |

A ruleset’s bypass list can specify which roles, teams or apps can bypass the rules, distinguishing “can bypass directly” from “must still go through a PR but can bypass some requirements”. The design principle is least privilege: if a bot only needs to bypass the review requirement, do not also give it force-push permission; if emergency-fix personnel only need access during an incident, handle it with temporary authorization rather than a permanent list.

Exceptions must leave a record. GitHub’s audit log records rule changes and bypass behaviour, and teams should review it regularly: who bypassed which rule, whether the frequency is abnormal, and whether an exception has become the norm. If a rule is bypassed often, it usually means the rule design does not match the actual workflow, and the rule should be fixed rather than the bypass tacitly allowed.

Governance balance also covers the process for changing the rules themselves. Changes to protection rules should be treated like code changes: state the reason, have another administrator confirm, and keep a record. Avoid a single administrator quietly loosening rules. At organization level, rulesets can be maintained by organization administrators while repository administrators can only tighten, not loosen, forming layered governance.

Finally, protection mechanisms should be reviewed regularly. When team size, release cadence and risk level change, the number of approvals, required checks and owner lists should be adjusted in step. Review once a quarter: which rules cause the longest waits, which checks fail most often, and which exceptions have been used. Writing the review results back into the configuration is what keeps the protection mechanism effective in the long term, instead of gradually becoming a historical leftover nobody understands.

:::tip[💡 Tip]
Write the emergency-fix process in advance: a fast-track PR, designated approvers, and records added afterwards. Following the process during an incident is both safer and faster than deciding on a bypass method on the spot.
:::

:::warning[⚠️ Common mistake]
Putting all administrators permanently on the bypass list and never reviewing the audit log. Once exceptions become the norm, the protection rules only apply to ordinary members and lose their governance meaning.
:::

:::example[📝 Example 1: Designing bot permissions]
**Question**: An automated bot needs to submit dependency updates regularly and often gets stuck on required review. How should the exception be configured?

**Steps**:

1. Put the bot account on the bypass list, but only to bypass the review requirement.
2. Keep the required checks, ensuring updates still pass automated verification.
3. Review the bot’s commit records regularly to confirm there are no abnormal changes.

**Answer**: Give the bot a least-privilege exception to bypass review, while keeping the check gate.
:::

:::example[📝 Example 2: An exception becoming the norm]
**Question**: The audit log shows a team bypassing required checks to merge several times a week. How should this be handled?

**Steps**:

1. First understand why they bypass: unstable checks, slow runs, or a workflow design that does not fit.
2. If the check itself is the problem, fix the check or remove it from the required list.
3. If it is habitual bypassing, revoke the exception permission and restate the process.

**Answer**: Find the cause and fix the rule or revoke the exception, so bypassing does not become the norm.
:::

:::quiz[🧠 Quiz 2-4]
**1. What are the three principles of exception design?**
- [x] Visible, auditable, and minimal in scope
- [ ] Secret, fast, and maximal in scope
- [ ] Permanent, unrecorded, and unrestricted in who it applies to

> Explanation: Exception channels must be controlled, or the protection mechanism gets hollowed out.

**2. What is the better approach during an emergency fix?**
- [x] Go through a fast-track PR and add review and records afterwards
- [ ] Force-push the main line directly
- [ ] Delete the protection rules

> Explanation: A fast-track PR preserves traceability, and adding review afterwards keeps governance complete.

**3. What is the audit log used for in branch protection governance?**
- [x] Recording rule changes and bypass behaviour for regular review
- [ ] Automatically fixing code errors
- [ ] Replacing required checks

> Explanation: The audit log reveals whether exceptions are being abused or becoming the norm.

**4. If a rule is bypassed frequently, what does that usually indicate?**
- [x] The rule design does not match the actual workflow and should be reviewed and fixed
- [ ] The team necessarily has a discipline problem
- [ ] More rules should be added

> Explanation: Frequent bypassing is a signal that the rule needs adjusting, not simply an execution problem.
:::

:::try[🧪 Try it]
1. In a practice repository, create a ruleset protecting `main`, use evaluate mode first, and open a test PR to observe the recorded results.
2. Add one required check and one required approval, and verify that merging really is blocked when the conditions are not met.
3. Add `.github/CODEOWNERS`, assign `/docs/` to a team, and open a PR that modifies the documentation to confirm review is requested automatically.
4. Enable “dismiss stale approvals on new commits”, push a small fix after obtaining approval, and observe how the approval status changes.
5. Review the repository’s audit log and find the rule-change records.
:::

:::challenge[🔥 Challenge]
1. Design layered governance for an organization with thirty repositories: what do organization-level rulesets and repository-level rules each handle?
2. Design an emergency-fix process, explaining the approvers, time limits, and the full steps for adding records afterwards.
3. Suppose required checks take forty minutes on average and create a merge bottleneck. Propose three improvements and compare their trade-offs.
:::

:::key[🔑 Key terms]
**Branch protection rules**: protection settings applied by branch name pattern. **Rulesets**: a protection mechanism that can span repositories and supports evaluate mode and bypass lists. **Evaluate mode**: an adoption mode that only records violations without actually blocking. **Required status checks**: automated verification that must pass before merging. **Required reviews**: the number and conditions of approvals that must be obtained before merging. **CODEOWNERS**: the file that maps paths to owners and automatically requests review. **Bypass list**: the list of roles, teams or apps that can bypass the rules. **Audit log**: the record of rule changes and bypass behaviour. **Least privilege**: granting only the smallest exception scope needed to get the work done.
:::

:::exam[🏆 Exam: Chapter 2]
**1. What risk does protecting `main` mainly guard against?**
- [x] Unreviewed changes entering the main line directly
- [ ] Members writing code locally
- [ ] The repository being read publicly

> Explanation: The main line is the deployment and release baseline, so changes that skip the gates carry the highest risk.

**2. What is a ruleset’s evaluate mode for?**
- [x] Observing a rule’s impact first without actually blocking operations
- [ ] Automatically approving all PRs
- [ ] Deleting old branches

> Explanation: Evaluate mode suits the early stages of adoption, verifying whether rules match the actual workflow.

**3. Which kind of verification should required checks choose?**
- [x] Stable, key builds and core tests
- [ ] Experimental jobs that fail often
- [ ] Long-running tasks unrelated to the change

> Explanation: Unstable required checks block merges for no good reason and damage the credibility of the protection mechanism.

**4. What is the cost of requiring a branch to be in sync with the main line before merging?**
- [x] When the main line updates often, the branch must be updated repeatedly
- [ ] Checks get skipped
- [ ] Reviewers cannot comment

> Explanation: The sync requirement ensures the integrated state is correct, but adds updating cost.

**5. Where should special rules go in CODEOWNERS?**
- [x] After the general rules, because the last match wins
- [ ] At the very front of the file
- [ ] In a separate file

> Explanation: Matching follows the last matching rule, so order determines the result.

**6. When a PR modifies several areas, how does CODEOWNERS handle it?**
- [x] It requests review from several groups of owners at once
- [ ] It only requests the first owner
- [ ] It requests nobody

> Explanation: Owners are worked out from the changed files, so several areas mean several groups of reviewers are requested.

**7. What is the correct design for bot exception permissions?**
- [x] Bypass only the necessary rules and keep the other gates
- [ ] Grant full administrator permissions
- [ ] Allow force-pushing the main line

> Explanation: The least-privilege principle keeps the exception scope controlled and auditable.

**8. How should changes to the protection rules themselves be made?**
- [x] State the reason, get confirmation, and keep a record
- [ ] A single administrator quietly loosens them
- [ ] Temporarily before each merge

> Explanation: Rule changes are governed like code changes, avoiding quiet loosening.

**9. What should a regular review of the protection mechanism examine?**
- [x] Waiting times, check failures and exception usage
- [ ] Members’ personal preferences
- [ ] Whether the repository name sounds nice

> Explanation: Review the gates with data to see whether they still match the team size and risk level.

**10. Which of the following is a sign the protection mechanism has been hollowed out?**
- [x] Exception bypasses becoming a weekly norm that nobody reviews
- [ ] A PR occasionally needing its branch updated
- [ ] A reviewer suggesting a change

> Explanation: Exceptions becoming the norm means the rules have drifted from the workflow and must be reviewed and fixed.
:::
