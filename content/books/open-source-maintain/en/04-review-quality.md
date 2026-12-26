---
title: 'Code Review & Quality Gates'
order: 4
level: 3
minutes: 20
summary: 'Build a repeatable review checklist and severity labels for an open-source project, write constructive feedback that criticises code rather than people, layer Lint, type checks and tests as automated gates, and keep main trustworthy with merge strategies and branch protection.'
---

:::note[📌 Chapter overview]
Code review is not about finding fault; it is a conversation in which maintainers and contributors jointly protect project quality. This chapter starts with a repeatable review checklist and a shared severity scale, then turns blunt criticism into feedback people can act on. Next you hand mechanical checks to Lint, types and tests, and finally use merge strategies and branch protection so every commit that reaches main has earned its place.
:::

## 4-1 Review checklist and standards

When a Pull Request (PR) arrives, the biggest risk for a maintainer is reviewing by feel: remembering to check the tests on Monday, forgetting compatibility on Tuesday, and getting stuck in a style argument on Wednesday. A review checklist turns lessons learned from past mistakes into a standard that is **repeatable, handover-friendly and explainable**. It also serves as a guide for contributors, telling them upfront what kinds of changes will be accepted instead of letting them guess after a rejection.

A mature review covers six dimensions: **correctness** (does the logic meet the requirement, and are edge cases and error paths handled?), **compatibility** (does it break a public API or an existing data format?), **tests** (is the new behaviour covered, and is regression prevented?), **security** (input validation, permissions, secrets and injection risks), **performance and resources** (time complexity, memory allocations, repeated queries inside loops) and **maintainability** (naming, duplication, and whether documentation and the changelog are in sync). The last dimension also includes **scope**: does the PR do one thing, and has it mixed in unrelated reordering or formatting that makes the real change hard to see?

Not every item carries the same weight. In practice, label comments in three tiers: **blocking** means a bug, security risk, breaking change or missing essential test that must be fixed before merge; **suggestion** means an improvement that does not affect correctness and is the author's choice; **nit** means a small naming or formatting point that a tool could handle. Once the tiers are explicit, discussions stop circling around "is this actually required or not?"

| Dimension | What to check | Typical severity |
| --- | --- | --- |
| Correctness | Requirements met, null and boundary cases, exceptions and error returns | Blocking |
| Compatibility | Public API, config format and serialised fields remain backward compatible | Blocking |
| Security | Input validation, permission checks, secrets, injection and path traversal | Blocking |
| Tests | New tests cover new behaviour and regression cases; tests are stable | Blocking |
| Performance | Complexity, N+1 queries, unnecessary allocations and repeated work | Suggestion |
| Maintainability | Clear naming, no duplication, docs and CHANGELOG updated | Suggestion / nit |
| Scope | One concern per PR, no large unrelated reformatting | Suggestion |

Putting the checklist directly into `PULL_REQUEST_TEMPLATE.md` or `CONTRIBUTING.md` lets contributors self-check before requesting a review, cutting down round trips. Here is a template you can adopt as-is:

```md
# Pull Request review checklist

Scope:
- [ ] PR addresses a single issue and stays focused
- [ ] No unrelated reformatting or generated files

Correctness:
- [ ] Logic satisfies the linked issue requirements
- [ ] Edge cases, null values and error paths are handled
- [ ] Public API and data formats remain backward compatible

Safety and quality:
- [ ] User input is validated; no secrets are committed
- [ ] Tests cover new behavior and regression cases
- [ ] Lint, type check and test suite pass in CI
- [ ] Documentation / CHANGELOG updated if behavior changed

Review labels:
- blocking: must be fixed before merge
- suggestion: improvement, author's choice
- nit: minor style point, optional
```

A checklist needs to stay alive: whenever a production incident or a subtle defect is found, ask "which checkpoint could have caught this earlier?" and add that item. Conversely, if a rule has never caught a real issue, review it periodically and consider removing it so the list does not bloat into formalism nobody reads.

:::tip[💡 Tip]
Prefix every review comment with `blocking:`, `suggestion:` or `nit:`, and link the checklist from the PR description. Contributors can tell the weight of each remark at a glance without guessing whether it will block the merge.
:::

:::warning[⚠️ Common mistakes]
Treating personal taste as a hard standard is the most common source of friction. If a style is not written in `CONTRIBUTING.md` and has no matching Lint rule, raise it as a suggestion rather than demanding a rewrite with `blocking`; otherwise fewer people will want to contribute.
:::

:::example[📝 Example 1: Applying the checklist to a null-fix PR]
**Task**: A contributor opens a PR titled "Fix crash when user profile has no avatar" that changes `profile.avatar.url` to `profile.avatar?.url ?? DEFAULT_AVATAR`. Walk through the checklist and give a graded conclusion.

**Steps**:

1. Scope: only one value-access expression changed, no unrelated formatting — pass.
2. Correctness: optional chaining handles `avatar` being `null` or `undefined` and supplies a default, but check whether `profile` itself can be null and whether an existing `avatar` with an empty `url` would still show a broken image.
3. Compatibility: the return type stays a string and the public API is unchanged — pass.
4. Tests: check for a new unit test covering the "no avatar" case; if missing, that is a blocking item.
5. Security and docs: no input validation or secrets involved; the default image is existing behaviour, so no doc change is needed.

**Answer**: "Needs small changes before merge." The blocking item is adding tests for a null `profile` and an empty `avatar.url`, and extending the guard to `profile?.avatar?.url || DEFAULT_AVATAR` if needed. Whether to standardise on `||` is a style preference, so label it `suggestion` and do not block the merge on it.
:::

:::example[📝 Example 2: Grading three review comments]
**Task**: While reviewing a "Add API rate limiting" PR, you think of three things: (A) the code concatenates the user-supplied `X-Rate-Limit` header into a cache key without validation; (B) the function name `checkRate` is inconsistent with the project's `enforceRateLimit` convention; (C) the constant `60` could be extracted into a named constant for easier tuning. Grade each and explain why.

**Steps**:

1. A: An unvalidated header in a cache key can be used to generate huge numbers of distinct keys, diluting the cache or growing memory — a security and resource risk → `blocking`.
2. B: Inconsistent naming hurts readability but not runtime behaviour, and can be guided with a suggestion → `suggestion` (only blocking if a Lint rule already enforces it).
3. C: Extracting a constant is a reasonable design choice, but is a matter of preference and maintainability → `suggestion` or `nit`.

**Answer**: Only A must be fixed before merge, along with a test for a malicious header. Raise B and C as suggestions and let the author decide. The basis for grading is always "does it cause real risk?" rather than "do I like it?"
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the main value of a review checklist?**
- [x] Turning quality standards into a repeatable, handover-friendly and explainable process
- [ ] Letting maintainers approve PRs without reading the code
- [ ] Replacing automated tests and CI

> Explanation: A checklist makes implicit experience explicit so different reviewers judge consistently and contributors know what is expected; it cannot replace reading code or automated checks.

**2. Which comment is most appropriately labelled `blocking`?**
- [x] A breaking change to a public API's return type with no documentation or migration notes
- [ ] A variable name that differs from the project convention
- [ ] A suggestion to extract a magic number into a constant

> Explanation: A breaking change directly affects downstream users and must be resolved before merge; naming and constant extraction are suggestions or nits.

**3. A checklist rule has never caught a real issue in a long time. What should a maintainer do?**
- [x] Review it periodically and consider trimming or removing it to avoid formalism
- [ ] Raise its severity so every PR must satisfy it
- [ ] Copy it into more documents for emphasis

> Explanation: A checklist should evolve with the project; dead checks only add burden and reduce everyone's respect for the list.
:::

## 4-2 Writing constructive feedback

The hardest part of review is often not spotting a problem, but **explaining it so the author wants to fix it**. The same defect written as "this is garbage, rewrite it" puts contributors on the defensive, while "concurrent requests here could double-charge; please put the check and the debit in one transaction" tells them exactly what to do. Constructive feedback is **about the code, not the person**: describe the behaviour and its impact rather than judging the author's ability.

A useful four-part structure is **Observation → Impact → Suggestion → Room to disagree**: point to the specific file, line or reproduction condition (observation), explain what goes wrong and when (impact), offer an actionable direction or a code snippet (suggestion), and finish with "feel free to explain if you had a different design in mind" (room to disagree). This is both clear and courteous, and it prevents misjudgements caused by missing context.

Watch out for a few especially damaging phrases: "obviously", "common sense" and "just tweak it" make the other person feel belittled; "why didn't you just use X?" reads as an accusation; and "please refactor" with no reason leaves the author at a loss. By contrast, starting with "Could you help me understand…", "Have you considered…" or "My concern is…" turns opposition into joint problem-solving. Do not forget to **give credit where it is due**: pointing out a part that was handled well keeps the review from being purely negative and makes contributors more likely to come back.

| Avoid | Rewrite instead | What improves |
| --- | --- | --- |
| This is a messy mess | This function both parses and writes to the DB, so changing a field later is easy to miss; could it be split into two functions? | Names the coupling and its risk |
| Obviously a bug | When `items` is an empty array, `items[0].id` throws a TypeError; please add a null guard first. | Gives a reproduction and a fix |
| Why not use a cache? | Is there a particular reason not to cache here? I worry about hitting the database on every request under load. | Asks instead of accusing |
| Please refactor everything | The error handling here is tangled with the main flow; at least extracting `parseError()` would help. | Shrinks it to a first concrete step |
| LGTM | Checked the tests and permission logic; two minor nits, non-blocking — happy to merge. | States the basis of the review |

Timing matters too. Smaller PRs and faster replies keep the cost of change low; if the direction is clearly off, leave a comment at the PR level early or suggest a short conversation rather than going back and forth on one line. For first-time contributors, add a friendly explanation or even offer a small snippet; that patience often earns you a long-term co-maintainer.

:::tip[💡 Tip]
When you are unsure whether you have misunderstood, write `question:` rather than `blocking:`. For example, "Is this timeout intentionally left for the retry mechanism?" clarifies the context and avoids demanding an unnecessary change based on a wrong assumption.
:::

:::warning[⚠️ Common mistakes]
Do not demand a large refactor without pointing to specific code or reproduction steps, and never critique a contributor's habits or experience in passing. "Please swap the whole thing for another framework" exceeds the PR's scope and is hard to resolve in a comment thread; raise major direction issues in a separate issue instead.
:::

:::example[📝 Example 1: Rewriting an emotional comment as constructive feedback]
**Task**: A maintainer left "This is a messy mess, clearly no thought was given to concurrency, rewrite it" on a PR. Rewrite it using Observation → Impact → Suggestion → Room to disagree.

**Steps**:

1. Observation: point to the exact place and situation — `src/billing.js:42` reads the balance and then debits, with no transaction or lock between them.
2. Impact: two simultaneous requests can both read a sufficient balance, causing a double or overdraft debit.
3. Suggestion: wrap "check balance + debit" in a single database transaction and add a concurrency test.
4. Room to disagree: if an upstream idempotency key already protects this path, invite the author to explain so you can reassess.

**Answer**: "`blocking: At src/billing.js:42 the balance check and the debit are separate operations. If two requests arrive at once, both may pass the check and overdraw. Please wrap them in a single database transaction and add a test for the concurrent case. If an upstream idempotency key already guarantees this, let me know and we can confirm together whether a change is still needed.`" It has evidence, a consequence, a concrete fix and respect for the author's context.
:::

:::example[📝 Example 2: Using a question to clarify a design trade-off]
**Task**: A contributor recomputes an expensive permission table on every request. You want to raise the performance concern but are unsure whether this is deliberate. Write a `question:` comment.

**Steps**:

1. Assume the author had a reason rather than concluding "this has a performance bug".
2. State what you observed: every request reloads and recomputes `permissions`.
3. State the specific impact you worry about: repeated database queries under high traffic.
4. Invite context and offer a possible direction.

**Answer**: "`question: I noticed permissions are recomputed on every request (src/auth.ts:88). Is caching deliberately avoided so permission changes take effect immediately? I am concerned about repeated database queries under high traffic; if immediacy is required, a short TTL cache with invalidation might help. If there is a trade-off you had in mind, please share it.`" Even if the author has a good reason, they will not feel dismissed.
:::

:::quiz[🧠 Quiz 4-2]
**1. What is the core principle of constructive feedback?**
- [x] Comment on the code's behaviour and impact, not on the person who wrote it
- [ ] Keep it as short as possible, ideally just "rewrite this"
- [ ] Label every comment blocking to show you care

> Explanation: Critiquing code rather than people lowers defensiveness and keeps the discussion on improving the software; severity labels and reasons matter just as much.

**2. Which opening is most likely to turn the discussion into a confrontation?**
- [x] Why didn't you just use an existing library? Don't you know about it?
- [ ] Is there a particular reason this does not use an existing library?
- [ ] I worry that a hand-rolled implementation adds maintenance cost; is it worth evaluating alternatives?

> Explanation: Condescending or rhetorical phrasing feels like an accusation; asking a question or stating a concern enables cooperation.

**3. What is the correct order of the four-part feedback structure?**
- [x] Observation → Impact → Suggestion → Room to disagree
- [ ] Verdict → Criticism → Demand → Urge
- [ ] Praise → Silence → Merge → Discuss later

> Explanation: Stating what you saw and what it causes, then offering an actionable suggestion and leaving room for context, is the easiest way to be understood and accepted.
:::

## 4-3 Automated checks: Lint, types and tests

Human review attention should go to design trade-offs, whether requirements are met and potential risks — not to "is there an extra semicolon?" or "was the parameter typed?". Any rule a tool can determine should be handed to **automated checks** and enforced in CI. That way code from different contributors converges on one standard, and reviewers do not spend their time on mechanical fault-finding.

An automated defence usually has three layers. **Lint and formatting** (ESLint, Ruff, Prettier, gofmt) check code style, unused variables, suspicious patterns and security anti-patterns, and most findings can be fixed with `--fix`. **Type checking** (`tsc --noEmit`, mypy, pyright, rustc) catches type mismatches, possible null dereferences and incomplete union handling before the code ever runs, preventing an entire class of runtime crashes. **Tests** (unit, integration and regression) verify behaviour, with coverage serving as a map of "which paths are still unverified".

The three layers are also enforced at different moments: local pre-commit hooks (husky, pre-commit, lefthook) let contributors fix issues before pushing, giving the fastest feedback; but hooks can be skipped with `--no-verify`, so **CI is the only trustworthy gate**. Both should share the same configuration and tool versions to avoid "it passes on my machine but fails in CI".

| Layer | Typical tools | What it catches | Speed | Auto-fixable? |
| --- | --- | --- | --- | --- |
| Format / Lint | Prettier, ESLint, Ruff, gofmt | Inconsistent style, unused variables, suspicious patterns | Fast (seconds) | Mostly yes |
| Type check | `tsc --noEmit`, mypy, pyright | Type mismatches, null access, unhandled branches | Medium | No |
| Unit tests | pytest, Vitest, Jest, go test | Logic errors, boundary conditions | Medium | No |
| Integration / regression | Playwright, pytest + fixtures | Module interaction, broken API contracts | Slower | No |
| Security scanning | dependabot, CodeQL, pip-audit | Known vulnerabilities, leaked secrets | Medium to slow | Partially |

When adding CI checks, beware of creating new obstacles in the name of safety. Turning dozens of new rules into errors at once will make every in-flight PR go red; a better approach is to observe in warning mode or enable rules only for new code, then tighten gradually. If a suppression is genuinely needed (such as `eslint-disable-next-line`), require a reason and review it alongside the code. The configuration below shows a typical three-layer pipeline:

```yaml
name: PR checks
on:
  pull_request:
  push:
    branches: [main]

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck -- --noEmit
      - run: npm test -- --ci
```

Each step is an independent command and the job stops at the first failure, so developers can locate the problem from the first red check. If the project supports several runtimes (different Node versions or operating systems), run them in parallel with a matrix (`strategy.matrix`), but keep expensive integration tests on the essential combinations so every push stays fast.

:::tip[💡 Tip]
Pin tool versions in your lockfile or in `package.json` `engines` / `devDependencies`, and enable dependency caching in CI. Reproducible environments eliminate "works on my machine" arguments and keep check results stable.
:::

:::warning[⚠️ Common mistakes]
Treating "100% test coverage" or "zero type assertions" as the only quality metric backfires: teams write assertion-free filler tests or sprinkle suppressions to hit the number. Coverage is a tool for finding unverified paths, not a scoreboard; pair it with meaningful test cases and human review.
:::

:::example[📝 Example 1: Planning a staged rollout of three check layers]
**Task**: A TypeScript project has no automated checks. The maintainer wants to add Lint, type checking and tests for PRs. Design a rollout that the team can adopt smoothly without halting development.

**Steps**:

1. Start with formatting and basic Lint with `--fix`, and unify existing code in one initial commit.
2. Add `tsc --noEmit`; if legacy code has many type errors, annotate them incrementally with `// @ts-expect-error` and a reason, then clear them in planned batches.
3. Add tests, requiring tests for new features first rather than demanding a coverage number for old modules.
4. Put all checks in the same CI job and document the matching local commands in `CONTRIBUTING.md`.

**Answer**: Staged adoption keeps each PR's red checks attributable and fixable, so the team does not abandon checks because of an overwhelming initial wave of errors. Once the code is tidy, gradually promote warnings to errors, raise the coverage threshold and enforce the checks with branch protection.
:::

:::example[📝 Example 2: Fixing a type-check failure]
**Task**: CI fails on `npm run typecheck` with `src/user.ts:18: error TS18048: 'user.profile' is possibly 'undefined'`. The line is `return user.profile.displayName;`. Fix it step by step and add protection.

**Steps**:

1. Read the error: the type system says `profile` may be absent, so accessing `displayName` would throw at runtime.
2. Decide the intended semantics: if no profile should yield an empty string, add optional chaining with a default; if that state is unacceptable, throw an explicit error early.
3. Apply the fix: change it to `return user.profile?.displayName ?? '';` so the return type stays `string`.
4. Add tests: add cases for "with profile" and "without profile" and assert the return value.

**Answer**: Type checking now passes, and the new tests prevent a future edit from removing the guard and causing a regression. The key is deciding the correct behaviour for a missing value rather than silencing the error with `as any`, which only pushes the crash to runtime.
:::

:::quiz[🧠 Quiz 4-3]
**1. Why must CI still run automated checks when a local pre-commit hook is already configured?**
- [x] Hooks can be skipped with `--no-verify` or differ across environments; CI is the trusted, mandatory gate
- [ ] Because hooks cannot run Lint
- [ ] Because CI can automatically write tests for you

> Explanation: Local hooks improve speed but can be bypassed and are environment-dependent; CI reruns checks in a clean, controlled environment and is the common source of trust for all PRs.

**2. Which class of problems does type checking mainly catch?**
- [x] Type mismatches, possible null access and unhandled union branches
- [ ] Whether every business rule matches the specification
- [ ] Whether the server has enough bandwidth

> Explanation: Type checking eliminates a whole class of type and null errors before execution; requirement correctness still needs tests and human review.

**3. What is the safest way to introduce a new Lint rule?**
- [x] Enable it in warning mode or for new code first, then tighten gradually
- [ ] Turn every rule into an error at once and force everyone to fix everything
- [ ] Run it only locally and never in CI

> Explanation: Gradual adoption avoids a wall of pre-existing red checks that paralyses development and gives the team time to understand and fix the rules.
:::

## 4-4 Merge strategies and branch protection

Once a review is approved, the last gate is **how the code gets into main**. The merge strategy determines the shape of project history, while branch protection decides **under what conditions a merge is allowed**. Used together, they keep main buildable and releasable at all times; without them, even the most careful review can be undone by a single push that bypasses the checks.

There are three common merge strategies. **Merge commit** preserves the full branch topology, showing how a group of commits entered main together — good for tracking branch context, but the history is more tangled. **Squash merge** collapses the entire PR into one commit, keeping main linear and easy to trace; it is the most common choice for open-source projects, at the cost of losing individual commit granularity inside the PR. **Rebase merge** replays the PR's commits one by one onto the tip of main, keeping a linear history with per-commit detail, but it rewrites commit hashes and expects contributors to be comfortable with rebasing and conflict resolution.

| Strategy | History shape | Strengths | Trade-offs | Best for |
| --- | --- | --- | --- | --- |
| Merge commit | Non-linear, branch preserved | Full branch context and individual commits | Tangled history, noisier bisect | Large projects that value branch provenance |
| Squash merge | Linear, one commit per PR | Clean main, easy to revert a single PR | Loses per-commit granularity inside the PR | Open-source projects with many contributors |
| Rebase merge | Linear, replayed commit by commit | Linear with commit granularity | Rewrites hashes, more conflict work | Disciplined teams comfortable with rebase |

After choosing a strategy, turn the rules into enforced platform settings with **branch protection** rather than relying on verbal agreement. For `main`, include at least: no direct pushes, PRs required, at least one approving review (with `CODEOWNERS` for sensitive directories), all required status checks passing, stale approvals dismissed on new pushes, branches required to be up to date with main, and force pushes and branch deletion disabled. Administrators should be subject to the same rules; when an emergency fix is truly needed, use a logged "break-glass" procedure with a follow-up review rather than leaving protection permanently bypassable.

```bash
# Squash merge keeps the main branch linear
git switch main
git pull --ff-only
git merge --squash feat/rate-limiter
git commit -m "Add rate limiter for public API"
git push

# Enforce branch protection with GitHub CLI
gh api -X PUT repos/OWNER/REPO/branches/main/protection \
  -f required_status_checks.strict=true \
  -f 'required_status_checks.contexts[]=lint' \
  -f 'required_status_checks.contexts[]=typecheck' \
  -f 'required_status_checks.contexts[]=test' \
  -f enforce_admins=true \
  -f required_pull_request_reviews.required_approving_review_count=1 \
  -f required_pull_request_reviews.dismiss_stale_reviews=true \
  -f restrictions=null
```

Delete merged branches promptly to avoid confusion, and keep the rhythm of "small PRs, fast merges": the smaller the change, the lower the chance and cost of conflicts. If PR traffic is high and "approved but out of date" becomes a constant annoyance, consider enabling a **merge queue**: the platform updates and validates PRs in order automatically, keeping main green without manual branch refreshes.

:::tip[💡 Tip]
Document branch protection settings alongside `CODEOWNERS` and the CI check list in `CONTRIBUTING.md` or your governance docs, and audit them every quarter. Settings drift as platform UIs and team membership change, so periodic checks keep the defence effective.
:::

:::warning[⚠️ Common mistakes]
Requiring a review without marking Lint, types and tests as required status checks — or giving admin accounts a permanent bypass — is the classic hole. Another frequent mistake is `git push --force` directly to main or rewriting an already published tag, which invalidates commit hashes for downstream users.
:::

:::example[📝 Example 1: Choosing a strategy and protection rules for a three-person team]
**Task**: A small library maintained by three people wants main to be always releasable, PRs easy to trace back, and no time spent on complex rebase conflicts. Recommend a merge strategy and list the essential branch protection settings.

**Steps**:

1. Strategy: prioritise "linear main, easy traceability, low rebase burden" → squash merge, one commit per PR.
2. Review: three-way peer review with `required_approving_review_count=1`; sensitive config files assigned via `CODEOWNERS`.
3. Checks: make `lint`, `typecheck` and `test` required status checks, and require branches to be up to date with main.
4. Safety: disable direct pushes and force pushes, enable `dismiss_stale_reviews`, and grant admins no permanent exception.

**Answer**: Squash merge plus those protections keeps `main` linear with each commit mapped to a PR and its review record. If a release goes wrong, `git revert` can precisely back out a single PR without rewriting history.
:::

:::example[📝 Example 2: Handling an "out of date" PR]
**Task**: PR #128 has an approval and all checks green, but main gained two new commits before merge, so the platform blocks it with "branch out of date". Write the steps to resolve it and explain why you should not simply switch off the protection.

**Steps**:

1. Check whether the new main commits conflict with this PR: on the PR branch run `git fetch origin && git rebase origin/main` (or `git merge origin/main` if using squash).
2. Resolve any conflicts, run local checks, and push; CI reruns the required checks.
3. Merge once all checks are green again and the approval has not been dismissed by the new push (or after re-approval).
4. If this happens often, evaluate a merge queue to automate updates and validation.

**Answer**: The up-to-date requirement ensures that approved code passes checks on top of the latest main, avoiding integration conflicts or test failures only after merge. The right fix is to update the branch and re-verify, not to turn off `strict` or `dismiss_stale_reviews` to work around it.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which merge strategy collapses the entire PR into a single commit on main?**
- [x] Squash merge
- [ ] Merge commit
- [ ] Fast-forward to the feature branch

> Explanation: Squash merge compresses all commits into one, keeping main linear and making it easy to trace or revert at the PR level.

**2. What is the purpose of "dismiss stale reviews" on a new push?**
- [x] Preventing code that changed after approval from being merged on the strength of an old approval
- [ ] Automatically adding a second reviewer to the PR
- [ ] Removing the need to rerun CI

> Explanation: An approval applies to the code as reviewed; once it changes, the code must be reviewed and checked again for the gate to remain meaningful.

**3. A project has very frequent PRs and constantly needs manual branch updates as main moves quickly. Which mechanism best helps?**
- [x] A merge queue
- [ ] Turning off all branch protection
- [ ] Pushing directly to main

> Explanation: A merge queue updates and validates PRs in order automatically, keeping main green and saving effort; disabling protection simply abandons the quality gate.
:::

:::try[🧪 Try it]
Write an 8-to-10-item review checklist for a project you contribute to or maintain, put it in `PULL_REQUEST_TEMPLATE.md`, and apply it on your next PR: label every comment `blocking`, `suggestion` or `nit`, then observe whether the replies become more focused and the number of round trips drops.
:::

:::challenge[🔥 Challenge]
Build a complete defence for a repository with no protections yet: add a CI pipeline running Lint, type checks and tests, then configure branch protection on `main` (required review, required checks, no direct pushes or force pushes). Next deliberately trigger one red check and one unapproved PR to confirm the platform blocks both, and document the whole workflow plus an emergency fix procedure in `CONTRIBUTING.md`.
:::

:::key[🔑 Key terms]
**Review checklist**: a written list that makes quality standards repeatable and handover-friendly. **Severity labels**: `blocking` / `suggestion` / `nit` to mark how much a comment matters. **Constructive feedback**: commenting on code via Observation → Impact → Suggestion → Room to disagree, criticising code rather than people. **Lint**: static checks for style and suspicious patterns. **Type checking**: verifying types and null safety before execution. **Coverage**: the share of code exercised by tests, used to find unverified paths. **Squash merge**: collapsing a PR into one commit. **Branch protection**: platform-enforced rules requiring review and passing checks. **CODEOWNERS**: designating reviewers for files or directories. **Merge queue**: automatically updating and validating PRs in order to keep main green.
:::

:::exam[🏆 Chapter 4 exam]
**1. What is the most important characteristic of a good review checklist?**
- [x] Repeatable, handover-friendly and explainable, and updated as incidents teach new lessons
- [ ] Written once and never changed, to keep standards fixed
- [ ] Listing only style preferences, not correctness or security

> Explanation: A good checklist is a living document that turns real defects into new checkpoints and periodically removes dead rules.

**2. Which comment belongs at the `blocking` level?**
- [x] Unvalidated user input passed directly into a database query
- [ ] A suggestion to name a constant in ALL_CAPS
- [ ] A note that a function comment could include one more example

> Explanation: Unvalidated input creates an injection risk, a security issue that must be fixed before merge; the others are suggestions or nits.

**3. What is the main problem with "This is obviously written terribly"?**
- [x] It judges the person and gives no concrete issue or impact, inviting defensiveness
- [ ] It is not short enough
- [ ] It leaves a comment without attaching a code sample

> Explanation: Constructive feedback criticises code, not people, and states the observation, impact and an actionable suggestion instead of a label.

**4. What is the order of the four-part constructive feedback structure?**
- [x] Observation → Impact → Suggestion → Room to disagree
- [ ] Criticism → Verdict → Demand → Urge
- [ ] Suggestion → Observation → Impact → Room to disagree

> Explanation: Stating facts and consequences first, then a concrete suggestion while leaving room for context, is the easiest to accept.

**5. When you are unsure whether you misunderstood the author's design intent, which label fits best?**
- [x] `question:`, to clarify the context by asking
- [ ] `blocking:`, demanding a rewrite first
- [ ] Say nothing and approve

> Explanation: Asking avoids unnecessary changes based on a misjudgement and lets both sides align on the design trade-off.

**6. Of the three layers — Lint, type checking and tests — which is most amenable to `--fix` automatic repair?**
- [x] Format / Lint
- [ ] Type checking
- [ ] Integration tests

> Explanation: Style and some Lint rules can be safely auto-fixed; types and tests require the developer to understand the semantics.

**7. A local pre-commit hook has passed; why must CI still rerun the checks?**
- [x] Hooks can be skipped and environments can differ; CI is a clean, mandatory gate
- [ ] Hooks can only run tests, not Lint
- [ ] CI automatically fixes all type errors

> Explanation: CI reproduces results in a controlled environment and is the shared basis of trust for every PR.

**8. Which approach best avoids pushback when introducing a new Lint rule?**
- [x] Enable it as a warning or for new code first, then tighten in stages
- [ ] Turn every rule into an error at once and lock main
- [ ] Document the rule but never enforce it

> Explanation: Gradual adoption keeps the initial wave of red checks manageable and gives the team time to adapt and fix them.

**9. You want a linear main history and easy per-PR reverts. Which merge strategy fits best?**
- [x] Squash merge
- [ ] Merge commit
- [ ] Pushing directly to main

> Explanation: Squash merge maps each PR to one commit, making history clear and `git revert` straightforward.

**10. What do "require branches to be up to date" and "dismiss stale reviews" jointly protect against?**
- [x] An already-approved older version being merged without re-validation, causing integration conflicts or test failures
- [ ] Contributors forgetting to fill in the PR description
- [ ] CI taking too long to run

> Explanation: Together they ensure approvals and checks always apply to the latest code, closing the "approved, then changed" loophole.
:::
