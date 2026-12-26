---
title: 'Reading Code & Contribution Guidelines'
order: 4
level: 2
minutes: 20
summary: 'Learn to read CONTRIBUTING files and project conventions, locate features from the directory structure, verify your understanding by tracing call chains and test cases, and do your homework before asking so that maintainers can pick up your question right away.'
---

:::note[📌 Chapter Overview]
Once you have picked an issue and got the project running, the next step is not to start editing immediately — it is to understand the code first. This chapter starts with `CONTRIBUTING.md` and project conventions, shows you how to locate features quickly from the directory structure, how to trace call chains and test cases to verify your understanding, and finally how to do your homework before asking. The goal is to turn "how does this work?" into "I tried A and B and got stuck at C," a question a maintainer can act on at a glance. Reading code is a trainable skill, not a talent you are born with.
:::

## 4-1 CONTRIBUTING and Project Conventions

**CONTRIBUTING.md is a project's instruction manual for contributors.** It most often lives in the repository root, but may also be at `.github/CONTRIBUTING.md` or `docs/contributing.md`. It typically covers environment requirements, how to install dependencies, branch and commit naming, code style, test commands, the pull request workflow, and a link to the code of conduct. For a first-time contributor, reading it is not mere courtesy — it prevents wasted work. Many pull requests are rejected not because the fix is wrong, but because it was submitted against the project's conventions.

Alongside CONTRIBUTING, a set of other files forms the project's "source of rules," each answering a different question:

| File / location | What it tells you | When to read it |
| --- | --- | --- |
| `CONTRIBUTING.md`, `.github/CONTRIBUTING.md` | Environment, branches, commits, tests, PR workflow | Before editing any code |
| `README.md` | What the project does, installation, quick start | On first contact with the project |
| `CODE_OF_CONDUCT.md` | Community behaviour expectations and reporting channels | Before joining discussions |
| `LICENSE` | Terms for using and distributing the code | Before deciding to contribute and how to attribute |
| `.editorconfig`, linter / formatter config | Indentation, line endings, naming and formatting | Before writing your first line of code |
| `package.json` / `pyproject.toml` / `Makefile` | Available commands, dependencies and scripts | When you want to run tests or build |
| `.github/workflows/` | The checks CI actually runs | Before opening a PR |

Conventions live not only in docs but also in the commit history. If a project follows **Conventional Commits**, commit messages start with prefixes such as `feat:`, `fix:`, and `docs:`. Reading the docs alone is sometimes not enough, so verify against real history. These three commands quickly reveal where the docs are, what they say, and the project's actual commit habits:

```bash
ls -la
cat CONTRIBUTING.md
git log --oneline -10
```

| Prefix | Use when | Example |
| --- | --- | --- |
| `feat` | Adding a feature | `feat: add --dry-run flag to sync` |
| `fix` | Fixing a bug | `fix: handle empty input in parseArgs` |
| `docs` | Documentation-only changes | `docs: clarify CONTRIBUTING setup steps` |
| `test` | Adding or correcting tests | `test: cover empty-string edge case` |
| `refactor` | Restructuring without changing behaviour | `refactor: extract argument validator` |
| `chore` | Build, dependencies and housekeeping | `chore: bump dev dependency` |

When the docs, config files, and actual history disagree, the priority order is: **CI checks > recently merged commits and PRs > prose in the docs**. Documentation can lag behind the code, but CI is a gate every PR really passes through. If you spot outdated docs, politely report them or open a small PR to fix them after finishing your main fix — that is itself a welcome contribution.

:::tip[💡 Tip]
Copy the install, formatting and test commands from CONTRIBUTING into your own cheat sheet and keep it in your working notes. Spending five minutes filling it in whenever you switch projects saves you from re-reading the docs and from forgetting a check.
:::

:::warning[⚠️ Common mistakes]
The most common mistake is "edit first, read the rules later," only to discover that indentation, commit format, or test commands differ from the project and that you must redo the work. Another trap is starting from README alone: README addresses users, while CONTRIBUTING addresses contributors — neither can replace the other.
:::

:::example[📝 Example 1: Building a pre-PR checklist from CONTRIBUTING]
**Question**: Ana is opening her first PR for `bitstudy`. In `.github/CONTRIBUTING.md` she reads: "Run `npm run lint` and `npm test` first, name your branch `fix/<issue-number>-<short-desc>`, and use Conventional Commits." List what she should do before starting work and before opening the PR.

**Steps**:

1. Before starting: confirm the environment and dependency setup, and configure the dev environment as documented.
2. Create a branch following the naming rule, e.g. `fix/42-empty-input`.
3. When committing, prefix the message with its type, e.g. `fix: handle empty input in parseArgs`.
4. Before opening the PR, run `npm run lint` and `npm test` in order, and push only after both pass.

**Answer**: Before starting, set up the environment per CONTRIBUTING and create a branch matching `fix/<issue-number>-<short-desc>`; use a Conventional Commits message such as `fix: ...`; then run `npm run lint` and `npm test` before opening the PR and include the results in the description. Style, branch name and checks are all aligned with the project's conventions.
:::

:::example[📝 Example 2: Docs and CI disagree — which do you trust?]
**Question**: CONTRIBUTING says "run `npm test`," but when Ana opens a PR, CI fails at `npm run test:ci`, and the last five merged PRs all passed `test:ci`. How should she judge and handle this?

**Steps**:

1. Apply the priority order: CI and recently merged PRs reflect the real current requirement; the docs may be outdated.
2. Run `npm run test:ci` locally to reproduce the CI failure and fix it.
3. After fixing, briefly note the mismatch between the docs and the actual command in the PR description.
4. If the docs are indeed stale, open a small docs-only PR or politely report it to maintainers.

**Answer**: Treat CI's `npm run test:ci` as authoritative — reproduce and fix the failure locally, then submit for review. At the same time, report that "CONTRIBUTING still says `npm test`" or open a docs PR to correct it. Merely running `npm test` from stale docs and declaring success will only leave CI red.
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the main purpose of CONTRIBUTING.md?**
- [x] To tell contributors how to set up the environment, follow conventions and submit a compliant PR
- [ ] To list the complete implementation details of every function
- [ ] To replace LICENSE as the legal authorization document

> Explanation: CONTRIBUTING is the contributor's how-to guide covering environment, branches, commits, style, tests and PR workflow. Implementation lives in the code, and licensing is defined by LICENSE.

**2. When CONTRIBUTING's test command differs from what CI actually runs, which should take priority?**
- [x] CI checks and the requirements reflected in recently merged PRs
- [ ] The text of CONTRIBUTING, because docs are always correct
- [ ] Either one at random, since both must give the same result

> Explanation: Docs can lag behind the code, while CI is the gate every PR really passes. You should also report or fix the outdated doc so future contributors do not hit the same trap.

**3. Which of the following is NOT a typical Conventional Commits type prefix?**
- [x] `password`
- [ ] `fix`
- [ ] `docs`

> Explanation: Common types include `feat`, `fix`, `docs`, `test`, `refactor` and `chore`. `password` is not a type prefix and should never appear in a commit message.
:::

## 4-2 Locating Features from the Directory Structure

Faced with a project of tens of thousands of lines, the least efficient approach is to read from the first file straight down. The right order is to read the "map" first: **top-level directories → module boundaries → naming conventions**, then cut in precisely with keywords from the issue. Once you see how the directory splits responsibilities, most features can be located in minutes.

Top-level directories usually reveal the architecture: `src/` or `lib/` holds the main implementation, `tests/` the tests, `docs/` the documentation, `examples/` runnable samples, `scripts/` development scripts, `.github/` CI settings and templates, and root config files manage build and dependencies. Languages have their own conventions: Python commonly pairs a package directory with `pyproject.toml`, Node.js / TypeScript pairs `src/` with `package.json`, and Rust centres on `src/lib.rs` and `Cargo.toml`.

| Directory / file | What it usually holds | How it helps you locate a feature |
| --- | --- | --- |
| `src/` / `lib/` | Main implementation | Find where a feature lives; start with well-named files |
| `tests/` / `test/` | Unit and integration tests | Infer expected behaviour from test names |
| `docs/` | User and developer documentation | Look up terminology and architecture notes |
| `examples/` | Runnable examples | See the smallest usage pattern |
| `scripts/` | Build, release and debug scripts | Trace how dev commands are implemented |
| `.github/` | Workflows, issue / PR templates | Understand CI and the contribution flow |

With the map in hand, turn "clues" into "files." Clues may come from an issue title, an error message, a CLI subcommand, an API path, or a test name. First use `find` to sketch the two-level directory layout, then `grep -rn` for a distinctive string. Once you have a candidate file, read its `import` / export list and public functions to confirm it really owns the feature:

```bash
find . -maxdepth 2 -type d -not -path '*/.*' | sort
grep -rn "parseArgs" src/ | head -20
```

| Clue you have | How to locate | What to confirm next |
| --- | --- | --- |
| A phrase from an error message | `grep -rn "error text" src/` | Who throws it and how callers handle it |
| A CLI subcommand name | Find the entry file, then search the subcommand string | Argument parsing and dispatch function |
| An API path or function name | Search for the route or symbol definition | The matching handler or controller |
| A test file or test name | Read the test's imports and assertions | The path and interface of the module under test |

There is a useful shortcut: **source files and tests often come in pairs**, such as `foo.py` and `test_foo.py`; reading tests first often reveals expected inputs and outputs faster than reading the implementation. A module's `index` file or public export list also tells you which functions are the external interface and which are internal details. When you make changes, stay within what the public interface allows so you do not accidentally break other modules.

:::tip[💡 Tip]
Use `find` to list two levels of directories and "slice" the project into chunks, then search for the issue's keywords. Rather than reading all of `src/` at once, ask "which folder is this feature most likely to live in?" and verify there — it is much faster.
:::

:::warning[⚠️ Common mistakes]
Do not guess a file's role from its name and rush to edit. Similar names can belong to different layers (e.g. `cli/parse.js` vs. `core/parse.js`), or be a forwarding shim kept for compatibility. Always read the file's imports/exports and callers to confirm it is the real implementation before changing anything.
:::

:::example[📝 Example 1: Locating CLI argument parsing from the directory structure]
**Question**: An issue reports that "`--dry-run` crashes when given no arguments," but Ana does not know where the code is. After running `find . -maxdepth 2 -type d` she sees `src/`, `src/cli/`, `src/core/` and `tests/`. Then `grep -rn "parseArgs" src/` returns `src/cli/parse.js:12` and `src/core/index.js:5`. Which file should she read first, and why?

**Steps**:

1. Compare directories: `src/cli/` owns the command-line interface, `src/core/` owns core logic.
2. Compare the hits: `src/cli/parse.js:12` looks like a function definition, while `src/core/index.js:5` may just be an import or a forwarded call.
3. Read the body of `parseArgs` in `src/cli/parse.js`, then the corresponding test in `tests/`.
4. Follow the reference in `src/core/index.js` to see how arguments are passed down.

**Answer**: Read `src/cli/parse.js` first, because it defines `parseArgs` and `--dry-run` is a CLI argument, so its responsibility belongs to `src/cli/`; `src/core/index.js` is most likely just a caller. Comparing it with the `parse` tests in `tests/` then reveals the expected behaviour and how to reproduce the empty-argument case.
:::

:::example[📝 Example 2: Working backwards from a test name to the implementation]
**Question**: In `tests/`, Bao finds `test_format_date.js` containing `describe('formatDate')` and several `it(...)` blocks. He wants to fix a "timezone offset displayed incorrectly" bug. How can he use this test file to find the implementation?

**Steps**:

1. Read the `import` at the top of the test file to see which module exports `formatDate`.
2. Open that module along the path, e.g. `src/utils/date.js`.
3. Search inside for variables or functions related to timezone or offset.
4. Compare the test cases to confirm which expected outputs must remain unchanged.

**Answer**: The test file's `import` points directly to the implementation path (e.g. `import { formatDate } from '../src/utils/date.js'`), so no blind searching is needed. Opening `src/utils/date.js` and comparing the timezone test cases against the code pinpoints the logic to fix while keeping existing cases passing.
:::

:::quiz[🧠 Quiz 4-2]
**1. What is the most efficient way to start on a large, unfamiliar project?**
- [x] Read the top-level directories and naming rules to build a map, then locate files with issue keywords
- [ ] Read from line one of the first file to the very last line
- [ ] Edit a random file to see if anything breaks

> Explanation: A directory map reveals how responsibilities are divided, so you can cut in precisely using issue clues. Reading every line is slow and disorienting, and blind edits can break unfamiliar modules.

**2. What is the most direct way to locate code from an error message?**
- [x] Use `grep -rn` to search for a distinctive phrase from the message
- [ ] Reinstall every dependency
- [ ] Copy all of `src/` elsewhere and delete files one by one

> Explanation: Error messages usually come from a `throw` or an output statement. Searching a distinctive string finds the throw site quickly, and you can then trace its callers upward.

**3. Which neighbouring file often accompanies source file `foo.py` and helps you understand expected behaviour?**
- [x] `test_foo.py`
- [ ] `foo.lock`
- [ ] `README.foo`

> Explanation: Most projects pair test files with source files by name. Reading the tests first shows valid inputs, expected outputs and boundary cases directly.
:::

## 4-3 Tracing Call Chains and Test Cases

Once you have a candidate file, you still need to understand "what role does this code play in the overall flow?" The method is to trace the **call chain**: start from a clear entry point — a public API, CLI main function, HTTP route or event handler — and follow "who calls whom," noting how parameters are transformed, where state changes, and where errors are handled, until you reach the line you care about.

Tracing goes in two directions. **Forward tracing** starts at the entry point and moves down, answering "what does this feature do end to end?" **Backward tracing** starts from an error message or stack trace and moves up to find callers, answering "who passed in the bad data?" Alternating the two usually produces a small flow diagram within minutes, turning abstract code into a concrete data flow.

| Step | What to do | Useful clue / command |
| --- | --- | --- |
| 1. Find the entry point | Locate CLI main, route table or public export | `bin` / `scripts` in `package.json`, route files |
| 2. Note the signature | Record parameters, return types and side effects | Function definition and type annotations |
| 3. Follow calls downward | Trace to where state is actually read or written | `grep -rn "functionName" src/` |
| 4. Check callers upward | Confirm who passes the data in | `git grep -n "functionName"` |
| 5. Match tests | Find a verification case for each node | Same-named or related files in `tests/` |

Tests are the most reliable "living documentation" for understanding a program. They spell out valid inputs, expected outputs, boundary conditions and error handling; names like `describe` / `it` or `test_` often map directly to feature requirements. So reading tests is not just about validating a change — it is about inferring "how the author intended this to behave." The following commands first narrow in on code and tests related to `parseArgs`, then run just the matching cases:

```bash
grep -rn "parseArgs" src/ tests/
git grep -n "parseArgs"
npm test -- --grep "parseArgs"
```

Here `git grep` searches only files tracked by Git, avoiding generated artifacts like `node_modules`, so it is fast and low-noise. `npm test -- --grep "parseArgs"` runs only the relevant tests first to narrow the scope; once your understanding checks out, run the full suite. While tracing, pay special attention to async behaviour and side effects: when you see `async`, `Promise`, a callback or an event listener, the flow may jump, so do not assume it always executes straight from top to bottom. Sketching "entry → parse → validate → output" plus the test for each node on paper will save a lot of effort when you write the fix and its tests.

| Question you have | Where to find the answer |
| --- | --- |
| What does valid input look like? | The arrange / given section of a test |
| What is the expected output? | `assert` / `expect` statements |
| How are boundaries and errors handled? | Cases named with empty / invalid / throw |
| Which scenarios does this feature support? | `describe` groups and the list of test files |
| Did the change break existing behaviour? | The result of running the full test suite |

:::tip[💡 Tip]
While tracing a call chain, take a sheet of paper or a blank note and link "function → next function" with arrows, annotating the matching test name beside each. A visual diagram is far more reliable than holding a dozen function names in your head, and it makes it easy to explain your change to a maintainer.
:::

:::warning[⚠️ Common mistakes]
Assuming the first function that matches a keyword is the root cause often leads to fixing the wrong layer. The "throw site" in an error message is usually just a symptom; the real problem may be a parameter passed in from upstream. Always trace at least one caller up and check the test expectations down before deciding which line to change.
:::

:::example[📝 Example 1: Forward and backward tracing of an empty-value crash]
**Question**: An issue reports that running `cli.js --dry-run` with no arguments produces `Cannot read properties of undefined`. The stack trace points to `src/cli/parse.js:18`. Demonstrate forward and backward tracing to find what to fix.

**Steps**:

1. Backward: from `parse.js:18` in the stack, find who calls `parseArgs` — confirm the entry in `src/cli/index.js` passes `process.argv.slice(2)`.
2. Forward: read down from the entry; with no arguments `argv` is an empty array — check whether `parseArgs` assumes at least one element.
3. Compare tests: inspect `tests/test_parse.js` for an empty-array case and its expected return value.
4. Decide the fix: handle the empty array inside `parseArgs` and add a matching test.

**Answer**: Backward tracing confirms the entry is `src/cli/index.js` passing an empty array; forward tracing shows `parse.js:18` accesses `argv[0]` directly with no default. So add an empty-value guard in `parseArgs` (e.g. return a default object) and add an "empty arguments" case in `tests/test_parse.js` — rather than merely rewording the error string.
:::

:::example[📝 Example 2: Using test cases to confirm a change preserves old behaviour]
**Question**: Mei wants to add support for a new `--verbose` flag to `parseArgs`. She has found the function and its tests. How can she use the test cases to ensure the new feature does not affect existing behaviour?

**Steps**:

1. Run `npm test -- --grep "parseArgs"` once and record the names and pass status of all existing cases.
2. Add a test case describing the input and expected output for `--verbose`.
3. Implement the flag, ensuring it changes the returned object only when passed and leaves all other cases unchanged.
4. Run the targeted tests first, then the full suite, checking that everything passes.

**Answer**: Treat the existing tests as the "behaviour baseline": if all original cases still pass after adding `--verbose`, the new feature has not broken old behaviour; if an old case starts failing, your change altered the default output and must be adjusted. Finally, run the full suite to confirm no other module is affected.
:::

:::quiz[🧠 Quiz 4-3]
**1. What is it called when you follow an error message or stack trace upward to find its callers?**
- [x] Backward tracing
- [ ] Forward tracing
- [ ] Static deployment

> Explanation: Working back from the result to the source is backward tracing, ideal for finding "who passed in the bad data." Moving down from the entry point is forward tracing.

**2. What makes tests a reliable "living document"?**
- [x] Reading their inputs, assertions and case names to infer expected behaviour and boundary conditions
- [ ] Judging them by how many lines the test file has
- [ ] Ignoring them and editing code by intuition

> Explanation: Tests explicitly state valid inputs, expected outputs and error handling, and case names often map to requirements — reflecting real behaviour better than comments do.

**3. What is the main advantage of `git grep` over plain `grep -r`?**
- [x] It searches only Git-tracked files, avoiding generated artifacts and running faster
- [ ] It automatically fixes code errors
- [ ] It ignores everything except case differences

> Explanation: `git grep` defaults to version-controlled files, avoiding noise from `node_modules` and build outputs, and searches more quickly.
:::

## 4-4 Do Your Homework Before Asking

Even after reading the docs, the map and the call chain, you may still get stuck — that is perfectly normal, and experienced developers need to discuss things too. Open-source maintainers volunteer their spare time. A good question lets them grasp the context once and give an effective answer; by contrast, a content-free message like "how do I use this?" or "why doesn't it work?" usually earns only "please provide more details," wasting several rounds.

**"Doing your homework" does not mean solving everything alone. It means ruling out what you can find yourself, then organizing the remaining real mystery into a form that can be answered.** Before posting, complete at least this self-check: read README and CONTRIBUTING, search existing issues (including closed ones), search the code and docs for keywords, reproduce the problem in the fewest steps, record your environment and versions, attach the full error message, and list what you have already tried.

| Check item | Concrete action |
| --- | --- |
| Read the basic docs? | Reviewed README, CONTRIBUTING and relevant docs |
| Already reported? | Searched open and closed issues with keywords |
| Reproducible? | Wrote the fewest repeatable steps |
| Environment clear? | Include OS, language / package versions and commit hash |
| Error complete? | Paste the full message and stack trace, not half a screenshot |
| Already tried? | List attempts and results to avoid redundant suggestions |

Rewriting a "vague question" into a "context-rich question" makes the difference obvious:

| Vague question | Context-rich question |
| --- | --- |
| "It won't run, what do I do?" | "Following CONTRIBUTING, `npm test` on Node 20 throws `TypeError` in `parseArgs`; full stack below…" |
| "What does this function do?" | "I see `parseArgs` returns a boolean, but `--dry-run` in the docs seems not to use it — what is the relationship?" |
| "There's a bug, fix it" | "The behaviour in Issue #123 still reproduces at commit `a1b2c3d`; I've narrowed it to `src/cli.js:42` and want to confirm the fix direction." |

A good question has a fixed skeleton: **background and goal → reproduction steps → expected vs. actual → environment → what you tried → the specific question**. Adding "where I suspect the problem is" — even as a guess — helps maintainers focus faster. If you are reporting stale docs, a broken link or an unclear description, that is itself a valuable contribution; include the file path, line number or CI output as evidence so nobody has to hunt for it.

Finally, mind interaction etiquette: do not repeatedly bump your question in a short span, and do not DM demanding an immediate reply — maintainers may be in other time zones. If asked for more information, reply in the original thread and @-mention the person so the context stays together. Treat "asking" as a skill worth practising too: you will find the help you receive becomes more specific and trust builds over time.

:::tip[💡 Tip]
Before asking, try explaining the problem to a rubber duck, or write a **Minimal Reproducible Example (MRE)**: keep only the least code and steps that trigger the issue. This often leads you to the answer yourself; if not, that MRE is exactly what the maintainer needs.
:::

:::warning[⚠️ Common mistakes]
Posting only a blurry screenshot with no environment or reproduction steps, or stuffing several unrelated problems into one issue, makes it hard for anyone to help. Another pitfall is "I think XXX is broken, just fix it for me" — demanding a fix based on an unverified conclusion steers the discussion the wrong way. Provide evidence and ask an open-ended question instead.
:::

:::example[📝 Example 1: Rewriting a vague question into a context-rich one]
**Question**: Ana wants to ask "why won't `npm test` pass?" and gives nothing else. Using the 4-4 skeleton, rewrite it into a question a maintainer can effectively answer.

**Steps**:

1. Add background and goal: she is setting up the environment per CONTRIBUTING to pass tests before her first PR.
2. Add reproduction steps and environment: run `npm test` on Node.js 20 at commit `a1b2c3d`.
3. Add expected vs. actual: expected all tests to pass; actually `tests/test_parse.js` throws `TypeError` in the "empty input" case.
4. Add what she tried and a specific question: reinstalled dependencies and reran twice with the same failure; asks whether it is an environment issue or a known regression.

**Answer**: "I'm setting up the environment per CONTRIBUTING to open my first PR. Running `npm test` on Node.js 20 at commit `a1b2c3d`, the 'empty input' case in `tests/test_parse.js` throws `TypeError` (full stack below); I expected all tests to pass. I've reinstalled `node_modules` and rerun twice with the same result. Could you tell me whether this is a known issue or a mistake in my setup?" Now the maintainer can act immediately.
:::

:::example[📝 Example 2: How to report outdated docs as a valuable contribution]
**Question**: Bao notices CONTRIBUTING still says `npm test`, while CI actually runs `npm run test:ci`, which he confirmed from the last three PRs. How should he report this so it counts as a valuable contribution?

**Steps**:

1. Gather evidence: note the path and line number in CONTRIBUTING, the CI workflow path, and links to recent PRs.
2. State the difference clearly: docs say A, actual check is B, and explain the impact (a newcomer may run only A, open a PR and get a red CI).
3. Propose a concrete fix: update the doc command, or offer a small docs-only PR.
4. Keep it concise and courteous, without blaming maintainers.

**Answer**: Open an issue or docs PR saying: "`.github/CONTRIBUTING.md:23` currently instructs `npm test`, but `.github/workflows/ci.yml` actually runs `npm run test:ci` (see PRs #88, #91). Following the doc alone may make newcomers think they passed while CI stays red. I suggest updating it to `npm run test:ci` and have prepared a one-line PR." With paths and evidence, the report is immediately actionable.
:::

:::quiz[🧠 Quiz 4-4]
**1. What does "do your homework before asking" really mean?**
- [x] Rule out what you can look up yourself, then organize the remaining mystery together with evidence
- [ ] You must fix the bug entirely alone before you are allowed to ask
- [ ] First search online for the maintainer's private contact details

> Explanation: Homework respects everyone's time and improves reply quality — it does not require you to solve everything alone. The point is to include environment, reproduction steps and what you tried.

**2. Which best helps a maintainer grasp your problem in one reading?**
- [x] Background, minimal reproduction steps, expected vs. actual, environment versions and attempts made
- [ ] A single blurry screenshot of an error
- [ ] "I think XXX is broken, just fix it for me"

> Explanation: Complete context lets the other person reproduce and locate the issue directly; screenshots and unverified conclusions only add back-and-forth.

**3. If a maintainer replies "we need more information," what is the appropriate response?**
- [x] Supply the requested details in the original thread and @-mention the person
- [ ] Open a brand-new issue and ask again
- [ ] DM to demand an immediate reply

> Explanation: Replying in the original thread preserves the conversation context; opening a duplicate issue or repeatedly nagging only adds to the maintenance burden.
:::

:::try[🧪 Try It]
Pick an open-source project you have already cloned locally and use the methods in 4-1 through 4-3 to write a one-page "reading notes" document: list the checks CONTRIBUTING requires, the responsibilities of the top-level directories, one call chain you actually traced, and the location of its test file. When you are done, you should be able to explain to someone else "which entry point a feature starts from, which functions it passes through, and which test verifies it."
:::

:::challenge[🔥 Challenge]
Recall a problem you recently hit in a program or tool. First go through the 4-4 self-check list item by item, then rewrite your original question into a complete report with environment, minimal reproduction steps, expected vs. actual difference and what you tried (if you eventually solved it yourself, rewrite it as a PR description or a docs report instead). Compare before and after, and mark which pieces of information you had originally left out.
:::

:::key[🔑 Key Terms]
**CONTRIBUTING**: A project's guide to environment, conventions and submission workflow for contributors. **Conventional Commits**: A convention that prefixes commit messages with types like `feat:` and `fix:`. **Call chain**: The sequence of function calls from a feature's entry point to its implementation. **Entry point**: The first function where execution begins or that is exposed publicly, such as a CLI main or HTTP route. **Living documentation**: Test cases that faithfully reflect expected behaviour. **Reproduction steps**: The minimum actions that reliably show the same problem to someone else. **MRE (Minimal Reproducible Example)**: An example keeping only the least code needed to trigger the issue.
:::

:::exam[🏆 Exam: Chapter 4]
**1. Why is it recommended to read CONTRIBUTING.md first when joining a project?**
- [x] It tells you the environment, branches, commits, style and PR workflow, avoiding rejected work
- [ ] It contains the full source code of every function
- [ ] It is the only legally binding licence file

> Explanation: CONTRIBUTING is the contributor's how-to guide; reading it first aligns you with project rules and reduces rejections and rework.

**2. Which file best explains "community behaviour expectations and reporting channels"?**
- [x] `CODE_OF_CONDUCT.md`
- [ ] `LICENSE`
- [ ] `Makefile`

> Explanation: The Code of Conduct defines interaction expectations and reporting channels; LICENSE covers licensing, and Makefile covers build commands.

**3. When CONTRIBUTING's test command disagrees with CI, what is the most reliable basis for judgement?**
- [x] Trust what CI actually runs and what recently merged PRs passed, and report or fix the outdated doc
- [ ] Always follow the text of CONTRIBUTING
- [ ] Run neither and just open a PR for maintainers to handle

> Explanation: CI is the gate every PR truly passes, while docs can lag behind; reporting or fixing the stale doc helps future contributors.

**4. What commit type is `fix: handle empty input in parseArgs`?**
- [x] `fix`
- [ ] `feat`
- [ ] `docs`

> Explanation: The `fix:` prefix denotes a bug fix; `feat` is a new feature and `docs` is documentation-only.

**5. What is the more efficient reading order when taking over a large project?**
- [x] Look at top-level directories and naming rules first, then locate files with issue keywords
- [ ] Read from the first file line by line to the end
- [ ] Edit a random file first to observe what happens

> Explanation: Building an architecture map before cutting in precisely lets you find features quickly instead of getting lost in a sea of code.

**6. What is the most direct command for finding a throw site from a distinctive string in an error message?**
- [x] `grep -rn "error text" src/`
- [ ] `git push origin main`
- [ ] `rm -rf node_modules`

> Explanation: `grep -rn` recursively searches a directory for a string and prints file names and line numbers — the basic tool for locating an error's source.

**7. What is it called when you trace upward from a stack trace to find who called the failing function?**
- [x] Backward tracing
- [ ] Forward tracing
- [ ] Unit testing

> Explanation: Working back from the result to the caller is backward tracing; moving down from the entry point is forward tracing. The two are usually alternated.

**8. Why does reading tests help you understand a program?**
- [x] Tests explicitly state inputs, expected outputs and boundary conditions, and case names often map to requirements
- [ ] Test files are always longer than the implementation
- [ ] Tests can fully replace code comments and docs

> Explanation: Tests are executable specifications reflecting the author's intent, but they still need to be paired with implementation and docs.

**9. What is the advantage of `git grep` over `grep -r`?**
- [x] It searches only Git-tracked files, avoiding `node_modules` and other generated artifacts, and runs faster
- [ ] It automatically fixes the bugs it finds
- [ ] It searches only public functions

> Explanation: `git grep` restricts the search to version-controlled files, cutting noise and improving speed — especially useful in large projects.

**10. What is the most appropriate meaning of "doing your homework" before asking?**
- [x] Check docs and existing issues first, then include environment, reproduction steps, expected vs. actual and what you tried
- [ ] You must solve the problem entirely alone before asking
- [ ] DM a maintainer demanding an immediate reply

> Explanation: Homework means organizing an answerable context and respecting others' time, not solving everything alone; politely adding details in the original thread matters too.
:::
