---
title: 'Making Your First Fix'
order: 5
level: 2
minutes: 20
summary: 'Start with a tightly scoped small fix: reproduce the problem, make a minimal change, follow the project code style and conventions, add a regression test, and run the full local verification of tests, linting, and build before opening a pull request.'
---

:::note[📌 Chapter overview]
After claiming an issue and setting up a branch, the step that most often slows beginners down is not not knowing how to code — it is trying to change too much at once. This chapter walks through a first contribution built around one small, well-defined fix: reproduce the problem, make a minimal change, align with the project code style and conventions, add a regression test, and verify tests, linting, and the build locally so every step before opening a pull request feels solid.
:::

## 5-1 Start with a Small Fix

The goal of a first contribution is not to show off; it is to let a maintainer confirm quickly that your change is correct, safe, and easy to merge. A tightly scoped small fix lets you complete the whole chain — fork, branch, edit, test, PR, review, merge — while keeping the risk of errors and rework to a minimum. Rather than sitting on a big change for two weeks and hesitating to submit it, shipping one small PR that gets merged builds confidence and familiarity with the workflow.

What counts as a small fix? Typical examples include correcting a typo or wrong parameter name in an error message, adding a missing null check, fixing an off-by-one boundary condition, updating documentation that no longer matches actual behavior, or fixing a crash clearly described in an issue. They share three traits: **a clear cause, a local impact, and verification with one or two tests**. By contrast, rewriting an entire module, upgrading dependencies along the way, or fixing three unrelated bugs at once are poor choices for a first change.

| Scenario | Good first fix? | Reason |
| --- | --- | --- |
| Correcting a typo in README | Yes | Local impact, easy to verify, teaches the full workflow |
| Adding a guard for `null` / empty string | Yes | Matches a concrete crash report, protected by one regression test |
| Updating docs that disagree with actual parameters | Yes | Low risk and helpful to other newcomers |
| Rewriting a whole module into a new architecture | No | Huge diff, costly review, likely to introduce regressions |
| Fixing three different issues in one PR | No | Mixed scope, hard to trace or revert independently |

Before editing, **reproduce the problem**. Follow the steps in the issue on your own machine and confirm you see what the reporter saw; if you cannot reproduce it, ask for details (operating system, version, input data) in the issue instead of guessing at a fix. Once reproduced, reduce it to the smallest input that triggers the failure and trace the call chain to the offending line. Then apply the **minimal change principle**: touch only code directly related to the bug, without reformatting the whole file, renaming variables, or sneaking in a new abstraction. The shorter the diff, the easier it is to review line by line and the less likely you are to introduce a new problem.

```bash
# Confirm you are on a dedicated branch for the issue
git status
git switch -c fix/empty-input-check

# Inspect the exact change before committing
git diff
git diff --stat

# Stage only the intended files and commit with a clear message
git add src/parser.py
git commit -m "fix(parser): handle empty input without crashing"
```

If you notice another small problem nearby, note it down and open a separate issue or PR after this one is merged. "One issue, one change" makes your first PR much easier to read.

:::tip[💡 Tip]
Before editing, jot down three lines in your notes: "reproduction steps", "expected result", and "actual result". They act as a compass for locating the bug and can be copied straight into the PR description so reviewers immediately understand why you changed what you did.
:::

:::warning[⚠️ Common mistakes]
The most common trap is "opportunistic cleanup": after fixing one line, you also adjust indentation, reorder imports, and rename variables. Those extra edits inflate the diff, force reviewers to separate the real fix from personal preference, and can even break unrelated behavior. Save cleanup for a separate PR with its own clear purpose.
:::

:::example[📝 Example 1: Choosing a good first change]
**Question**: Ana sees four tasks among the beginner-friendly issues: (A) fix an outdated command in the README; (B) rewrite the config module from callbacks to async/await; (C) add a check for an empty array that currently causes a crash; (D) fix misaligned styles on three different pages at once. Which two are best for a first PR, and why?

**Steps**:

1. Check the impact of each task: is it confined to a few lines and verifiable with one or two tests?
2. Rule out options that involve architectural rewrites or span multiple unrelated files.
3. Keep the tasks with a clear cause, local risk, and easy review.

**Answer**: Choose (A) and (C). (A) changes a single line of documentation, carries the least risk, and teaches the PR workflow; (C) has a concrete crash report and can be proven fixed with one regression test. (B) is a large refactor with a big diff and a real chance of breaking existing behavior; (D) bundles three unrelated problems into one PR, making review and tracing difficult, so it should be split into three separate changes.
:::

:::example[📝 Example 2: Planning a minimal fix for an empty-input crash]
**Question**: An issue reports that calling `parser.parse("")` raises `TypeError`, and expects an empty parse result instead. Write the full steps from reproduction to commit, and state where the edit should be confined.

**Steps**:

1. Reproduce with `parser.parse("")` locally and record the stack trace and failing line number.
2. Read the start of the function to find where it dereferences the empty string, and confirm the minimal fix is "check for empty string first and return an empty result".
3. On your issue branch, change only the relevant lines in `src/parser.py`, leaving other functions untouched.
4. Add a test covering the empty-string input and run it to confirm it passes.
5. Review with `git diff` to ensure only the intended change is present, then commit with a clear message.

**Answer**: Confine the edit to the empty-input branch of `parse` (for example, an early `return []`) plus one regression test; write the commit message as `fix(parser): handle empty input without crashing`. Do not reformat or refactor other parsing logic, so reviewers can verify the fix at a glance.
:::

:::quiz[🧠 Quiz 5-1]
**1. What kind of change is best for a first open-source contribution?**
- [x] A small fix with a clear cause, local impact, and verification by one or two tests
- [ ] A large refactor of an entire module plus upgrades to every dependency
- [ ] Fixing three unrelated issues in a single PR

> Explanation: A small fix completes the full workflow with a short diff, low risk, and easy review; large or mixed changes raise review cost and the chance of regressions.

**2. What should you do before editing any code?**
- [x] Follow the issue steps to reproduce the problem locally and confirm the cause
- [ ] Open a PR right away and ask the maintainer to check whether the bug exists
- [ ] Reformat the entire project first to get a clean environment

> Explanation: Reproducing confirms you are solving the reported problem; if you cannot reproduce it, ask for more details in the issue rather than guessing or pushing verification onto the maintainer.

**3. You spot another small bug nearby while fixing one. What is the better approach?**
- [x] Finish the current fix first, then handle the other bug in a separate issue or PR
- [ ] Fix both together to avoid opening another PR
- [ ] Ignore it and do not report it

> Explanation: "One issue, one change" keeps scope simple, reviewable, and revertable; put the extra fix in its own change, and report the issue if useful.
:::

## 5-2 Follow Code Style and Conventions

Even when your logic is completely correct, code whose formatting, naming, and import order clash with its surroundings will draw review requests and may fail CI outright. **Following style is not an aesthetic preference — it reduces review cost**: when formatting is consistent, the diff shows only genuine logic changes, and reviewers do not have to hunt for your one key line among pages of indentation changes.

Every project sources its conventions differently, so check configuration files first and neighbouring code second. Common entry points include `CONTRIBUTING.md`, `.editorconfig`, `.prettierrc`, `.eslintrc`, `pyproject.toml` (ruff or black settings), `.golangci.yml`, `Makefile`, the scripts in `package.json`, and `.pre-commit-config.yaml`. If nothing is spelled out in the docs, the most reliable reference is **existing code most similar to the function you are editing** — match its indentation, quotes, naming, and comment habits and you will rarely go wrong.

| Area | Common tools | What they check |
| --- | --- | --- |
| Formatting | Prettier, ruff format, black, gofmt | Consistent indentation, line breaks, quotes, spacing |
| Linting | ESLint, ruff, golangci-lint | Unused variables, suspicious patterns, potential defects |
| Type checking | TypeScript, mypy, pyright | Type annotations and interface compatibility |
| Whitespace | `git diff --check`, EditorConfig | Trailing spaces, final newline, mixed indentation |
| Naming and structure | Manual review + project conventions | Function/variable names, file placement, module boundaries |

Tools handle "visible formatting", while some conventions require human judgment, such as the tone of error messages, how test files are named, and the naming style of the public API. The comparison below separates what to delegate to tools from what to watch yourself:

| Item | Who enforces it | Example |
| --- | --- | --- |
| Indentation, quotes, line width | Formatter, applied automatically | Adjust in one shot, never line by line |
| Unused imports and variables | Linter reports them | Remove them or confirm they are truly needed |
| Whether names carry meaning | Human, compared with nearby code | `parse_input` beats `do_stuff` |
| Whether the change stays in scope | Human, reviewing `git diff` | Keep only changes related to the issue |

Running the project formatter and linter is the cheapest habit before committing; `git diff --check` also catches whitespace errors that are hard to spot by eye.

```bash
# Check formatting and lint rules before committing
npx prettier --check "src/**/*.js"
npm run lint

# Python projects commonly use ruff
ruff format --check .
ruff check .

# Catch whitespace errors such as trailing spaces
git diff --check
```

:::tip[💡 Tip]
When unsure about naming or layout, copy the style of **the most similar existing code in the project** as a template and fill in your own logic. It is far more reliable than guessing "single or double quotes?" from memory and much more likely to pass review.
:::

:::warning[⚠️ Common mistakes]
Do not silence linters by scattering `eslint-disable` or `# noqa` comments everywhere. Unless you can state a legitimate reason (such as an interface parameter that must be kept), suppression hides real problems, makes reviewers question the quality of the change, and leaves traps for future maintenance.
:::

:::example[📝 Example 1: Why does the diff show the whole file changed?]
**Question**: Ben changed a single condition in `src/utils.js`, yet `git diff` shows over two hundred lines altered. Analyse the likely cause and give the fix steps.

**Steps**:

1. Use `git diff --stat` and `git diff` to inspect the shape of the change and check for indentation, line-ending (CRLF vs LF), or formatting-induced rewrites.
2. Check whether the editor auto-formats and whether `.editorconfig` specifies line endings.
3. Revert the unauthorised formatting changes with `git checkout -- src/utils.js`, then reapply only that one-line edit.
4. Run the project formatter on the target file only, then recheck with `git diff` and `git diff --check`.

**Answer**: The usual cause is the editor auto-formatting the whole file or converting line endings. After fixing, `git diff` should show only the intended line plus any necessary formatting; if the formatter still rewrites a large section, the file was already non-compliant, so confirm with a maintainer rather than reformatting it unasked.
:::

:::example[📝 Example 2: Should you add a suppression comment?]
**Question**: Ana fixed a bug, but the linter reports "unused variable" for a function parameter. On inspection, the parameter is part of a public API and must remain for compatibility. How should she handle it?

**Steps**:

1. Confirm whether the warning is a genuine false positive: is the parameter required by an interface or external callers?
2. If it can be used meaningfully (for example, forwarded to an underlying function), prefer the non-suppression route.
3. Only if the parameter must stay unused, add a suppression comment in the smallest possible scope with a reason.

**Answer**: Add a targeted comment such as `# noqa: ARG001 - kept for public API compatibility` or `// eslint-disable-next-line no-unused-vars -- required by public API`, explaining why the parameter cannot be removed. Never disable the rule for the whole file, and do not fake usage with a dummy `console.log(prop)`; a local, justified suppression is something reviewers can accept.
:::

:::quiz[🧠 Quiz 5-2]
**1. Where should you first look to find a project's formatting and lint commands?**
- [x] `CONTRIBUTING.md`, config files, and `package.json` / `Makefile`
- [ ] Guess a common command and run it
- [ ] Open an empty PR and ask the maintainer to tell you

> Explanation: Projects usually document their checks in the contribution guide or config files; reading those first beats guessing or outsourcing verification to the maintainer.

**2. What does `git diff --check` mainly detect?**
- [x] Whitespace problems such as trailing spaces and missing final newlines
- [ ] Whether type annotations are complete
- [ ] Whether all unit tests pass

> Explanation: It flags trailing whitespace, missing final newlines, and blank lines containing spaces — cheap to run and ideal as a quick pre-commit scan.

**3. What is the main risk of adding `eslint-disable` all over to silence warnings?**
- [x] It can hide genuine defects and make reviewers question the quality of the change
- [ ] It slows down CI execution
- [ ] It automatically rewrites program logic

> Explanation: Suppressions should be rare, local, and justified; overusing them defeats static analysis and leaves problems for later.
:::

## 5-3 Add Tests

Fixing a bug without adding a test leaves the same mistake ready to happen again. The question reviewers ask most often is "how do we know this will not break again?" — a **regression test** is the most direct answer: write a test with the input that triggered the bug, confirm it fails before the fix (red) and passes after (green). This not only protects the fix, it also tells future refactorers that this behaviour must not change casually.

Tests come in different layers, and a first fix usually starts with a **unit test**: feed a specific input to a single function and verify its return value or exception, which is fast to run and easy to pinpoint. If the bug lives where multiple modules interact, add an **integration test** to confirm the components work together. End-to-end tests cover a complete user flow, cost more to maintain, and are rarely required for a first change.

| Test layer | Scope | Example for this fix |
| --- | --- | --- |
| Unit test | A single function or class | `parse("")` returns an empty result instead of raising `TypeError` |
| Integration test | Multiple modules cooperating | Parser and caller handle empty input together without failure |
| End-to-end test | A complete user workflow | Passing an empty file from the CLI still produces a report |

Use the **AAA pattern** so the intent of each test is clear at a glance, and place tests in the project's usual directory with its naming convention (for example `tests/test_parser.py` or `src/parser.test.js`), giving each test a name that states "under what condition, what result is expected".

| Phase | Meaning | Example |
| --- | --- | --- |
| Arrange | Prepare inputs, objects, and preconditions | `payload = ""` |
| Act | Call the behaviour under test | `result = parser.parse(payload)` |
| Assert | Compare the actual result with the expected one | `assert result == []` |

Beyond making the original crashing input pass, add neighbouring edge cases: empty string, `None`, whitespace-only input, extreme lengths. A good test verifies **externally observable results** (return values, raised exceptions, written files) rather than inspecting private internal variables; otherwise a harmless internal refactor makes the test fail spuriously, adding maintenance burden. Prefer self-describing names such as `test_parse_empty_string_returns_empty_result` over `test_parse`, so a failure immediately tells you what broke.

:::tip[💡 Tip]
Use "red first, then green": write the test that triggers the bug and confirm it fails before applying the fix, then watch it pass. This proves the test actually catches the problem instead of passing vacuously.
:::

:::warning[⚠️ Common mistakes]
Do not write tests that always pass, such as calling a function with no assertion at all; nor tie assertions to implementation details or timing (for example "must finish in under 10 ms"). Such tests are flaky on other machines or in CI and make PRs harder to merge.
:::

:::example[📝 Example 1: Write a regression test for an empty-input crash]
**Question**: After fixing `parser.parse("")` raising `TypeError`, write a Python regression test using the AAA pattern and explain how to verify it before and after the fix.

**Steps**:

1. Add a test function in `tests/test_parser.py` whose name states the scenario and expectation.
2. Arrange: prepare the empty-string input.
3. Act: call `parser.parse("")`.
4. Assert: verify an empty list is returned and no exception is raised.
5. Run it against the unfixed code to confirm failure, then apply the fix and rerun to confirm success.

**Answer**: Add `test_parse_empty_string_returns_empty_result`: Arrange with `payload = ""`; Act with `result = parser.parse(payload)`; Assert with `assert result == []`. Running it before the fix raises `TypeError`, proving the test reproduces the problem; after the fix it passes, letting you state confidently in the PR that a regression test was added.
:::

:::example[📝 Example 2: Spot problems in a test]
**Question**: Ben wrote two tests: (A) `assert parser._tokens == []` (checking a private attribute directly); (B) calling `parser.parse("")` with no assertion, only checking that no exception is thrown. Identify the problem in each and suggest improvements.

**Steps**:

1. Check whether (A) depends on internal implementation: renaming `_tokens` breaks the test even if behaviour is correct.
2. Check whether (B) actually verifies a result: without an assertion, any return value passes.
3. Rewrite both to assert on observable public results and add neighbouring boundary inputs.

**Answer**: Change (A) to assert the public result `assert parser.parse("") == []`, decoupling the test from internal structure; add `assert result == []` to (B) and include edge cases such as whitespace-only strings. Both then verify observable behaviour, making them stable and genuinely protective.
:::

:::quiz[🧠 Quiz 5-3]
**1. What is the main purpose of a regression test for a fixed bug?**
- [x] To ensure the defect does not reappear in future changes
- [ ] To increase line count for better coverage numbers
- [ ] To replace code review and manual verification

> Explanation: A regression test pins "buggy input → correct result" into the automated suite, preventing future edits from reintroducing the same defect.

**2. In the AAA pattern, what does "Act" refer to?**
- [x] Calling the function under test or performing the target behaviour
- [ ] Preparing inputs and preconditions
- [ ] Comparing the actual result with the expected result

> Explanation: Arrange prepares, Act executes, Assert verifies; Act is the step that actually triggers the behaviour being tested.

**3. Which assertion is most robust against internal refactoring?**
- [x] Asserting on the public return value or an exception raised to callers
- [ ] Reading and comparing a private internal attribute
- [ ] Requiring execution time to stay below a fixed number of milliseconds

> Explanation: Public behaviour is the external contract; private state and timing thresholds are implementation or environment dependent and fail spuriously.
:::

## 5-4 Verify Everything Locally

"Works on my branch" does not guarantee it will pass in CI. Local dependency versions, operating systems, and environment variables differ from the automated environment, so before opening a PR you should run the full check described in the project docs and resolve everything detectable locally instead of making the maintainer debug it for you.

A complete local verification usually covers several areas: syncing with upstream to confirm your branch is not behind, installing clean dependencies, running tests, running formatting and lint checks, type checking, and building. Details vary by language and project, so follow `CONTRIBUTING.md`, the CI configuration (such as `.github/workflows/`), and `package.json` / `Makefile`; if CI runs a check, try to reproduce the same command locally.

| Area | Purpose | Common commands (project-dependent) |
| --- | --- | --- |
| Sync upstream | Confirm the branch sits on the latest code | `git fetch upstream`, `git rebase upstream/main` |
| Install dependencies | Rule out stale packages masking problems | `npm ci`, `pip install -e .` |
| Tests | Confirm existing and new tests are green | `npm test`, `pytest` |
| Static checks | Catch formatting, lint, and type issues | `npm run lint`, `ruff check` |
| Build | Confirm a deliverable artifact is produced | `npm run build`, `make` |

Beyond running commands, inspect **which files changed**: `git status` catches accidentally staged temporary files, caches, build outputs, or a `.env` containing secrets, while `git diff --stat upstream/main...HEAD` lets you review the whole change set from the PR's perspective and confirm nothing lies outside the issue's scope.

```bash
# Bring the local branch up to date with upstream
git fetch upstream
git rebase upstream/main

# Run the full local verification suite
npm ci
npm test
npm run lint
npm run build

# Review the final change set before pushing
git status
git diff --stat upstream/main...HEAD
```

Finishing this routine offers two more benefits: a final `git diff` often reveals leftover edits you had not noticed, and if CI still turns red, you have already ruled out most local factors and can focus directly on the environment difference by comparing logs.

:::tip[💡 Tip]
Keep a personal checklist of the project's verification commands and tick through it before every PR. If CI fails, copy the exact file and line from the failing step and compare it with your local output — the cause is usually a version, OS, or configuration difference.
:::

:::warning[⚠️ Common mistakes]
Do not adopt a "submit first, let CI test it" attitude — that shifts debugging cost onto the maintainer and leaves a messy impression on your first PR. Also make sure you never commit `.env` files, credentials, build artifacts, or editor swap files: once pushed, a secret may remain in commit history even if you delete it later.
:::

:::example[📝 Example 1: Local tests pass but CI fails]
**Question**: Ana's local `npm test` is all green, but CI fails at the `npm run lint` step after she pushes. Give a systematic troubleshooting procedure.

**Steps**:

1. Open the CI log and note the failing file, line number, and rule name.
2. Confirm you ran the exact same command locally (for example CI uses `npm ci` rather than `npm install`, so dependency versions may differ).
3. Compare the Node version, OS, and environment variables; if needed, run with `npx` pinned to the same tool version as CI.
4. Fix the issue, rerun the full local verification, then push the update.

**Answer**: Start from the CI log to locate the exact rule. The most common causes are mismatched dependency or tool versions between local and CI, or simply forgetting to run lint locally. If you still cannot reproduce it, paste the relevant log snippet in the PR along with what you tried and ask the maintainer to compare environments rather than ignoring the red check.
:::

:::example[📝 Example 2: Assemble a final pre-PR checklist]
**Question**: Ben has finished a small fix and a regression test and is about to push and open a PR. Put together a pre-submission checklist covering code, tests, and file scope.

**Steps**:

1. Sync with upstream to confirm the branch is current and conflict-free.
2. Run the full suite: tests, formatting/lint, type checking, and build.
3. Check the file list and change scope with `git status` and `git diff --stat upstream/main...HEAD`.
4. Confirm commit messages are clear and no temporary or secret files are included.

**Answer**: The checklist is "sync upstream → `npm ci` → `npm test` → `npm run lint` → `npm run build` → `git status` → review `git diff --stat` → check commit messages". Once every item is green and the scope is clean, push — this greatly reduces back-and-forth on the PR.
:::

:::quiz[🧠 Quiz 5-4]
**1. Why run full local verification before opening a PR?**
- [x] To catch formatting, test, and build problems early instead of making the maintainer and CI debug them
- [ ] To make the commit history look longer
- [ ] Because passing locally guarantees CI can be replaced entirely

> Explanation: Local verification catches most reproducible errors; environments still differ, so it reduces risk but cannot replace CI, and it is not a ceremony for appearances.

**2. If local tests pass but CI is red, what is the right first step?**
- [x] Read the CI log and compare the failing step, versions, and environment differences
- [ ] Ignore the red check and ask the maintainer to merge
- [ ] Turn off the CI check and push again

> Explanation: Get the exact error from the log first, then compare dependency, tool, and OS differences between local and CI; disabling or ignoring checks only dumps the problem on someone else.

**3. What does `git status` mainly help you confirm before submitting?**
- [x] Whether unexpected temporary files, build outputs, or secrets are included in the change
- [ ] Whether an old remote branch has been deleted
- [ ] Whether the code meets a performance target

> Explanation: `git status` shows the working tree and staging area, preventing accidental commits of `.env`, caches, or editor swap files — a last line of defence for you and the project.
:::

:::try[🧪 Try it]
Take a project you are working on, or create a small practice repository, and deliberately introduce a tiny bug (for example, make a function crash on empty input). Then walk through 5-1 to 5-4 end to end: reproduce the problem, make a minimal fix, align with the code style, add a regression test, and run the full local verification. Record the commands you used at each step and notice how "red then green" and `git diff` give you confidence.
:::

:::challenge[🔥 Challenge]
Prepare two PR drafts for the same fix: the first changes only the code, with no tests or verification notes; the second adds a regression test, a clear commit message, and the local verification results. Then, from a reviewer's perspective, list "how many questions are needed to confirm this change is correct" for each version, compare the communication cost, and distil your findings into three reusable pre-submission rules.
:::

:::key[🔑 Key terms]
**Minimal change principle**: touch only code directly related to the target problem so the diff stays short and reviewable. **Regression test**: an automated test added for a fixed defect to prevent it recurring. **Formatter**: a tool that standardises layout automatically, such as Prettier, ruff format, or gofmt. **Lint**: static analysis that flags suspicious patterns and style issues. **AAA**: the Arrange, Act, Assert structure for tests. **Local verification**: running tests, static checks, and the build locally before opening a PR.
:::

:::exam[🏆 Final exam: Chapter 5]
**1. What type of task suits a first open-source contribution best?**
- [x] A small fix with a clear cause, local scope, and verification by one or two tests
- [ ] A large refactor of the core module
- [ ] Upgrading all dependencies and adding a feature in one go

> Explanation: A small fix has low risk and a short diff, making it easy to complete the workflow and pass review; big changes invite regressions and consume review resources.

**2. Why reproduce the problem before editing code?**
- [x] To confirm you have identified the right cause instead of guessing
- [ ] To increase the number of commits
- [ ] To make CI turn green ahead of time

> Explanation: Reproducing confirms you are addressing the reported issue; if you cannot reproduce it, ask for more details in the issue rather than changing code blindly.

**3. Why avoid reformatting an entire file while fixing a bug?**
- [x] Unrelated edits inflate the diff and raise review cost and regression risk
- [ ] Formatting tools break syntax
- [ ] Git cannot commit formatted files

> Explanation: Layout changes unrelated to the issue drown out the real fix and make line-by-line review hard; handle them in a separate PR.

**4. What is the best starting point for finding a project's formatting and lint commands?**
- [x] `CONTRIBUTING.md`, config files, and `package.json` / `Makefile`
- [ ] Trying common commands at random until one works
- [ ] Opening an empty PR to ask the maintainer

> Explanation: Projects usually document their checks in the contribution guide or config files; reading those first is the most efficient route.

**5. What is `git diff --check` used for?**
- [x] Detecting trailing whitespace and missing final newlines
- [ ] Running all unit tests
- [ ] Automatically fixing naming style

> Explanation: It quickly flags whitespace-related errors and pairs well with a formatter before committing.

**6. What does a regression test primarily protect?**
- [x] Ensuring a fixed defect does not return in future changes
- [ ] Guaranteeing there are never any type errors
- [ ] Guaranteeing all performance targets are met

> Explanation: A regression test pins "buggy input → correct result" into the automated suite, directly protecting the fix.

**7. In AAA, which step corresponds to "Arrange"?**
- [x] Preparing inputs and preconditions
- [ ] Calling the function under test
- [ ] Comparing expected and actual results

> Explanation: Arrange prepares, Act executes, Assert verifies; setting up the context first makes the test's intent clear.

**8. Which test assertion is least likely to break spuriously after an internal refactor?**
- [x] Asserting on the public return value or an exception exposed to callers
- [ ] Reading a private attribute directly
- [ ] Requiring execution to finish under a fixed millisecond threshold

> Explanation: Public behaviour is the external contract; private state and timing limits are fragile dependencies that fail on legitimate refactors.

**9. Why should you not treat "let CI test it" as a submission strategy?**
- [x] It shifts debugging cost that you could have caught locally onto the maintainer
- [ ] CI cannot run any checks
- [ ] Local tests can never pass

> Explanation: Verifying locally first respects the maintainer's time and makes your first PR more professional with fewer rounds of revision.

**10. What is the most reasonable response when local is green but CI is red?**
- [x] Read the CI log to locate the failing step, compare versions and environments, and fix accordingly
- [ ] Disable that CI check and push again
- [ ] Ask the maintainer to merge despite the red check

> Explanation: Base your diagnosis on the log and compare dependency, tool, and OS differences — that is what actually resolves the problem.
:::
