---
title: 'Tests & Continuous Integration'
order: 6
level: 2
minutes: 20
summary: 'Learn to read a project’s test layout, distinguish unit from integration tests, interpret red CI checks and error logs, and reproduce and fix problems locally before opening a Pull Request.'
---

:::note[📌 Chapter Overview]
In an open-source project, tests are more than "checking that the code runs" — they are a shared language between contributors and maintainers. This chapter shows you how to locate the test entry points from the directory layout, what unit and integration tests each guard, how to read CI (continuous integration) red lights and logs, and finally how to reproduce and fix failures locally before submitting a Pull Request with confidence.
:::

## 6-1 Typical Project Test Layout

The most baffling thing in an unfamiliar project is often not the code but "how do I run the tests?" Open-source projects usually document test commands in `CONTRIBUTING.md`, the README or `package.json` scripts, but conventions vary by language and framework: JavaScript projects favour `tests/`, `__tests__/` or co-located `*.test.js`; Python uses `tests/` and `test_*.py`; Go puts `_test.go` next to the package. Rather than guessing, look at the structure first.

Beyond the unit tests themselves, a full verification flow often includes **static checks** and a **build**: lint checks code style, format checks layout, type check validates types, and build confirms packaging succeeds. Some projects group these under `npm test`, others split them into `npm run lint`, `npm run typecheck`, `npm run build` and so on. To match real collaboration, run all of them — CI very likely checks every one.

| Common location / file | Typical in | Role | How to find the entry point |
| --- | --- | --- | --- |
| `tests/` or `test/` | Python, JavaScript, Rust, etc. | Central store for test files | Look for `conftest.py`, `setup` or an index file |
| `__tests__/` or `*.test.js` | JavaScript / TypeScript | Tests paired with components or modules | Check `scripts.test` in `package.json` |
| `*_test.go` | Go | Tests alongside packages | Simply run `go test ./...` |
| `spec/` | Ruby, some front-end projects | Behaviour-spec-oriented tests | Check `Rakefile` or `package.json` |
| `CONTRIBUTING.md` | Almost all open-source projects | Explains development and verification steps | Search for "test", "lint", "check" |
| `Makefile` / `tox.ini` | C/C++, multi-version Python | Wraps verification commands | Look at `make test` or `tox` targets |

Before editing, run a few commands to map the repository: read the config, install dependencies and run the documented test command. This does two things: confirms your local environment works, and reveals whether the existing tests already pass, so you do not mistake a pre-existing failure for your own mistake.

```bash
# Inspect the repository layout and run the documented checks
ls -la
ls tests/
npm ci
npm test
npm run lint
```

A useful rule of thumb: **make the unmodified version pass tests before you start editing**. If clean `main` is already red, check Issues or community channels for a known problem instead of "fixing it along the way" in your PR, which would blow up your change scope.

:::tip[💡 Tip]
Rather than hunting files and guessing commands, read the CI configuration first (e.g. YAML under `.github/workflows/`): the commands it lists are exactly what the project runs on the server, matching PR checks one to one.
:::

:::warning[⚠️ Common mistakes]
Some people see a red test, then edit the test file, delete the failing assertion or add `skip` to "turn it green". That is like disabling the alarm system and declaring the house safe; maintainers see straight through it and the PR is almost certainly rejected. **Tests protect the project; they are not there to accommodate your change.**
:::

:::example[📝 Example 1: Finding the right test command in an unfamiliar project]
**Question**: You just forked a TypeScript project with `jest.config.js`, `package.json` and `CONTRIBUTING.md` in the root. Write a methodical exploration sequence and say which commands to run in the end.

**Steps**:

1. Read `CONTRIBUTING.md` first and note the officially recommended command under "Running tests".
2. Check `scripts` in `package.json` to see what `test`, `lint` and `build` map to.
3. Compare `jest.config.js` to learn where test files live and whether there is a coverage threshold.
4. Run `npm ci` to install from `package-lock.json` and avoid version drift.
5. Run the documented checks in order and record the clean branch's results.

**Answer**: If `CONTRIBUTING.md` says "run `npm test` and `npm run lint`", and `scripts.test` points to `jest --coverage`, then tests and coverage are checked together; verify with `npm ci`, `npm test`, `npm run lint`, plus `npm run build` if needed. Confirm everything passes unmodified before fixing the issue.
:::

:::example[📝 Example 2: Telling test files from config files]
**Question**: A Python project's root has `pyproject.toml`, `pytest.ini`, `tests/test_parser.py` and `tests/conftest.py`. Describe each file's role and which should not be counted as a test case.

**Steps**:

1. `pyproject.toml`: project metadata and dependency declarations, possibly tool settings too.
2. `pytest.ini`: pytest configuration such as test paths, markers and default flags.
3. `tests/test_parser.py`: the real test module containing test functions and assertions.
4. `tests/conftest.py`: shared fixtures providing data or fake objects for tests.

**Answer**: Only `tests/test_parser.py` is the actual source of test cases. Although inside `tests/`, `conftest.py` provides shared resources rather than standalone tests, and `pytest.ini` / `pyproject.toml` are configuration. Counting files alone would overstate test coverage; look at test functions and assertions instead.
:::

:::quiz[🧠 Quiz 6-1]
**1. What is the most reliable source for which verification commands a project actually runs in CI?**
- [x] CI config files (e.g. YAML under `.github/workflows/`) and `CONTRIBUTING.md`
- [ ] Guessing `npm test`
- [ ] Only looking at the README cover image

> Explanation: The CI config lists exactly what the server runs, while CONTRIBUTING is the maintainer's official guide; cross-checking the two is most reliable.

**2. Why run tests on a clean branch before editing code?**
- [x] To confirm the local environment works and distinguish pre-existing failures from your own errors
- [ ] To auto-update test files to a new version
- [ ] To skip all later checks

> Explanation: A baseline lets you tell whether a red light comes from the environment, upstream or your change, avoiding misplaced blame or fixes.

**3. Which approach helps a PR pass review?**
- [x] Verify fully with official commands; if a test fails, fix the implementation or add an appropriate test
- [ ] Add `skip` to the failing test to turn it green
- [ ] Delete the CI job that runs tests

> Explanation: Tests are a quality gate; bypassing them only hides problems. Fix the root cause or add a legitimate test.
:::

## 6-2 Unit Tests and Integration Tests

Tests are not one undifferentiated blob. Open-source projects commonly borrow the **test pyramid** to allocate effort: a wide base of fast, numerous **unit tests**, a middle layer of **integration tests** checking collaboration between modules, and a small top of **end-to-end (E2E) tests** walking complete user flows. Lower levels are cheaper and pinpoint problems faster; higher levels are closer to real usage but slower and more environment-sensitive.

**Unit tests** target one small unit — usually a function, class or module — replacing external dependencies (database, network, filesystem, time) with mocks or stubs. They ask "given this input, should that output appear", covering boundary values, empty input and error paths precisely. **Integration tests** connect several real components to verify interfaces line up: the signup function really writes to the database, the API route really reads configuration, serialised output really parses downstream. They catch "wiring errors" that unit tests can never see.

A handy structure when writing tests is **AAA**: Arrange (prepare inputs and dependencies), Act (call the subject under test), Assert (compare against expected results). Writing these three parts clearly makes a test double as documentation — maintainers see at a glance what behaviour a function promises. Another common metric is **coverage**, the share of lines or branches executed by tests; high coverage does not equal high quality, and whether scenarios cover key risks matters more than the number.

| Type | Scope | Speed & stability | Errors caught | Typical dependencies |
| --- | --- | --- | --- | --- |
| Unit test | Single function or module | Fast, stable | Logic errors, boundary values, error paths | Isolated with mocks / stubs |
| Integration test | Multiple modules or components | Medium | Interface mismatches, data formats, connection config | Real DB, temp files, local services |
| End-to-end test | Complete user flow | Slow, more fragile | Broken flows, UI/backend mismatch | Browser, full environment, test data |
| Regression test | Scenarios that previously failed | Depends on level | Old bugs reappearing | Mostly existing cases |

For a first-time contributor, the most practical entry point is "**first add a test that reproduces the bug**". When you fix an issue, including a test that failed before and passes after permanently locks that bug out of the project; maintainers usually welcome such PRs warmly because they make future refactoring safer.

:::tip[💡 Tip]
When designing tests for a function, think of at least four inputs: normal case, empty or null input, boundary values (0, maximum, exactly at the threshold), and invalid input. These four categories cover most real defects.
:::

:::warning[⚠️ Common mistakes]
Do not let a "unit test" quietly hit the external network, a real database or the current system clock. Such tests may pass locally but fail in CI because of timeouts, leftover data or time zones, creating hard-to-reproduce **flaky tests** that slow down the whole team's review cadence.
:::

:::example[📝 Example 1: Designing unit tests for a string helper]
**Question**: A project has `normalizeTag(tag)` expected to "trim whitespace and lowercase; return `null` if the result is empty". Design at least four unit test cases using AAA.

**Steps**:

1. Arrange: prepare input and expected output without any external service.
2. Act: call `normalizeTag(input)`.
3. Assert: compare the return value with the expectation.
4. Enumerate normal, blank, boundary and invalid (non-string) cases.

**Answer**: Four cases: ① `"  Vue  "` → `"vue"` (normal); ② `"   "` → `null` (blank); ③ `""` → `null` (boundary); ④ `null` or a number → throws `TypeError` (error path). Each verifies one function with no database, matching the "fast and isolated" unit-test principle while pinning down the easily missed "empty returns null" rule.
:::

:::example[📝 Example 2: Choosing the right test layer]
**Question**: You fixed a bug where "after saving a form, the list page did not update immediately". Classify these three tests and decide which to prioritise: ① verify `formatDate()` output for a February leap year; ② verify the write API stores data that the read API returns identically; ③ use a browser to fill the form, press save and see the new item.

**Steps**:

1. Look at each test's scope: one function, several components, or the full flow.
2. Map to the test pyramid and evaluate speed and stability.
3. Pick the most cost-effective combination for this change.

**Answer**: ① is a unit test, fast and stable for date logic; ② is an integration test checking API/database wiring; ③ is an end-to-end test closest to the "form → list" experience but slowest and most fragile. For this bug, ③ or ② best locks in "newly saved data is visible"; ① is unrelated and need not be forced in.
:::

:::quiz[🧠 Quiz 6-2]
**1. Which statement about unit tests is most accurate?**
- [x] Focus on a single function or module, isolating external dependencies with fakes
- [ ] Must start a real database and the full front-end UI
- [ ] High coverage removes the need for integration tests

> Explanation: Unit tests are valued for speed, isolation and precise diagnosis; they complement rather than replace integration tests that verify wiring.

**2. What does "Act" mean in the AAA structure?**
- [x] Actually calling the function or behaviour under test
- [ ] Preparing inputs and fake objects
- [ ] Comparing expected and actual results

> Explanation: Arrange prepares, Act executes, Assert verifies; separating them makes the test's intent immediately clear.

**3. Which situation most likely produces a flaky test?**
- [x] A unit test directly depending on the real network and current system time
- [ ] Testing a function with a fixed fake clock and fake responses
- [ ] Adding an explicit boundary test for empty input

> Explanation: External networks, clocks and shared state make results vary by environment, causing local passes and CI failures; isolation with fakes keeps tests stable.
:::

## 6-3 Reading CI Checks and Errors

**CI** (Continuous Integration) means that on every push or Pull Request, a server automatically fetches the code in a clean environment, installs dependencies and runs a full set of checks. Common platforms include GitHub Actions, GitLab CI and CircleCI, with workflows usually defined by YAML in the repository. When configured as **required checks**, any failure blocks merging — not to make life hard for contributors, but to let machines catch obvious breakage so human review can focus on design and logic.

On a PR's Checks (or Pipelines) tab you will see individual checks: **green** for passed, **red** for failed, **yellow / spinning** for queued or running. Lint, format, type checking, build, unit tests, integration tests, coverage, licence and vulnerability scans may each appear separately. Why would CI be red when you ran the tests yourself? Most often it is an environment difference: CI uses a specific language version, OS and clean dependency set, while your machine may have a newer version, leftover cache or a missing environment variable; sometimes only one combination in a **matrix** (same workflow across multiple versions or platforms) fails.

An efficient way to read logs: **find the first failed step, then scan upwards from the last lines of that section for `ERROR`, `FAIL` or a stack trace**. Error messages usually name the test file, line number, expected value and actual value. Do not be misled by a long tail of "subsequent steps were skipped" — that is only a chain reaction. If failure happens during "install dependencies" or "download tools", suspect network or lock-file issues; only when a specific test fails do code or config need fixing.

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

Understanding this config lets you map every red light on a PR back to a concrete command: a formatting issue in `npm run lint`, a failed assertion in `npm test`, or a type error in `npm run build`. You can download logs as artifacts or use "Re-run failed jobs" for a single failing check, but **confirm first whether the failure is a transient infrastructure glitch** rather than treating retries as a fix.

| Failing stage | Typical message | Common cause | First thing to do |
| --- | --- | --- | --- |
| Dependency install | `ERESOLVE`, `404 Not Found` | Lock file out of sync with packages, transient registry outage | Check `package-lock.json` is committed; retry if transient |
| Lint / Format | `error: Unexpected token`, `prettier` warnings | Indentation, quotes or semicolons against project style | Run the official formatter, touching only your own files |
| Type / Build | `TS2345`, `Module not found` | Wrong import path or type mismatch | Match local `npm run build`, fix imports or types |
| Unit test | `Expected X, received Y` | Logic or expectation mismatch | Read the failing test name and line; reproduce locally |
| Integration / E2E | `Timeout`, `Connection refused` | Service not started, leftover test data | Check startup commands and env vars; see if flaky |
| Only some matrix entries fail | Error only on a specific Node / OS | Version compatibility or platform difference | Read that version's stack trace; don't assume "others passed" |

:::tip[💡 Tip]
After opening the log of a failed step, use your browser's find function to jump to the first `Error` or `FAIL`. GitHub Actions highlights error lines in red, saving you from scrolling through hundreds of lines.
:::

:::warning[⚠️ Common mistakes]
Hitting "Re-run all checks" repeatedly on a red light and hoping for luck, or commenting "CI is weird, trying again", wastes compute and cannot fix a reproducible error. Read the failure cause first; only retry when you have confirmed a temporary network or platform outage.
:::

:::example[📝 Example 1: Locating a red light at the lint stage]
**Question**: Your PR shows `lint` red and `test` "Skipped". The log's last line is `2 problems (2 errors, 0 warnings)` listing `quotes` violations at `src/tag.js:12` and `src/tag.js:18`. How do you interpret and handle it?

**Steps**:

1. Confirm the first failed step is `lint`; `test` being skipped is a chain reaction, not broken tests.
2. Read the `quotes` rule: quote style differs from project config (e.g. double quotes where single quotes are required).
3. Fix only those two lines in `src/tag.js`, or run the project's format / `lint --fix` command.
4. Push again and confirm both `lint` and subsequent `test` turn green.

**Answer**: A pure style issue unrelated to functional logic; `test` was skipped because the workflow runs lint before tests and stops on failure. Fix the quotes on lines 12 and 18 (or run `npm run lint -- --fix`) and push — no test or CI config changes needed.
:::

:::example[📝 Example 2: Interpreting a matrix that fails only on one version]
**Question**: CI has a matrix of Node 18, 20 and 22. Your PR passes on 20 and 22, but Node 18 fails at `build` with `SyntaxError: Unexpected token '?'`. Determine the cause and response.

**Steps**:

1. Notice failure occurs only on the older Node 18 and is a syntax-level `?` error.
2. Connect it to optional chaining or other newer syntax unsupported by that version.
3. Check `engines` in `package.json` and the CI config for the project's minimum supported version.
4. Rewrite compatibly, or discuss dropping Node 18 with maintainers if support has officially ended.

**Answer**: Not a "everyone else passed so ignore it" glitch but a real compatibility issue: your code uses syntax Node 18 does not support. Rewrite that spot in a compatible form (or follow project policy) so all three matrix combinations pass; never delete Node 18 from CI just to make checks green.
:::

:::quiz[🧠 Quiz 6-3]
**1. PR shows `test` as "Skipped" while `lint` is red. What is the most reasonable reading?**
- [x] `lint` failed first and halted the workflow; fix lint before looking at test results
- [ ] All tests passed, they just were not displayed
- [ ] The CI system is broken and must be reported

> Explanation: Workflows run steps in order; a failed prerequisite skips later steps. Locate the first red light first.

**2. What is the most efficient starting point when reading CI logs?**
- [x] The first failed step, looking for `ERROR` / `FAIL` and line numbers in that section
- [ ] The "workflow finished" message at the very bottom
- [ ] A random stack-trace line and guess

> Explanation: The tail is usually chained "steps skipped" messages; the root cause is at the first failure.

**3. PR passes on Node 20 and 22 in a matrix but fails on Node 18. What does it mean?**
- [x] There may be a version compatibility problem; inspect that version's error and fix it
- [ ] CI definitely crashed; just re-run
- [ ] It can be ignored because most versions passed

> Explanation: A matrix exists precisely to expose environment-specific differences; a single-version failure usually points to a real compatibility issue.
:::

## 6-4 Fix the Red Light Before Submitting

Once you know where the red light is, fix it and send a clean PR into review. The standard flow is "**sync → reproduce → fix → verify → update**": sync upstream first so your branch is not based on stale code; reproduce the failure locally with the same commands CI uses; make the smallest fix targeting the root cause; run the complete check suite; and only then push to update the PR branch. This order gives you full confidence in "why it was red and why it is now green", and lets you explain it clearly to reviewers.

A common situation during upstream sync is that someone else's PR merged after yours, causing conflicts or test failures on your branch. Run `git fetch upstream` and then `git rebase upstream/main` (or merge, following project convention), and **rerun all verification**, because upstream may have changed dependencies, tests or interfaces. If a rebase rewrites commits you already pushed, update the remote branch with `git push --force-with-lease`, which checks that the remote still holds the commits you expect and is safer than `--force` because it will not overwrite someone else's newly pushed work.

| Red-light scenario | Reproducible locally? | Recommended action | When to involve maintainers |
| --- | --- | --- | --- |
| Your change breaks a test | Yes | Read the stack trace, fix implementation and add a test | If you still cannot understand the spec after fixing |
| Format, lint or type error | Yes | Run official checks and formatter | If the configured rules contradict each other |
| Upstream change causes conflict or failure | Yes, after rebase | Sync, resolve conflicts, rerun all checks | If unsure whether to rebase or merge |
| Fails only in CI environment | Need to match version and vars | Align Node/Python version and env vars | If you cannot obtain the same environment details |
| Clean `main` is already red | Yes | First check whether it is a known issue | Report politely with logs once confirmed pre-existing |

One case needs special care: sometimes the red light has nothing to do with your change — upstream merged something affecting another module, or the package registry had a brief outage. First check whether the same commit fails consistently in CI, organise the error log and reproduction steps, and politely explain in the PR or issue "this failure is unrelated to this change, caused by …", asking maintainers to confirm. **Do not edit CI config or skip checks to hide it.** Once resolved, reply "CI is all green, ready for review" to cut down on back-and-forth.

```bash
# Sync with upstream, verify locally, then update the PR branch
git fetch upstream
git rebase upstream/main
npm ci
npm test
npm run lint
git add .
git commit -m "Fix failing test for empty input"
git push --force-with-lease origin fix/empty-input
```

Finally, keep the change scope to "just enough to solve this issue". If you also fix three unrelated files and bump a dependency to make a red light go away, review slows down and risk becomes harder to judge. Tests and CI are tools that build your confidence, not hurdles to fear — treat them as a routine health check before every submission and you will produce contributions maintainers can trust, faster and faster.

:::tip[💡 Tip]
Verify locally with the exact same commands and versions as CI (e.g. `npm ci` rather than `npm install`, matching `node-version`), and you will catch more than 90% of "passes locally, red in CI" problems.
:::

:::warning[⚠️ Common mistakes]
Commenting out a CI step, changing `npm test` to `echo ok`, or adding an environment variable to skip tests just to make checks green amounts to submitting unverified code. Maintainers will reject it and may question the reliability of the whole contribution.
:::

:::example[📝 Example 1: Local passes but CI fails]
**Question**: Your change passes `npm test` locally, but CI reports `Cannot find module 'sqlite3'` during integration tests. List methodical diagnostic steps and likely fixes.

**Steps**:

1. Compare the install stage in CI logs: did `npm ci` succeed, and were there warnings about skipping native module builds?
2. Compare Node version, OS and `package-lock.json` between local and CI.
3. Check whether you relied on a globally installed or leftover `node_modules` locally, masking a missing dependency declaration.
4. Re-run `npm ci` in a clean directory and reproduce; if reproducible, add the missing dependency or fix the config.

**Answer**: `Cannot find module` usually means a dependency is not properly declared or a native module was not installed. Reproduce with fresh `node_modules`, then confirm `sqlite3` is listed in `package.json` and the lock file is committed; if CI lacks build tools, report it so maintainers adjust the workflow rather than pretending "it works on my machine".
:::

:::example[📝 Example 2: Your PR turns red after an upstream merge]
**Question**: Your PR was all green when submitted, but two days later a new red light appears: a test file you never touched fails after `main` updated. How do you confirm the cause and turn the PR green again?

**Steps**:

1. Check whether the failing test file is one you touched; if not, suspect upstream changes.
2. `git fetch upstream` and compare recent `main` commits, CI config and test changes.
3. `git rebase upstream/main` on your branch and resolve any conflicts.
4. Rerun full verification; if the red light vanishes, upstream had fixed the issue or changed the interface — just push the update.
5. If it persists and is confirmed unrelated, organise the logs and report to maintainers.

**Answer**: Syncing upstream and rerunning on your branch resolves most "green at submission, red later" cases. Use `git push --force-with-lease` to protect the remote; if reproduction confirms a pre-existing upstream failure, explain politely with logs instead of modifying CI or unrelated code.
:::

:::quiz[🧠 Quiz 6-4]
**1. After rewriting already-pushed commits to fix a red light, which command is safer for updating the PR branch?**
- [x] `git push --force-with-lease origin <branch>`
- [ ] `git push --force origin <branch>`, since it's my branch anyway
- [ ] Close the old PR and open a brand-new one

> Explanation: `--force-with-lease` verifies the remote still matches your expectation, avoiding overwriting others' commits; keeping one PR also preserves the discussion thread.

**2. A PR turns from green to red days later, failing on a test file you never touched. What is the first step?**
- [x] Sync upstream, compare recent commits, and rerun checks after rebasing
- [ ] Comment out the failing test immediately
- [ ] Do nothing and wait for maintainers

> Explanation: Upstream changes are a common cause; syncing and rerunning tells you whether your branch was simply stale, before you escalate with logs.

**3. When you confirm a red light is completely unrelated to your change, what is most appropriate?**
- [x] Organise the error log and reproduction details, explain politely to maintainers and ask them to confirm
- [ ] Edit CI config to skip the check so the PR merges
- [ ] Comment "CI is broken" and ignore it

> Explanation: Clear evidence helps maintainers locate the issue quickly without hiding problems or weakening the quality gate.
:::

:::try[🧪 Try It]
Pick an open-source project you follow and run its full test and lint suite locally per `CONTRIBUTING.md`, recording the clean green result. Then deliberately break the last line of a function and run again, observing how the error message identifies the file, line number and expected/actual values. Finally restore the change and confirm green again. Seeing one red light and fix firsthand makes reading CI logs much less daunting.
:::

:::challenge[🔥 Challenge]
For a small issue you are working on, deliberately write "a test that reproduces the bug" before fixing the implementation, then run tests, lint and build locally. Summarise the process in three lines: what the red message was, what the root cause was, and which line turned it green. If you hit a red light in CI, also record the first failed step and how you aligned your local environment, as a reference for future troubleshooting.
:::

:::key[🔑 Key Terms]
**Test pyramid**: allocating effort with many fast unit tests at the base, a moderate integration layer and a few end-to-end tests on top. **Unit test**: tests a single function or module with external dependencies isolated. **Integration test**: verifies that multiple modules or components cooperate correctly. **End-to-end (E2E) test**: walks a complete user flow. **AAA**: Arrange (prepare), Act (execute), Assert (verify) test structure. **Coverage**: proportion of code executed by tests, a reference rather than a quality guarantee. **Flaky test**: a test whose result fluctuates with environment or timing. **CI / Continuous Integration**: automatic verification on every push or PR. **Check / red light**: an individual CI check and its failed state. **Matrix**: running the same workflow in parallel across versions or platforms. **Required checks**: checks that must pass before merging. **Artifacts**: logs or files produced by CI for download and analysis.
:::

:::exam[🏆 Exam: Chapter 6]
**1. In an unfamiliar open-source project, which file most directly shows what commands CI actually runs?**
- [x] YAML config under `.github/workflows/`
- [ ] `.gitignore`
- [ ] LICENSE

> Explanation: The CI config lists every step and command in the workflow, matching PR check results one to one.

**2. Why run tests on an unmodified clean branch first?**
- [x] To establish a baseline and distinguish pre-existing problems from failures you caused
- [ ] To auto-upgrade dependencies
- [ ] To bypass required checks

> Explanation: Confirming the environment and baseline prevents mistaking upstream or environment issues for your own bugs.

**3. Which is typical of a unit test?**
- [x] Targets a single function and isolates the database and network with fakes
- [ ] Must launch a real browser and complete signup
- [ ] Requires the full environment and a live production database

> Explanation: Isolating external dependencies for speed and precise diagnosis is the core value of unit tests.

**4. What class of problems do integration tests mainly catch?**
- [x] Interface mismatches, data format or connection configuration errors between modules
- [ ] Variable naming style inside one function
- [ ] Typos in the README

> Explanation: Integration tests connect real components to verify collaboration, catching wiring errors invisible to unit tests.

**5. What is the correct order of the AAA test structure?**
- [x] Arrange → Act → Assert
- [ ] Act → Assert → Arrange
- [ ] Assert → Arrange → Act

> Explanation: Prepare, execute, verify — making the test's intent clear and readable.

**6. Which practice most likely creates a flaky test?**
- [x] A test reading the current system time and real network responses
- [ ] Using a fixed fake clock and fake responses
- [ ] Writing an explicit boundary test for empty input

> Explanation: Changing external state makes results hard to reproduce, causing local passes and CI failures.

**7. `lint` is red and `test` shows Skipped on a PR. What is the right reading?**
- [x] Fix lint first, because the earlier failure interrupted subsequent steps
- [ ] Tests passed; just ignore lint
- [ ] It means the CI service crashed

> Explanation: Workflows run in order; the first failed step is where the root cause lies.

**8. Where should you start looking for errors in a CI log?**
- [x] `ERROR` / `FAIL` and stack traces inside the first failed step
- [ ] The "workflow finished" line at the very end
- [ ] Ignore the log and re-run all checks

> Explanation: The final lines are often chained skip notices; the root cause is at the first failure.

**9. Only one older version fails in a matrix. What is the most reasonable interpretation?**
- [x] There may be a version compatibility problem that needs fixing for that version
- [ ] Ignore it because most versions passed
- [ ] It is definitely a network blip; just re-run

> Explanation: A matrix exists to expose environment-specific differences; a single-version failure usually reflects a real compatibility issue.

**10. After fixing a red light, rebasing upstream and rewriting commits, how should you update the PR branch?**
- [x] Use `git push --force-with-lease` and rerun full verification before pushing
- [ ] Use `git push --force` to overwrite the remote quickly
- [ ] Skip the failing check in CI config

> Explanation: `--force-with-lease` avoids overwriting others' commits; combined with full local verification it sends a clean green PR into review.
:::
