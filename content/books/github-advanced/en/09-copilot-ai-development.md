---
title: 'Copilot and AI-Assisted Development'
order: 9
level: 3
minutes: 26
summary: 'Learn what GitHub Copilot can do with completion, chat and code review, how to check AI output for correctness, licensing and security, and how to disclose AI use appropriately under project and team policies.'
---

:::note[📌 Key points of this chapter]
AI-assisted tools can speed up writing boilerplate code, tests and documentation, but a person is still responsible for the output. This chapter explains where Copilot fits and where its limits lie, the common ways to use it, how to review AI output, and the principles for disclosing AI use in open-source and team projects. The core idea fits in one sentence: **AI is the co-pilot, not the person replacing the driver; whoever submits the code must be able to explain it and take responsibility for it.**
:::

## 9-1 Where AI assistance fits, and its limits

**GitHub Copilot** is an AI-assisted tool integrated into editors and the GitHub platform. Based on the current file, the code near your cursor, comments, project context and the prompt you type, it predicts or generates what you may need next. Common uses include:

- Completing fairly repetitive code such as functions, loops and conditionals.
- Producing a first implementation from a comment or function signature.
- Explaining unfamiliar code, error messages and regular expressions.
- Generating unit tests, test data and documentation drafts.
- Helping with refactoring, renaming, or converting code between languages or frameworks.
- Summarising pull requests, offering review comments or suggesting fixes.

What AI is good at is "producing plausible-looking content based on patterns". It knows common idioms, so it often saves time on boilerplate, standard library usage, test skeletons and documentation formats. It can also quickly offer several approaches during exploration, helping developers compare different options.

But it has clear limits:

| Area | What AI can help with | What people must still judge |
| --- | --- | --- |
| Writing code | Producing drafts, completing snippets | Whether the requirements are right and the architecture fits |
| Debugging | Suggesting possible causes, explaining errors | The real root cause, and whether the fix introduces new problems |
| Testing | Generating test case skeletons | Whether edge cases and business rules are fully covered |
| Documentation | Organising formats, rewriting sentences | Whether facts, versions and examples are accurate |
| Security | Flagging common risks | Whether the threat model, permissions and data flow are safe |
| Licensing | Reminding you to check the source | Whether it can ultimately be used and fits the project licence |

AI answers can have the following problems:

1. **Hallucination**: inventing functions, parameters, packages, APIs or configuration options that do not exist, while sounding completely confident.
2. **Missing context**: not knowing the project's past decisions, deployment environment, data formats or team conventions.
3. **Outdated knowledge**: recommending deprecated APIs, or ignoring breaking changes in a new framework version.
4. **Surface-level correctness**: code that runs the common cases but fails on null values, concurrency, permissions or large amounts of data.
5. **Unsafe defaults**: producing dangerous patterns such as unvalidated input, concatenated SQL, or disabled TLS verification.
6. **Inconsistent style**: naming and error handling that differ from the project's existing patterns, raising maintenance costs.

So the right mindset is to treat AI output as "a very fast first-draft author who needs reviewing". Before accepting a suggestion, you should at least be able to answer three questions: What does it do? Why does it do it this way? How can you prove it is correct? If you cannot answer those, do not merge it directly.

:::tip[💡 Tip]
Break a large task into small steps, then ask AI for help one piece at a time. For example, confirm the interface and data structures first, then generate the implementation, and add tests last. Small pieces of output are easier to read, verify and roll back, and are less likely to introduce a large amount of unknown code all at once.
:::

:::warning[⚠️ Common mistakes]
Mistaking "the AI-generated code runs" for "the code is correct". Running only means the syntax and the common path may be fine; it does not mean edge cases, security, performance and licensing all pass.
:::

:::example[📝 Example 1: Is this task suitable for AI?]
**Problem**: A team needs to do four things: draft a date-format conversion function, decide the risk-control rules for a payment flow, add a test skeleton for an existing function, and decide whether to remove an old API. Which of these are suitable for asking AI to help first?

**Steps**:

1. Date-format conversion has a clear specification, so it suits generating a draft and then verifying it with tests.
2. Payment risk control involves business and risk responsibility; AI can only offer options, not make the decision.
3. A test skeleton is repetitive work, so it suits generating one and then having a person add edge cases.
4. Removing an old API affects users and compatibility, so maintainers must decide based on the version policy.

**Solution**: The date function draft and the test skeleton suit AI assistance first; the risk-control rules and the API removal decision must remain a human responsibility.
:::

:::example[📝 Example 2: Spotting a hallucination]
**Problem**: AI suggests using `requests.fetch_json(url, retries=3)`, but the documentation for the HTTP library the project uses has no `fetch_json`. How should you handle this?

**Steps**:

1. Check the official documentation and the project's dependency versions to confirm whether the function exists.
2. Search for how the project already makes HTTP calls, and prefer the consistent existing approach.
3. If the function does not exist, ask AI to rewrite it using the real API, or switch to the correct function yourself.
4. Add a test or actually run it, to confirm the retry and error handling meet the requirements.

**Solution**: Do not adopt it just because AI sounds confident; verify against the documentation, use an API that really exists, and confirm with actual execution.
:::

:::quiz[🧠 Quiz 9-1]
**1. When using Copilot, who is responsible for the code finally submitted?**
- [x] The developer who accepts and submits the code
- [ ] The AI model itself
- [ ] Nobody at all

> Explanation: AI only offers suggestions; once a developer accepts, modifies and submits them, responsibility belongs to the developer and their team.

**2. Which of the following is most suitable for asking AI to draft first?**
- [x] A test skeleton with a clear specification
- [ ] A payment risk-control decision that has not been discussed
- [ ] The final decision on whether to remove a public API

> Explanation: Highly repetitive work with a clear specification suits generating a draft; high-impact decisions still need human judgement.

**3. AI suggests a function that does not exist. What kind of problem is this?**
- [x] Hallucination
- [ ] A merge conflict
- [ ] Branch protection

> Explanation: AI can invent APIs, packages or configuration; you must check the official documentation and the actual version.

**4. Before accepting an AI suggestion, what is the most important check?**
- [x] Being able to explain its behaviour, and having a way to verify correctness
- [ ] Whether the answer came back quickly
- [ ] Whether the code has enough lines

> Explanation: Only when you can explain it, test it and take responsibility for the consequences is the output fit to submit to a project.
:::

## 9-2 Copilot completion, chat and code review

Copilot offers several ways to interact, each suited to different situations. The features actually available vary by plan, organisation policy, editor and repository settings, so check what your team has enabled before using them.

**1. Inline completion.** As you type code or comments in the editor, Copilot shows suggestions in grey text. You can accept all of a suggestion, accept part of it, or ignore it and keep writing yourself. Clear function names, types, comments and examples usually produce completions closer to what you need. For example:

```python
def parse_port(value: str) -> int:
    """把字串轉成 1 到 65535 之間的連接埠號碼，格式錯誤時拋出 ValueError。"""
```

A good prompt should include the input, output, error handling and constraints. Writing only "process the data" is too vague; spelling out "return 0 for an empty list, and do not modify the original list" reduces guesswork.

**2. Chat and editing.** Copilot Chat can answer questions, explain selected code, generate snippets for new files, or modify several places as instructed. When asking, provide enough context: the goal, the relevant files, the error message, the version, the constraints and the expected output. Common ways to prompt include:

```text
請解釋這段程式的資料流，並指出空清單時會發生什麼事。
請依現有測試風格，為 parse_port 補上邊界測試，不要修改實作。
這段程式在 Python 3.12 出現以下錯誤，請先分析原因，不要直接重寫整個檔案。
```

Asking AI to "analyse first, modify later" helps prevent it from rewriting on a large scale before it understands the problem. Asking it to list its assumptions also surfaces missing context early.

**3. Project instructions.** Teams can use an instructions file in the repository (for example `.github/muse-instructions.md`) to describe code style, test commands, architectural principles and things that are not allowed. Instructions should be concise, specific and actionable, for example:

```markdown
- 使用 Python 3.12 與型別註記。
- 新增功能必須附 pytest 測試。
- 不得新增相依套件；需要時先在 PR 說明理由。
- 錯誤訊息不得包含密碼、權杖或個人資料。
```

Instructions are not a security boundary, and they cannot guarantee AI follows them every time; they only provide context, and tests, review and CI are still needed to enforce standards.

**4. Code review.** Copilot can comment on pull requests, pointing out potential bugs, missing tests or inconsistent patterns. Its value is an extra pair of eyes, especially for scanning for obvious problems first; but it can miss things, and it can also raise false alarms. Reviewers should judge each comment in turn: Is it valid? Does the suggested fix fit the project's design? Is an extra test needed to prove it?

**5. Agentic tasks.** Newer AI tools can modify multiple files for a task, run tests and open a pull request. This kind of feature has a wider impact, so permissions, branches and modifiable paths must be restricted, and the output should be required to include a summary of changes and test results. However automated the tool is, human review before merging should not be skipped.

:::tip[💡 Tip]
State "what not to do" in your prompt as well. For example, "do not add packages", "do not change the public API", or "only modify the test files". The clearer the constraints, the less likely AI is to make changes beyond the intended scope.
:::

:::warning[⚠️ Common mistakes]
Pasting a whole project's secrets, unpublished customer data or complete error logs to AI. Before asking, remove passwords, tokens, personal data and trade secrets, and follow your organisation's data policy and content exclusion settings.
:::

:::example[📝 Example 1: Improving a vague prompt]
**Problem**: A developer types only "help me write a search feature". Rewrite it as a better prompt.

**Steps**:

1. Say what is being searched: for example, article titles and body text.
2. Say how it should behave: keywords are case-insensitive, an empty string returns an empty list, and results are sorted by date.
3. State the constraints: reuse the existing data structures and do not add packages.
4. State how it will be verified: also generate tests covering an empty string and no results.

**Solution**: "Using the existing Article structure, implement search over titles and body text, case-insensitively; return an empty list for an empty string, and sort results from newest to oldest by date. Do not add packages, and add tests for an empty string, no results, and case differences."
:::

:::example[📝 Example 2: Handling an AI review comment]
**Problem**: Copilot comments on a PR: "This could divide by zero; consider adding a check." The author believes the callers already guarantee the denominator is non-zero. How should they respond?

**Steps**:

1. First confirm whether all callers really guarantee a non-zero denominator.
2. If the guarantee comes from types or earlier validation, point to that location in your reply and add a test that pins down this behaviour.
3. If future callers might pass zero, handle it explicitly inside the function and define the error behaviour.
4. Do not ignore the comment just because it came from AI, and do not change code without judging it first.

**Solution**: Verify the callers and the specification before deciding; pin the assumption down with a test or an explicit check, and explain the reasoning in the PR.
:::

:::quiz[🧠 Quiz 9-2]
**1. How should inline completion suggestions be handled?**
- [x] Read them, then decide whether to accept all, part, or none
- [ ] Always accept them in full
- [ ] Accept them and never look again

> Explanation: Completions are only suggestions; the developer must still judge whether they fit the requirements and the project's style.

**2. Which kind of prompt is usually more effective?**
- [x] One that states the goal, input and output, constraints and how to verify
- [ ] One that just says "write it well for me"
- [ ] Pasting a password so AI understands the environment

> Explanation: Clear context and constraints reduce guesswork; secret data should not be given to AI.

**3. What is the main purpose of `.github/muse-instructions.md`?**
- [x] Giving Copilot context such as project style, tests and constraints
- [ ] Replacing all CI checks
- [ ] Guaranteeing AI never makes mistakes

> Explanation: An instructions file provides context, but cannot replace tests, review and security controls.

**4. How should Copilot's PR review comments be treated?**
- [x] Verify each one; fix the valid ones and explain why the false alarms are wrong
- [ ] Apply all of them without judgement
- [ ] Ignore all of them, because AI is unreliable

> Explanation: AI review can help find problems, but it can also raise false alarms or miss things, so a person must judge.
:::

## 9-3 Reviewing AI output: tests, licensing and security

When reviewing AI output, you can work through five steps: "understand it, test it, check the source, check security, check the scope".

**First, understand it.** Read the diff line by line, paying particular attention to the direction of conditions, boundary values, error handling, resource cleanup and asynchronous ordering. If the output contains unfamiliar functions or algorithms, look up the documentation first; do not let "it looks reasonable" substitute for understanding.

**Second, test it.** At minimum, run the existing tests, and add cases for the new behaviour:

- Normal input and the expected output.
- Null values, empty lists, zero, negative numbers and very large values.
- Malformed input, insufficient permissions and external service failures.
- Repeated calls, concurrent access and cancellation partway through.
- Old data formats and backward-compatibility scenarios.

Tests generated by AI also need reviewing. A common problem is a test that merely restates the implementation, assertions that are too loose, or expected results changed just to make the test pass. Good tests come from the specification, not from accommodating a wrong implementation.

**Third, check licensing and sources.** AI output may resemble existing open-source code. Before submitting, watch for:

1. Unfamiliar licence headers, author names, or comments that look obviously copied?
2. New packages being introduced? Is their licence compatible with the project?
3. Does the project require attributing third-party code sources?
4. Has the organisation enabled matching against public code, or blocking settings?
5. If the output seems to come from a specific project, rewrite it, verify the licence, or do not use it.

Do not treat "AI generated it" as an excuse for licensing problems. Content finally merged into a project must still comply with the project's licence and contribution rules.

**Fourth, check security.** Pay particular attention to these high-risk patterns:

| Risk | What to check |
| --- | --- |
| SQL injection | Whether parameterised queries are used instead of string concatenation |
| Command injection | Whether user input is passed directly to a shell |
| Cross-site scripting | Whether output is correctly encoded before going to a web page |
| Path traversal | Whether file paths are confined to allowed directories |
| Secret leakage | Whether tokens or passwords are written into code, logs or error messages |
| Permission bypass | Whether identity and authorisation are verified on the server side |
| Unsafe deserialisation | Whether externally supplied object formats are trusted |
| Cryptography misuse | Whether deprecated algorithms are used, or encryption is invented from scratch |

**Fifth, check the scope.** AI sometimes refactors unrelated files, updates dependencies or changes formatting along the way. A PR should contain only the changes the task needs; unrelated changes should be split out or removed so reviewers can focus. Also confirm that no generated temporary files, credential files or local settings have been committed.

Teams can write these checks into the PR template, for example asking authors to tick "tests have been run", "licensing and dependencies have been checked" and "no secret data is included". Automated tools such as CI, static analysis, dependency scanning and secret scanning provide a second layer of protection, but they cannot replace human judgement.

:::tip[💡 Tip]
First ask AI to list the assumptions it made, the files it changed and how it suggests testing, then check each item. A list of assumptions often exposes where it misunderstood the requirements, and is more efficient than reading a large amount of code directly.
:::

:::warning[⚠️ Common mistakes]
Changing a test's expected result to make an AI-generated test pass, without confirming the specification. If the implementation and the tests are both generated by AI, both can be wrong together; go by the requirements document, existing behaviour, or cases you work out by hand.
:::

:::example[📝 Example 1: Reviewing a piece of AI code]
**Problem**: AI-generated query code builds SQL by string concatenation: `query = "SELECT * FROM users WHERE name = '" + name + "'"`. Tests pass when run with an ordinary name. Can this code be merged?

**Steps**:

1. Passing with an ordinary name only proves the normal path runs.
2. If `name` contains quotes or a malicious fragment, it can change the SQL structure, creating an injection risk.
3. Switch to the parameterised queries provided by the database driver.
4. Add tests containing quotes and special characters to confirm the query behaves safely.

**Solution**: It cannot be merged as is; it must be changed to a parameterised query, with security-related tests added.
:::

:::example[📝 Example 2: Output that looks copied]
**Problem**: A piece of AI-generated code contains an unfamiliar author name and licence header, and its comment style differs from the project's. The author thinks "AI wrote it, so it is fine to submit". How should this be handled?

**Steps**:

1. Pause before submitting, and first identify the code's likely source and licence.
2. Check the project licence and contribution rules to see whether content under that licence may be brought in.
3. If the source or licence compatibility cannot be confirmed, rewrite it yourself from the specification, or ask the maintainers.
4. Where necessary, keep the third-party licence attribution and explain the source in the PR.

**Solution**: It cannot be submitted directly; verify the source and licence, and if they cannot be confirmed, rewrite or abandon that piece of output.
:::

:::quiz[🧠 Quiz 9-3]
**1. AI-generated code passes tests for the common cases. What does that mean?**
- [x] Only that the tested paths may be correct; edge cases and security still need checking
- [ ] It guarantees correctness in all situations
- [ ] Human review is not needed

> Explanation: Test coverage is limited; edge cases, permissions, concurrency and security problems can still exist.

**2. Which SQL pattern is safer?**
- [x] Using parameterised queries
- [ ] Concatenating user input directly into the SQL string
- [ ] Writing the SQL in a comment

> Explanation: Parameterised queries prevent input from changing the SQL structure, reducing injection risk.

**3. When AI output seems to contain a third-party licence header, what should you do first?**
- [x] Verify the source and whether the licence is compatible with the project
- [ ] Delete the header and submit directly
- [ ] Rename a few variables and submit

> Explanation: Removing attribution or renaming does not solve licensing problems; verify first and follow the rules.

**4. What is the most common blind spot in AI-generated tests?**
- [x] The tests accommodate a wrong implementation instead of verifying against the specification
- [ ] The test file name is too long
- [ ] The tests run too quickly

> Explanation: If the implementation and tests come from the same wrong assumption, both can pass together while not meeting the requirements.
:::

## 9-4 Disclosing AI use and team policy

Whether to disclose AI use depends on the project, the organisation and the contribution context. Some projects require AI assistance to be declared in the PR description, some only require authors to guarantee they understand and take responsibility for what they submit, and some prohibit particular uses, such as requiring contributors to write descriptions themselves, forbidding AI-generated content of certain kinds, or restricting unapproved tools. Before contributing, read `CONTRIBUTING`, the code of conduct, the PR template and the organisation's policy.

The purpose of disclosure is not formalism; it lets reviewers know:

- Which parts were generated or rewritten with AI assistance.
- What verification, modification and testing the author did.
- Whether tools and data within the project's allowed scope were used.
- Whether the author can explain and fix problems if they arise.

Good disclosure is specific, honest and concise. For example:

```markdown
AI 使用說明：本 PR 的測試骨架由 Copilot 協助產生；
邊界案例、實作修改與最終驗證由作者完成。
已執行 `pytest tests/test_parser.py`，全部通過。
```

If a project requires a specific format, label or co-author attribution, follow its rules; if a project forbids AI co-author attribution, do not add it yourself. Do not use disclosure as a substitute for quality: writing "generated by AI" does not oblige reviewers to accept unverified content. On the contrary, authors should still be able to answer review questions, fix errors, and rewrite when necessary.

When a team sets an AI policy, it should cover the following:

1. **Allowed tools and situations**: which tools may be used, and what data must not be entered.
2. **Data boundaries**: how secrets, personal data, customer data and unpublished code are handled.
3. **How to disclose**: how AI use is declared in PRs, commit messages or documentation.
4. **Review requirements**: whether AI output needs extra review, testing or security checks.
5. **Licensing responsibility**: the verification process for bringing in third-party content and new dependencies.
6. **Prohibited behaviour**: for example, fabricating test results, passing work off as human-written, or circumventing project bans.
7. **Exceptions and appeals**: who approves special cases, and how the policy is updated.

Policy should avoid two extremes: a total ban that cannot be enforced, which drives users to hide their use; and no rules at all, leaving everyone to decide data and quality standards for themselves. A more workable approach is tiered management: low-risk formatting and test skeletons may be used freely but must be reviewed; output involving security, licensing, public APIs and user data requires stricter verification and disclosure.

For open-source contributors, the most important principle is respecting the project's rules. If the rules are unclear, ask first in an existing discussion thread or through the maintainers' preferred channel; if the rules clearly prohibit something, comply or choose another project. Hiding AI use, fabricating test evidence, or passing AI output off as your own work all damage trust, even if the code itself has no problems.

:::tip[💡 Tip]
Add an AI-use field and a test-evidence field to the PR template, so disclosure becomes a fixed process rather than relying on authors' memory each time. The field should allow writing "AI was not used", to avoid unnecessary guesswork.
:::

:::warning[⚠️ Common mistakes]
Believing that disclosing AI use removes responsibility, or conversely that there is no problem as long as you say nothing. Disclosure and responsibility are two different things: disclose honestly when disclosure is required, and whether or not you disclose, the author is responsible for verifying the content.
:::

:::example[📝 Example 1: Writing suitable disclosure]
**Problem**: A project requires AI assistance to be declared in the PR description. The author used Copilot to generate a first implementation, then refactored it themselves and added tests. Write the disclosure text.

**Steps**:

1. State the scope of AI assistance: the first implementation.
2. State the work the author did: refactoring, edge-case handling and tests.
3. Attach verification evidence: which tests were run and how they turned out.
4. Avoid sentences like just "AI wrote it", which give no way to judge the scope of responsibility.

**Solution**: "AI use disclosure: the first implementation was generated with Copilot's assistance; the author has refactored the error handling and added edge-case tests. The relevant unit tests have been run and all pass, and the author can explain this PR's design and behaviour."
:::

:::example[📝 Example 2: Project rules conflict with personal habits]
**Problem**: An open-source project states explicitly that PR descriptions must be written by contributors themselves, and that AI-generated code is not allowed. A contributor normally uses Copilot. How should they handle this?

**Steps**:

1. First confirm the scope of the rules and whether there is an exception process.
2. If you decide to contribute, follow the project's rules: write and verify the content yourself.
3. If you cannot comply, choose another project instead of hiding your use.
4. If in doubt, ask the maintainers through the project's designated channel.

**Solution**: Respect the project's rules; if you cannot comply, do not submit, and never hide use or pass work off as your own.
:::

:::quiz[🧠 Quiz 9-4]
**1. Before contributing to an open-source project, what should you check first?**
- [x] The project's rules on AI use, disclosure and test evidence
- [ ] The maintainers' private contact details
- [ ] The project's star count

> Explanation: `CONTRIBUTING`, the PR template and the code of conduct usually state the AI-use rules, which must be followed first.

**2. What should good AI-use disclosure include?**
- [x] The scope of AI assistance, and the author's verification and test evidence
- [ ] Just writing "AI wrote it"
- [ ] Advertising copy for the tool

> Explanation: Specific disclosure lets reviewers judge the scope of responsibility and the degree of verification.

**3. After disclosing AI use, what happens to the author's responsibility?**
- [x] They remain responsible for explaining, fixing and verifying the content
- [ ] It transfers entirely to AI
- [ ] They do not need to reply to review comments

> Explanation: Disclosure is a transparency measure; it does not remove the author's responsibility for submitted content.

**4. When a project explicitly forbids AI-generated code, what is the right approach?**
- [x] Follow the rules, or choose another project
- [ ] Use it and do not disclose
- [ ] Rename a few variables to pass it off as human-written

> Explanation: Hiding and passing work off damage trust and violate the project's rules.
:::

:::try[🧪 Try it]
1. Pick a small function you know well. Write down its input, output, error handling and constraints first, then ask Copilot to generate a first implementation.
2. Read the output line by line, list the assumptions it made, and verify one API you are unfamiliar with.
3. Write one test each for normal, empty and invalid input, run them, and record the results.
4. Check the scope of the diff, remove unrelated changes, and confirm no secret data or new dependencies were added by accident.
5. Following this chapter's format, write an AI-use disclosure explaining the scope of assistance and how you verified the result.
:::

:::challenge[🔥 Challenge]
1. Take a piece of AI-generated code and deliberately look for three kinds of problems: edge cases, security risks, and licensing or source concerns. Write up how you would fix them.
2. Draft a one-page AI-use policy for an imaginary team, covering allowed tools, data boundaries, disclosure, review requirements and prohibited behaviour.
3. Compare the output from "giving only a vague prompt" with "giving a specification, constraints and test requirements", and record which is easier to review and maintain.
:::

:::key[🔑 Key terms]
**GitHub Copilot**: an AI-assisted development tool integrated into editors and GitHub. **Inline completion**: code suggestions shown in real time in the editor. **Copilot Chat**: asking questions, getting explanations and modifying code conversationally. **Hallucination**: plausible-looking content generated by AI that does not actually exist or is wrong. **Project instructions**: project style, constraints and testing context provided to AI. **AI code review**: AI raising potential problems and suggestions on a PR, still requiring human judgement. **Parameterised query**: passing data separately from SQL structure to avoid injection, a safe pattern. **AI-use disclosure**: explaining the scope of AI assistance and how it was verified, in a PR or documentation. **Content exclusion**: settings that restrict AI access to particular files or data. **Agentic task**: a way of working where AI modifies files across a project, runs tests and proposes changes towards a goal.
:::

:::exam[🏆 Chapter 9 exam]
**1. How is Copilot best positioned?**
- [x] An assistive tool that needs human review
- [ ] An automatic author that can replace developer responsibility
- [ ] A code generator guaranteed to be correct

> Explanation: Copilot can speed up drafts and exploration, but correctness and responsibility still rest with people.

**2. Which of the following is an example of AI hallucination?**
- [x] Suggesting a function and parameters that do not exist
- [ ] Reminding you to add edge-case tests
- [ ] Generating a loop skeleton from a comment

> Explanation: Inventing APIs, packages or configuration is classic hallucination; check the official documentation.

**3. What is a practical way to improve completion quality?**
- [x] Writing clear function names, types, inputs and outputs, and error handling
- [ ] Deleting all the comments
- [ ] Asking for the whole system to be completed at once

> Explanation: A clear specification and a small task scope reduce AI guesswork and are easier to review.

**4. When asking Copilot a question, what should you not provide?**
- [x] Passwords, tokens and unauthorised personal data
- [ ] The public parts of an error message
- [ ] The function's expected behaviour

> Explanation: Secrets and sensitive data should not be entered into AI tools; follow your organisation's data policy.

**5. What is the main role of a project instructions file?**
- [x] Providing context such as style, tests and constraints
- [ ] Replacing CI and human review
- [ ] Guaranteeing the output complies with licensing

> Explanation: Instructions can improve output consistency, but cannot replace verification and governance.

**6. When reviewing AI output, what should the first step be?**
- [x] Reading through the diff and its assumptions line by line
- [ ] Merging it directly
- [ ] Only looking at the number of lines of code

> Explanation: Code you do not understand should not be submitted; understand the behaviour and assumptions first, then test and check security.

**7. AI-generated tests pass. What problem might there still be?**
- [x] The tests and the implementation share a wrong assumption
- [ ] The test names are too clear
- [ ] They run too quickly

> Explanation: Tests should be designed from the specification, not merely accommodate the implementation's wrong behaviour.

**8. You find an unfamiliar licence header in AI output. How should you handle it?**
- [x] Verify the source and licence compatibility; if they cannot be confirmed, rewrite or abandon it
- [ ] Delete the header and submit
- [ ] Rename things and submit

> Explanation: Licensing responsibility does not disappear because the content was generated by AI.

**9. Which of the following is a high-risk security pattern?**
- [x] Concatenating user input into SQL or shell commands
- [ ] Using parameterised queries
- [ ] Verifying permissions on the server side

> Explanation: Concatenating input into strings easily leads to injection attacks; use safe APIs.

**10. When a project requires disclosing AI use, what should the author do?**
- [x] Explain the scope of assistance, verification and testing specifically, and remain responsible for the content
- [ ] Just write "AI wrote it" to be exempt from responsibility
- [ ] Not disclose, to avoid being reviewed

> Explanation: Disclosure is a transparency requirement; the author must still be able to explain, fix and verify the submitted content.
:::
