---
title: 'Advanced Pull Requests and Code Review'
order: 1
level: 3
minutes: 26
summary: 'Master Draft PRs, PR templates and labels, build an efficient review process, choose merge, squash or rebase for the situation, and handle conflicts, out-of-date branches and splitting up large PRs.'
---

:::note[📌 Chapter highlights]
This chapter assumes you are already comfortable with creating branches, pushing, and basic Pull Request operations. It focuses on the points that really affect delivery speed as a team grows: using Draft PRs to expose direction early, using templates and labels to lower communication costs, using structured review to cut down on back-and-forth, choosing a merge strategy based on history readability, and keeping conflicts and large changes within a reviewable scope.
:::

## 1-1 Draft PRs, PR templates and labels

The value of a **Draft Pull Request** is not that it is “unfinished”, but that it makes the unfinished state public. When the direction of a change is still uncertain, the interface is not yet settled, or architectural trade-offs need to be confirmed early, opening the PR as a Draft lets reviewers see the diff and the discussion threads without mistaking it for something ready to merge. Automated checks can still run, and the author can get feedback without disturbing the formal review queue.

Three conditions suggest a Draft is appropriate:

- **Direction not yet settled**: for example, you are comparing two implementation approaches and want to confirm the trade-offs before investing in full testing.
- **Scope is large**: the change is expected to span several modules, so you publish the skeleton first and let the people involved assess the impact.
- **Dependencies unresolved**: you are waiting on an upstream API, a design, or another branch to merge, so verification cannot be completed yet.

Conversely, if the change is complete, tests pass and the description is in place, open a regular PR directly. Leaving a PR in Draft for a long time makes it hard for reviewers to judge priority, and the gap from the main line easily grows. Before converting a Draft to Ready for review, the author should check the diff personally, complete the description, confirm the checks pass, and remove temporary debugging commits.

A **PR template** turns “a good description” from a personal habit into the repository’s default behaviour. Place `pull_request_template.md` in the repository root or the `.github/` directory, and GitHub fills it in automatically when a PR is opened. An advanced template should not be just empty headings; it should guide the author to provide the information reviewers actually need, such as the type of change, the scope of impact, how it was verified, and risk notes:

```markdown
### Summary of changes
<!-- In one to three sentences, explain what changed and why it needed to change. -->

### Scope of impact
- [ ] User interface
- [ ] API or data format
- [ ] Database or migration
- [ ] Build, deployment or configuration

### How it was verified
<!-- List the tests, commands or manual checks you ran; if you did not run any, explain why. -->

### Risks and rollback
<!-- Is a feature flag, data backfill or special deployment order needed? How do we recover if something goes wrong? -->

### Related Issue
Closes #
```

Template design follows three principles. First, **fields should be quick to fill in**: checkboxes and short prompts work better than long explanations. Second, **fields should map to review decisions**: if the team never judges anything based on a field, that field only adds burden and should be deleted. Third, **allow “not applicable”**: asking the author to write “not applicable” with a brief reason is more honest than forcing empty filler. If different kinds of changes need different templates, place several template files in the `.github/PULL_REQUEST_TEMPLATE/` directory and specify one with the query parameter `?template=filename.md` when opening the PR; but too many template types raise the cost of choosing, so two or three is usually the limit.

**Labels** handle classification and triage; they do not replace the description. An effective label system usually has four dimensions:

| Dimension | Examples | Purpose |
| --- | --- | --- |
| Type | `bug`, `feature`, `docs`, `refactor` | Quickly identify the nature of the change |
| Impact | `breaking-change`, `needs-migration` | Remind reviewers to be extra alert |
| Status | `blocked`, `needs-info`, `ready` | Show which step it is currently stuck at |
| Priority | `priority: high`, `priority: low` | Help arrange the review order |

Labels need clear maintenance responsibility: who may add them, who removes them, and who updates them when the status changes. If labels go unmaintained for a long time, search and filtering results become misleading. Teams can pair labels with automation rules that add area labels based on the paths changed — for example, changes under `docs/` get `documentation` — but automated labels can only assist with classification, not judge risk. Labels that need human judgement, such as `breaking-change`, should still be confirmed by the author or a reviewer.

When Drafts, templates and labels work together, the process becomes clearer: a Draft says “look at the direction first”, the template guarantees “the information is complete”, and labels help with “correct triage”. If any of the three is missing, reviewers have to keep asking for basic information in the comments, and the number of round trips naturally grows.

:::tip[💡 Tip]
At the start of a Draft PR’s title or description, state what kind of feedback you want — for example, “only confirming the API interface direction; the implementation is not finished yet”. When reviewers know what to look at, they will not spend time picking at details that have not been handled yet.
:::

:::warning[⚠️ Common mistake]
Treating a Draft as a private backup and leaving it sitting for a long time. A Draft still gradually diverges from the main line, and its check results go stale. If it cannot move forward for several days, record the current status and next step in the description, or close the PR and reopen it when it is ready.
:::

:::example[📝 Example 1: Should this PR start as a Draft?]
**Question**: A feature needs a new API endpoint and a change to a table structure. The interface fields have not yet been confirmed with the front end, but the back-end skeleton is done. Should the author open a regular PR directly, or a Draft PR first?

**Steps**:

1. The interface is not settled, so the most valuable feedback reviewers can give right now is confirming the field design, not checking a complete implementation.
2. A table change has a wide impact, and publishing early lets the people involved assess the migration risk.
3. So open it as a Draft first and note the items awaiting confirmation in the description; once the interface is settled and tests are added, convert it to Ready.

**Answer**: Open a Draft PR first to get direction feedback; after the design is settled, complete the verification and convert it to formal review.
:::

:::example[📝 Example 2: Does the template have too many fields?]
**Question**: A team’s PR template has twelve fields, and authors often delete whole sections or fill in “none”. How should it be improved?

**Steps**:

1. Check whether each field has ever influenced a review decision; fields that are never used should be deleted.
2. Keep the four core fields: summary, scope of impact, how it was verified, and risks.
3. Handle special situations with checkbox prompts — for example, only requiring extra explanation when “involves a data migration” is ticked.

**Answer**: Cut it down to the core fields that can influence review decisions, and use checkboxes for special situations.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which situation is a Draft PR best suited to?**
- [x] The direction is not yet settled and you want early feedback, but it is not ready to merge
- [ ] The change is complete, tests pass, and it is waiting to merge
- [ ] You do not want anyone to see the changes

> Explanation: A Draft publishes the unfinished state and collects direction feedback, while avoiding being mistaken for something mergeable.

**2. Where does a PR template have to live for GitHub to fill it in automatically?**
- [x] `pull_request_template.md` in the repository root or the `.github/` directory
- [ ] On each author’s personal settings page
- [ ] In the branch name

> Explanation: GitHub reads the template file in the repository and fills in the description field automatically when a PR is opened.

**3. Which label most needs human judgement and is not suited to being added fully automatically?**
- [x] `breaking-change`
- [ ] `documentation`, judged by path
- [ ] A language label judged by file extension

> Explanation: Whether something is a breaking change depends on its semantic impact; it cannot be judged from paths or extensions alone.

**4. Before converting a Draft to Ready for review, what should the author do first?**
- [x] Check the diff personally, complete the description, and confirm the check results
- [ ] Delete all the discussion threads
- [ ] Blank out the title

> Explanation: Converting to formal review means the author believes the change can be evaluated, so the basic checks should be done first.
:::

## 1-2 The review process: comments, suggested changes and approval

Efficient code review is not picking faults line by line; it is confirming three things with as few round trips as possible: **does the change solve the right problem, is the implementation safe and reliable, and will it be understandable to maintain later**. Reviewers should read the PR description and scope of impact before looking at the diff. If the description does not make the purpose clear, ask the author to complete it first instead of diving into details and guessing at intent.

GitHub review comments come in three levels, each used at a different time:

- **Line comment**: a problem or question about a specific line of code, suited to pointing out errors, edge cases and naming issues.
- **Suggested change**: the reviewer provides a ready-to-apply change snippet that the author can commit with one click. Suited to typos, clear small fixes and formatting adjustments.
- **Overall review verdict**: Comment (comments only), Approve, or Request changes, representing the reviewer’s judgement of the whole PR.

A suggested change is written with a `suggestion` code block in the comment:

````markdown
```suggestion
const timeoutMs = 3000;
```
````

When using suggested changes, note that the suggested content must be applicable on its own and should not smuggle in design changes that need discussion. If a fix involves several linked places or a logic trade-off, explain the reasoning in a comment and let the author make and verify the change, rather than producing an untested state with one click.

Approval (Approve) means the reviewer is willing to vouch for “this can be merged”, so it should have clear standards. Common approval conditions include: the purpose matches the implementation, critical paths have test coverage, there are no unhandled security or data risks, and the description and documentation are updated in step. If there are only small suggestions that do not affect merging, approve and explain in a comment; if there are problems that must be fixed, use Request changes and clearly list the items blocking the merge, so the author does not have to guess which comments must be addressed and which are only for reference.

Comment quality directly affects the number of round trips. A good review comment has three elements: **point to the location, explain the reason, and give a direction**. For example, “this accesses the first element when the array is empty and will throw an exception; consider checking the length first” is more actionable than “there is a problem here”. Opinions about design trade-offs should distinguish “must change” from “personal preference”; preference opinions without team-convention support should not block a merge.

When responding to review, authors should handle each thread in turn: for comments already fixed, reply with an explanation and mark Resolve conversation; for comments they disagree with, give reasons and evidence rather than simply ignoring them; when more information is needed, ask explicitly. After pushing new commits, the author should briefly describe what changed in this round in the PR, so reviewers only need to look at the incremental diff. If the scope of changes is large, reviewers can use the “Viewed” marker for files they have already seen and use the changes-since-last-review view to narrow the scope.

Review pace also needs managing. A PR that goes unreviewed for a long time accumulates conflicts and stale checks. Teams can agree on response time limits, designate backup reviewers, and use labels or a board to show waiting status. If a reviewer cannot finish within a reasonable time, they should say so early or hand it over, rather than leaving the PR waiting in silence.

:::tip[💡 Tip]
When reviewing, look at the tests and interface changes before the implementation details. Tests show the behaviour the author expects, and interface changes determine the scope of impact; once both are confirmed, reviewing the details has more direction.
:::

:::warning[⚠️ Common mistake]
Using Request changes to leave a pile of preference opinions without marking which ones block the merge. The author cannot judge priorities and round trips increase; must-fix items and reference suggestions should be clearly distinguished.
:::

:::example[📝 Example 1: A comment or a suggested change?]
**Question**: A reviewer finds a misspelled variable name, and only one place needs fixing. Should they use an ordinary comment or a suggested change?

**Steps**:

1. The fix is clear and can be applied on its own.
2. A suggested change lets the author apply it with one click, saving manual editing and back-and-forth confirmation.
3. If the same name appears in many places, comment instead and ask the author to fix it globally and verify.

**Answer**: A single clear fix suits a suggested change; linked changes in several places should be explained in a comment.
:::

:::example[📝 Example 2: Approve, or request changes?]
**Question**: A PR’s feature is correct and its tests are complete, but the reviewer prefers a different naming style and the team conventions do not specify one. Should they approve or Request changes?

**Steps**:

1. Blocking a merge should be based on correctness, safety and conventions.
2. A personal preference with no convention behind it is not grounds for blocking.
3. Approve, and raise the naming suggestion in a comment for the author to decide whether to adjust.

**Answer**: Approve the merge, and raise the naming preference as a non-blocking comment.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which situation is a suggested change best suited to?**
- [x] A small fix that is clear and can be applied on its own
- [ ] An architectural redesign that needs discussion
- [ ] A new feature whose requirements are not yet confirmed

> Explanation: Suggested changes suit clear fixes that can be applied with one click; design trade-offs should be discussed in comments.

**2. How should Request changes comments be written to be efficient?**
- [x] Clearly list the items blocking the merge and the reasons
- [ ] Write only the words “please fix”
- [ ] List every preference as a must-fix

> Explanation: The author needs to know which problems must be addressed and why, in order to fix them efficiently.

**3. After handling a review comment thread, what should the author do?**
- [x] Reply with the outcome and mark Resolve conversation
- [ ] Delete the thread
- [ ] Close the PR and reopen it

> Explanation: Replying and marking it resolved lets reviewers quickly confirm how each point was handled.

**4. If a reviewer cannot finish a review for a long time, what is the better approach?**
- [x] Say so early and hand it over to a backup reviewer
- [ ] Not reply and let the PR keep waiting
- [ ] Approve changes they have not looked at

> Explanation: Communicating and handing over early prevents the PR from accumulating conflicts and stale checks while it waits.
:::

## 1-3 Merge strategies: merge, squash and rebase

GitHub offers three ways to merge. The difference is not “whether it can merge”, but what shape the main-line history takes after merging, and what tracing and rollback will cost later.

**Create a merge commit (merge)** keeps every commit on the branch and adds a merge commit recording the merge point. The advantage is that the development process and branch structure are preserved in full, so later it is clear which commits belonged to the same piece of work; the disadvantage is a more complex main-line history, with fragmentary fix-up commits kept as well. It suits long-lived branches, changes whose full context needs preserving, or teams that habitually treat merge commits as release boundaries.

**Squash and merge (squash)** compresses all the commits on the branch into a single commit before it enters the main line. The advantage is a clean main-line history where each commit corresponds to one complete change, and rollback only needs to revert one commit; the disadvantage is that the development process within the branch disappears, and if the commit message is not tidied up properly, the detailed context is lost. It suits short-lived feature branches, branches with uneven commit-message quality, or teams that want to manage history in units of PRs. With squash, the merge commit message should be composed from the PR title and description, not mechanically concatenated from all the fragmentary messages.

**Rebase and merge (rebase)** replays the branch commits one by one after the latest point on the main line, forming a straight-line history with no merge commit. The advantage is a linear history with each commit still preserved individually; the disadvantage is that commit hashes change, and if the branch commits themselves are poor quality, the main line still keeps the fragmentary records. It suits branches whose commits have been tidied up, where each commit can be understood and tested on its own.

The three strategies can be judged with the table below:

| Consideration | merge | squash | rebase |
| --- | --- | --- | --- |
| Main-line shape | Branch structure preserved | Straight line, one commit per PR | Straight line, commits preserved |
| Development process | Preserved in full | Compressed away | Preserved but hashes rewritten |
| Rollback unit | The merge commit | A single commit | Several commits |
| Suited branches | Long-lived, context needed | Short-lived feature branches | Commits already tidied up |

Teams should enable only the agreed merge methods in the repository settings, so members do not each choose by personal habit and produce an inconsistent history style. The setting is under the repository’s Settings → General → Pull Requests, where you can tick the allowed merge methods and set branches to be deleted automatically after merging. Whether to allow auto-merge (merging automatically once checks pass) should also be agreed: it reduces waiting, but only on the premise that required checks and review rules are fully configured; otherwise auto-merge may bypass human confirmation.

When choosing a strategy, also consider the rollback scenario. If a change causes problems and needs rolling back, squash’s single commit is the easiest to revert; merge requires reverting the merge commit and minding the restrictions on later merging the same branch again; rebase requires handling several commits one by one. For high-risk changes, “easy to roll back” often matters more than “pretty history”.

Whichever strategy is used, confirm before merging: required checks pass, review is approved, conflicts are resolved, and the description and labels are correct. The merge method is only a choice about how history is presented; it cannot replace these quality gates.

:::tip[💡 Tip]
If the team uses squash, spend a minute tidying the merge commit message before merging: the first line states the purpose of the change clearly, and the body keeps the key trade-offs and links to related Issues. When you look through history later, that text is the most valuable record there is.
:::

:::warning[⚠️ Common mistake]
Allowing all three merge methods to coexist with no agreement, producing a messy main-line history style and inconsistent rollback methods. Restrict them in the repository settings to the team’s agreed method, and write it into the contribution guide.
:::

:::example[📝 Example 1: Which merge for a short-lived feature branch?]
**Question**: A short-lived feature branch has nine commits, several of them “fix tests” and “adjust formatting”. The team wants each commit on the main line to correspond to one complete change. Which merge method should be chosen?

**Steps**:

1. Fragmentary commits have no independent reading value; keeping them only adds noise to the history.
2. Squash compresses the whole branch into a single commit, matching the “one change, one commit” goal.
3. Tidy the commit message when merging, keeping the purpose and key trade-offs.

**Answer**: Use Squash and merge, and tidy the merge commit message.
:::

:::example[📝 Example 2: Which merge for a long-lived branch?]
**Question**: A long-lived branch spans several weeks and contains several milestone commits, and the team will need to trace each stage’s decisions later. Which merge method should be chosen?

**Steps**:

1. The milestone commits themselves have tracing value and should not be compressed away.
2. Merge preserves all the commits and the branch structure, and marks the integration point with a merge commit.
3. If the commits are tidied up and the team prefers a straight-line history, rebase is also an option, but the hashes will change.

**Answer**: Use Create a merge commit to preserve the full context.
:::

:::quiz[🧠 Quiz 1-3]
**1. What is the main effect of Squash and merge?**
- [x] It compresses all the branch’s commits into a single commit entering the main line
- [ ] It preserves the branch structure and adds a merge commit
- [ ] It deletes old commits on the main line

> Explanation: Squash represents the whole PR with a single commit, keeping the main-line history clean and easy to roll back.

**2. What is the main difference between Rebase and merge and merge?**
- [x] Rebase forms a straight-line history with no merge commit, but rewrites commit hashes
- [ ] Rebase deletes all the files on the branch
- [ ] Merge does not need review approval

> Explanation: Rebase replays commits after the main line, so history is linear but hashes change; merge preserves the branch structure.

**3. How should a team avoid inconsistent merge methods?**
- [x] Enable only the agreed merge methods in the repository settings
- [ ] Flip a coin before each merge
- [ ] Forbid everyone from merging

> Explanation: Restricting the available methods in the repository settings keeps the history style and rollback method consistent.

**4. For a high-risk change, what should be considered first when choosing a merge strategy?**
- [x] How easy it is to roll back if something goes wrong
- [ ] Whether the commit message is the shortest
- [ ] Whether the branch name looks nice

> Explanation: For high-risk changes, rollback cost usually matters more than how the history looks.
:::

## 1-4 Handling conflicts, out-of-date branches and splitting large PRs

A branch falling behind the main line and a merge conflict are two different states, handled in different ways. **Out-of-date** means the main line has new commits that the branch does not, but the areas they modify do not overlap, so updating the branch is enough; a **conflict** means both sides modified the same content and Git cannot automatically decide which version to keep, so it must be resolved manually. Confusing the two leads to unnecessary history rewrites or the wrong resolution approach.

There are two common ways to update an out-of-date branch:

```bash
# Approach 1: merge the main line into the branch, preserving the history structure
git fetch origin
git merge origin/main

# Approach 2: replay the branch commits after the main line, keeping a straight-line history
git fetch origin
git rebase origin/main
git push --force-with-lease
```

The choice depends on the team’s history conventions and whether the branch is shared by several people. Merge does not rewrite existing commits, so it suits shared branches; rebase keeps a straight line but rewrites commit hashes, so pushing requires `--force-with-lease`, and you should first confirm nobody else is working on the same branch. The Update branch button in the GitHub interface is equivalent to merging the main line into the branch, and suits quick updates with no conflicts.

When resolving a conflict, first understand what each side was trying to do, rather than mechanically keeping one side:

1. Run `git status` to confirm the list of conflicted files.
2. Open the file, find the `<<<<<<<`, `=======` and `>>>>>>>` markers, and understand what each side was changing and why.
3. Edit it into the correct merged result and remove the conflict markers.
4. Run the relevant tests to confirm the merged result behaves correctly.
5. `git add` the conflicted files and complete the commit or continue the rebase.

If the conflict is very wide or the intent is unclear, talk to the author who modified the same area instead of guessing. Always run tests after resolving, because “no conflict markers” only means the text merged; it does not mean the logic is correct.

**Large PRs** are the main enemy of review efficiency: the more lines changed, the more easily reviewers skim, the more easily defects slip through, and the higher the chance of conflicts. Common strategies for splitting a large PR include:

- **Split by layer**: merge the data model and interface definitions first, then the implementation, and finally the interface presentation.
- **Split by feature**: give independent features their own PRs, even if they belong to the same large requirement.
- **Refactor first, feature second**: merge a pure refactor (no behaviour change) on its own first, so the feature PR’s diff contains only behaviour changes.
- **Stacked PRs**: later PRs use the previous branch as their base, forming a dependency chain; suited to large work that must proceed in sequence, but note that changes to an earlier segment affect the later ones.

When splitting, each PR should pass checks independently, be understandable independently, and leave the main line usable after merging. If some intermediate state would break a feature, use a feature flag to hide the unfinished behaviour, or adjust the split boundaries. Splitting is not cutting files arbitrarily in half; it is cutting along boundaries that can be verified independently.

Prevention beats cure: frequently updating long-lived branches from the main line, avoiding several people making wide changes to the same file at once, and committing formatting separately from logic changes all significantly reduce conflict costs.

:::tip[💡 Tip]
Before starting to modify a popular file, check whether any other in-progress PRs modify the same area. Coordinating the order early is far cheaper than resolving a wide conflict afterwards.
:::

:::warning[⚠️ Common mistake]
Using rebase on a branch shared by several people and force-pushing, leaving other members’ local history inconsistent with the remote. Shared branches should be updated with merge; rebase is only for branches you own alone.
:::

:::example[📝 Example 1: Out of date, or conflicted?]
**Question**: A PR shows the branch is three commits behind the main line, but there is no conflict warning. How should the author handle it?

**Steps**:

1. No conflict means the modified areas do not overlap; the branch only needs updating.
2. Click Update branch on GitHub, or merge/rebase the main line locally and push.
3. After updating, confirm the checks rerun and pass.

**Answer**: Updating the branch is enough; there is no need to resolve conflicts manually.
:::

:::example[📝 Example 2: Splitting a large PR]
**Question**: One PR contains a table migration, a new API, a front-end page and a lot of formatting, and reviewers find it hard to read. How should it be split?

**Steps**:

1. Put the formatting changes in their own PR and merge them first, to reduce diff noise later.
2. Split the table migration and the API by layer, each with its own verification method.
3. Open the front-end page PR after the API merges; hide unfinished behaviour behind a feature flag.

**Answer**: Split along the boundaries of formatting, data layer, API and front end into PRs that can be verified independently.
:::

:::quiz[🧠 Quiz 1-4]
**1. When a branch is behind the main line but has no conflicts, what is the correct handling?**
- [x] Update the branch and confirm the checks pass
- [ ] Delete the branch and start over
- [ ] Force-push the main line directly

> Explanation: Being behind only means the main line has new commits; updating the branch is enough, with no manual conflict resolution needed.

**2. Why must tests be run after resolving a conflict?**
- [x] A completed text merge does not mean the logic is correct
- [ ] Tests automatically delete conflict markers
- [ ] You cannot push without running tests

> Explanation: Conflict resolution is a human judgement, and tests must verify the behaviour of the merged result.

**3. When updating a branch shared by several people from the main line, which approach should be preferred?**
- [x] Merge, because it does not rewrite existing commits
- [ ] Rebase and force-push
- [ ] Delete the remote branch

> Explanation: Merge does not rewrite history, so it does not break other members’ local state.

**4. What is the correct boundary for splitting a large PR?**
- [x] Each PR can be verified independently and leaves the main line usable after merging
- [ ] Split by alphabetical order of file names
- [ ] Exactly one hundred lines per PR

> Explanation: Splitting should follow boundaries that can be understood and verified independently, not a mechanical line count.
:::

:::try[🧪 Try it]
1. Open a Draft PR in a practice repository, state in the description what kind of feedback you want, and confirm the checks still run.
2. Add `.github/pull_request_template.md` with the four fields — summary, scope of impact, how it was verified, and risks — then open a new PR and confirm the template is filled in automatically.
3. Create the three labels `bug`, `feature` and `breaking-change`, and add the appropriate labels to a PR.
4. Ask a partner to leave a suggested change on your PR, actually apply it, and mark Resolve conversation.
5. In the repository settings, enable only one merge method and turn on automatic branch deletion after merging.
:::

:::challenge[🔥 Challenge]
1. Design a label system for a three-person team, explaining each dimension’s maintenance responsibility and when labels are removed.
2. Split a hypothetical large requirement (data migration + API + front end) into stacked PRs, draw the dependency order, and explain how each segment is verified independently.
3. Compare the steps for merge, squash and rebase when “rolling back a merged change”, and write down how a team should choose.
:::

:::key[🔑 Key terms]
**Draft PR**: a PR that publishes an unfinished state and collects direction feedback, but is not yet ready to merge. **PR template**: the description format filled in automatically when a PR is opened. **Labels**: markers used for classification, triage and showing status. **Suggested change**: a change snippet a reviewer provides that can be applied with one click. **Approve / Request changes**: the approval and changes-requested review verdicts. **Squash and merge**: compressing a branch’s commits into a single commit to merge. **Rebase and merge**: replaying a branch’s commits after the main line to form a straight-line history. **Out-of-date branch**: the main line has new commits that the branch has not yet taken in. **Conflict**: both sides modified the same place and it must be resolved manually. **Stacked PR**: a large change split into a dependency chain. **Feature flag**: a switch mechanism that hides unfinished behaviour.
:::

:::exam[🏆 Exam: Chapter 1]
**1. What is the main value of a Draft PR?**
- [x] Publishing an unfinished state early and getting direction feedback
- [ ] Hiding changes so nobody can see them
- [ ] Skipping all automated checks

> Explanation: A Draft lets reviewers see the diff and discussion while signalling it is not yet ready to merge.

**2. What is the first principle of PR template design?**
- [x] Fields should be able to influence review decisions and be easy to fill in
- [ ] The more fields, the better
- [ ] Forcing authors to write long descriptions

> Explanation: Fields that cannot influence decisions only add burden; delete them or turn them into checkbox prompts.

**3. In a label system, which dimension does `blocked` belong to?**
- [x] Status
- [ ] Type
- [ ] Impact

> Explanation: `blocked` indicates the currently stuck status, and someone needs to be responsible for updating and removing it.

**4. What is the most effective composition of a review comment?**
- [x] Point to the location, explain the reason, and give a direction
- [ ] Only express dissatisfaction
- [ ] Paste the entire file contents

> Explanation: Actionable comments reduce round trips and make it clear to the author how to fix things.

**5. Which of the following opinions should not block a merge?**
- [x] A personal naming preference with no team convention behind it
- [ ] An error that would cause data loss
- [ ] An unhandled security vulnerability

> Explanation: Blocking a merge should be based on correctness, safety and conventions, not personal preference.

**6. Which branch is Squash and merge best suited to?**
- [x] A short-lived feature branch with fragmentary commits
- [ ] A long-lived branch whose full milestones must be preserved
- [ ] A release branch shared by several people

> Explanation: Squash compresses fragmentary commits into a single change, keeping the main-line history clean.

**7. What is the cost of Rebase and merge?**
- [x] Commit hashes change
- [ ] File contents are lost
- [ ] Checks cannot pass

> Explanation: Replaying commits with rebase produces new hashes, so shared branches need special care.

**8. What is the difference between a branch being behind and a conflict?**
- [x] Being behind only needs an update; a conflict needs a human to judge what content to keep
- [ ] The two are exactly the same
- [ ] Being behind requires deleting the branch

> Explanation: Being behind means the modifications do not overlap; a conflict means both sides modified the same place.

**9. When splitting a large PR, how should an intermediate state that would break a feature be handled?**
- [x] Use a feature flag to hide the unfinished behaviour, or adjust the split boundaries
- [ ] Merge it directly and hope nobody uses it
- [ ] Stuff all the changes back into a single PR

> Explanation: The main line should stay usable after each PR merges, and feature flags are a common means of ensuring that.

**10. Which of the following is not something that must be confirmed before merging?**
- [x] Whether the branch name rhymes
- [ ] Required checks pass
- [ ] Review is approved and conflicts are resolved

> Explanation: The merge quality gates cover checks, review and conflict status, not how nice the branch name looks.
:::
