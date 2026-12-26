---
title: 'Project Structure & Documentation'
order: 2
level: 3
minutes: 20
summary: 'Lay a solid foundation for an open-source project: write a clear README and choose the right LICENSE, define CONTRIBUTING and CODE_OF_CONDUCT, design issue and PR templates, and build a documentation architecture with a clear onboarding path so newcomers can find their way in.'
---

:::note[📌 Chapter overview]
Whether a project earns trust, gets used, and attracts contributions is often decided before the first line of code is written. This chapter helps you build the "front door" and foundation of an open-source project: README and LICENSE choices, the rules set out in CONTRIBUTING and CODE_OF_CONDUCT, structured collection of information through issue and PR templates, and finally a documentation architecture that lets newcomers get started on their own. With these in place, maintainers can stop repeating the same answers and focus on decisions that genuinely need judgment.
:::

## 2-1 README, LICENSE and Choosing a License

When someone opens your repository for the first time, they do not start with the source code—they start with the few files at the root. **README** is the project's front door, and it must answer four questions in as little time as possible: what this is, who it is for, how to install it, and how to get started. **LICENSE** is the legal contract for using the code, telling the world clearly "here is what you may do with it." Together, these two files often decide whether others try your project and whether they choose to invest in it.

A useful README usually contains a one-line positioning statement, key features, installation and quick start, a minimal runnable example, configuration notes, how to run tests, entry points for contributing, support channels, and licensing and credits. The ordering matters: put the "runnable within three minutes" commands near the top, because most visitors will only keep reading once they confirm the project is worth their time. By contrast, a README should not hold the full design document or API manual—leave those in `docs/`.

Choosing a license comes down to the difference between **permissive** and **copyleft** licenses. The former only requires preserving the copyright notice and license text and places almost no restriction on downstream use; the latter requires any derivative work to be released under the same license so improvements flow back to the community. Having no LICENSE file does **not** mean "anyone can use it freely." On the contrary, the legal default is "all rights reserved," so others have no right to reproduce or distribute it.

| License | Type | Main obligations | Typical use cases |
| --- | --- | --- | --- |
| MIT | Permissive | Keep copyright and license notice | Libraries, tools, maximizing adoption |
| Apache-2.0 | Permissive | Keep notice, mark changes, grant patent rights | Corporate involvement, explicit patent terms |
| BSD-3-Clause | Permissive | Keep notice, no endorsement by original name | Academic work, infrastructure packages |
| GPL-3.0 | Copyleft | Derivative works under the same license | Applications whose improvements should stay open |
| AGPL-3.0 | Copyleft | Source required even for network interaction | Services delivered as SaaS |
| MPL-2.0 | File-level copyleft | Modified files open, the rest may stay closed | Components meant for commercial integration |

In practice, the easiest starting points are MIT or Apache-2.0: ecosystems know them well, toolchains support them thoroughly, and corporate legal teams can review them quickly. If you are writing a foundational package or middleware that others will depend on, prefer a permissive license; if you are building an end-user application and care about keeping improvements open, consider the GPL family. Once you choose, include the full text of `LICENSE` at the root (do not write just one line saying "MIT") and state the SPDX identifier in `README.md`, such as `MIT` or `Apache-2.0`.

Below is a minimal yet complete README skeleton shared unchanged across all four languages:

```md
# project-name

A short description of what this project does and who it is for.

Sections to include:
- Features
- Installation
- Quick Start
- Usage
- Contributing (see CONTRIBUTING.md)
- License (MIT)
```

:::tip[💡 Tip]
When writing a README, ask a friend unfamiliar with the project to follow "Quick Start" literally and note every point where they get stuck, then add a line of explanation for each. Another good habit is a status line near the top (for example "actively maintained" or "accepting issues, PRs paused") so visitors can tell at a glance whether the project is alive.
:::

:::warning[⚠️ Common mistakes]
The most common mistake is copying another project's `LICENSE` without changing the copyright holder to yourself, or writing only "Copyright (c) 2026" with no license text—the first can infringe rights, the second grants nothing. Another trap is ignoring license compatibility of dependencies: an MIT project that statically links a GPL library may still trigger copyleft obligations when distributed, so always verify before publishing.
:::

:::example[📝 Example 1: Choosing a license for a utility library]
**Question**: You plan to open-source a date-handling library that many commercial products will reference. You want to minimize adoption friction, put enterprise contributors at ease, and avoid forcing users' applications to become open source. Which license should you choose?

**Steps**:

1. Clarify the goal: maximize adoption and allow closed-source commercial use → rule out strong copyleft such as GPL and AGPL.
2. Consider enterprise needs: corporate legal teams care about explicit patent grants → Apache-2.0 includes a clear patent grant, more complete than MIT.
3. Check the obligations are acceptable: keeping the notice, marking changes, and including NOTICE (if any) are a light burden.
4. Put it into practice: place the full Apache-2.0 text at the root, state `Apache-2.0` in the README, and add a `NOTICE` file if needed.

**Answer**: Choose **Apache-2.0**. It combines the adoption flexibility of a permissive license with explicit patent terms, fitting a goal of "widely used in commercial products while reassuring enterprise contributors." For a very small project with no patent concerns, MIT is also an acceptable simplification; but you must never write just the words "Apache-2.0" without including the full license text.
:::

:::example[📝 Example 2: Fixing a README that will not install]
**Question**: A user reports that running `pip install -r requirements.txt` from your README still fails to start because a system library is missing and their Python is too old. How should you improve the documentation?

**Steps**:

1. Add a "Prerequisites" section listing the supported Python version (for example 3.10+) and required system packages.
2. Write installation commands so they can be copied as a single block, and state which directory to run them in.
3. Add a "Verify installation" command with expected output so readers can confirm success themselves.
4. Record this error message and its fix in the FAQ so the same question is not asked repeatedly.

**Answer**: Add "Prerequisites" and "Verify installation" sections to the README: state "Requires Python 3.10+ and `libffi-dev`", then give `python -m mytool --version` with expected output. Also mirror the system requirements in the CI test environment so the documentation stays consistent with real verification and does not drift.
:::

:::quiz[🧠 Quiz 2-1]
**1. What is the legal default when a repository has no LICENSE file at all?**
- [x] All rights reserved; others may not reproduce or distribute it
- [ ] MIT by default, so anyone may use it freely
- [ ] Automatic entry into the public domain

> Explanation: No license does not mean "free to use"; under copyright law, unlicensed work keeps all rights reserved, so you must provide the full LICENSE text explicitly.

**2. Which license best suits a library meant for wide commercial adoption where enterprises care about clear patent terms?**
- [x] Apache-2.0
- [ ] AGPL-3.0
- [ ] No license at all

> Explanation: Apache-2.0 is permissive, does not force downstream code open, and includes an explicit patent grant; AGPL-3.0's network copyleft obligation significantly raises the barrier to commercial adoption.

**3. What should a README present first?**
- [x] A one-line positioning statement, install steps and a quick start runnable in three minutes
- [ ] The complete version history and every commit
- [ ] The maintainer's personal biography and contact details

> Explanation: Visitors first need to know "what is this and can I run it" before reading further; details and history belong in `docs/` or CHANGELOG.
:::

## 2-2 CONTRIBUTING and CODE_OF_CONDUCT

If the README is written for people who want to *use* the project, then **CONTRIBUTING.md** is the hands-on guide for people who want to *help*. It lowers the friction of a first contribution: how to set up a development environment, which tests and linters to run, code style and naming conventions, commit message format, branch and PR workflow, roughly how long review takes, and which topics should not be opened as public issues (for instance, security vulnerabilities must go through a private channel). A good CONTRIBUTING puts all the unspoken expectations in writing, so newcomers stop guessing and maintainers stop repeating themselves.

**CODE_OF_CONDUCT.md** addresses a different dimension: how people in the community treat one another. Most projects adapt the Contributor Covenant, covering scope (issues, PRs, chat rooms, offline events), expected behavior (respect, inclusivity, focusing on the work), unacceptable behavior (harassment, discrimination, personal attacks, publishing private information without consent), reporting channels, the handling process, and the confidentiality and recusal rules for enforcers. What matters is not "having a document" but **actually enforcing it**: a code of conduct that is never applied only erodes trust for those who were harmed.

| Aspect | CONTRIBUTING.md | CODE_OF_CONDUCT.md |
| --- | --- | --- |
| Target readers | People submitting code, docs or other contributions | Everyone participating in the community |
| Core content | Environment, tests, style, PR and review workflow | Behavior standards, reporting and enforcement |
| Measure of success | A newcomer can independently open a solid first PR | Conflicts are handled fairly and promptly |
| Common starting point | Customized to the project's toolchain | Contributor Covenant 2.1 |
| When to update | When workflow, commands or tooling change | After reviewing real enforcement cases |

Both files belong at the root and should be linked from the README so they are easy to find. Here is a minimal CONTRIBUTING skeleton:

```md
# Contributing

Sections to include:
- Development Setup
- Running Tests
- Code Style
- Commit Messages
- Pull Request Process
- Reporting Security Issues
```

:::tip[💡 Tip]
Open CONTRIBUTING with a "your first PR in five minutes" shortcut, and write test and formatting commands as single lines that can be copied verbatim. If contributions take many forms (code, docs, translation, bug reports), list a separate entry point for each so newcomers know where to begin.
:::

:::warning[⚠️ Common mistakes]
Writing only "PRs welcome" is not a contribution guide; without test and style conventions, maintainers end up correcting every submission line by line, which is slower than doing it themselves. Codes of conduct have two common pitfalls as well: pasting an external link without a working reporting address, and stating standards without naming who enforces them, so reports disappear into a void.
:::

:::example[📝 Example 1: Turning a vague contribution guide into an executable process]
**Question**: A project's CONTRIBUTING says only "contributions welcome, please follow the code style," and newcomers' PRs keep getting rejected for formatting and failing tests. Design a guide that fixes this.

**Steps**:

1. List development setup: Python version, dependency install command, how to run local tests.
2. Specify verification commands such as `pytest` and `ruff check .`, required to pass before submitting.
3. Give commit and PR conventions: for example Conventional Commits, one PR per concern, linking the related issue.
4. Add a private reporting path for security vulnerabilities so nobody discloses details in a public issue.

**Answer**: Write the four items as "Development Setup", "Running Tests", "Pull Request Process", and "Reporting Security Issues", with copy-pasteable commands, and link them from the README. Newcomers can then eliminate most formatting and test problems before opening a PR, leaving review to focus on logic and design.
:::

:::example[📝 Example 2: Designing an enforceable reporting process for a code of conduct]
**Question**: You are drafting a CODE_OF_CONDUCT for a new project and want it to resolve real conflicts, not just make a statement. Which key elements should you add?

**Steps**:

1. Define scope: issues, PRs, chat rooms, events, and any setting where someone represents the project.
2. List acceptable and unacceptable behaviors concretely, avoiding vague rules like "be nice."
3. Name a single reporting entry point (such as a private mailbox or form), with a response timeframe and a confidentiality commitment.
4. Specify the enforcers, a recusal rule for conflicts of interest, and graduated responses from warning to temporary suspension.

**Answer**: Beyond the behavior list, add four things: reporting channel, handling timeframe, enforcers, and confidentiality with graduated responses, then link the document from the README. If the team is small, designate a trusted third party or co-maintainer to receive reports so the person accused is not also the only person able to act.
:::

:::quiz[🧠 Quiz 2-2]
**1. What is the main purpose of CONTRIBUTING.md?**
- [x] To reduce first-contribution friction so newcomers can set up their environment and submit a PR independently
- [ ] To record financial reports and sponsorship details
- [ ] To replace LICENSE as the legal authorization

> Explanation: CONTRIBUTING makes the unspoken workflow, testing and style expectations explicit so contributors do not have to guess through trial and error.

**2. Which of the following does NOT belong in CODE_OF_CONDUCT.md?**
- [x] Database connection strings and deployment secrets
- [ ] Scope and behavior standards
- [ ] Reporting channels and handling process

> Explanation: A code of conduct governs how people interact; secrets and deployment details are sensitive configuration that must never appear in public documents.

**3. What is most essential for a code of conduct to be effective?**
- [x] A clear reporting channel and a real enforcement mechanism
- [ ] The most flattering adjectives describing an ideal community
- [ ] A bare link to another project's document

> Explanation: Without a way to report and someone to act, the code is decoration; what protects a community is a contactable, responsive process with confidentiality and recusal rules.
:::

## 2-3 Issue and PR Templates

Most of the daily input a maintainer handles comes from **issues** and **Pull Requests**. When reporters write freely, you often get "it feels weird" or "could it be faster?"—statements you cannot act on—so you spend several rounds asking for details before you can even start investigating. **Templates** move the work of asking the right questions onto the reporter: before hitting submit, they are guided to provide reproduction steps, environment versions, and expected versus actual behavior.

On GitHub, issue templates live in `.github/ISSUE_TEMPLATE/` and can be Markdown files or YAML forms. YAML forms support field types, dropdowns and `validations.required` to make key fields mandatory; a `config.yml` in the same directory can set "read this first" links and whether blank issues are allowed. PR templates usually live in `.github/PULL_REQUEST_TEMPLATE.md` and remind authors to fill in a summary, related issue, type of change, verification steps, and a self-check list.

A key design principle is **keep it light**. Limit required fields to three to five and make the rest optional or hints; too many fields make people abandon the form or fill every box with "N/A." Review templates periodically: if a field is always useless, remove it; if you keep asking for the same piece of information in issues, add it to the template.

| Template type | Purpose | Suggested required fields |
| --- | --- | --- |
| Bug report | Reproduce and locate a defect | Expected behavior, actual behavior, reproduction steps, environment |
| Feature request | Clarify the need and motivation | Use case, proposed solution, alternatives |
| Question | Direct users to the right channel | Docs already consulted, specific question |
| PR template | Speed up review and alignment | Change summary, related issue, verification, checklist |

Below is a YAML form bug report template shared unchanged across all four languages:

```yaml
name: Bug report
description: Report a reproducible problem
title: "[Bug]: "
labels: ["bug", "triage"]
body:
  - type: textarea
    id: steps
    attributes:
      label: Steps to reproduce
      description: Minimal steps that trigger the issue
    validations:
      required: true
  - type: input
    id: version
    attributes:
      label: Project version
    validations:
      required: true
```

:::tip[💡 Tip]
Add "search existing issues" and "read README / FAQ" links in `config.yml` to cut duplicate reports, and apply `validations.required: true` only to genuinely necessary fields while leaving the rest optional—balancing completeness with willingness to fill the form.
:::

:::warning[⚠️ Common mistakes]
Do not turn a template into a questionnaire with a dozen required fields, and do not create many overlapping templates that confuse reporters. A frequently overlooked risk is asking users to paste config files or logs without reminding them to remove passwords, tokens and personal data, which can expose sensitive information in a public issue; direct such content to a private security channel instead.
:::

:::example[📝 Example 1: Designing minimal reproduction fields for a crash report]
**Question**: Users often report "it crashes sometimes" with nothing reproducible. Design a bug template so a single report is enough to locate the problem.

**Steps**:

1. Use text fields for "expected behavior" and "actual behavior" to force a concrete description of the difference.
2. Use a multiline field for "minimal reproduction steps," prompting for a minimal example or error message where possible.
3. Use input fields for version number, operating system and runtime environment.
4. Mark only reproduction steps and environment as `required: true`, leaving the rest optional to reduce friction.

**Answer**: Keep at least three groups—"reproduction steps", "expected / actual behavior", and "environment version"—and remind reporters to remove secrets and personal data. A maintainer can then reproduce the issue from the first report without asking "which version are you using?"
:::

:::example[📝 Example 2: Writing a PR template that speeds up review]
**Question**: The team's PRs stall in review because reviewers cannot tell "why this changed" or "how it was verified." Design a PR template.

**Steps**:

1. "Change summary": two or three sentences on what changed and why.
2. "Related issue": enter `Closes #123` so merging automatically closes the issue.
3. "Type of change": checkboxes for bug fix, feature, docs, refactor, etc.
4. "Verification": list the tests run and their results, plus screenshots if the UI changed.
5. "Self-check list": tests pass, docs updated, no stray files.

**Answer**: Write these five sections into `.github/PULL_REQUEST_TEMPLATE.md`, making the summary, related issue and verification required. Reviewers can immediately grasp the motivation and evidence, sharply reducing back-and-forth.
:::

:::quiz[🧠 Quiz 2-3]
**1. What is the main value of an issue template?**
- [x] Moving "asking the right questions" upstream so one report gives actionable information
- [ ] Automatically fixing every bug
- [ ] Replacing code review

> Explanation: Templates prompt reporters for reproduction steps and environment, cutting the rounds of follow-up questions maintainers would otherwise need.

**2. Which recommendation about the number of required fields is most sensible?**
- [x] Limit to three to five genuinely necessary fields, leaving the rest optional
- [ ] Make every field required to guarantee completeness
- [ ] Set no fields at all and leave everything free-form

> Explanation: Too many required fields cause abandonment or filler answers, too few lack actionable detail; three to five well-chosen fields strike the best balance.

**3. If a bug report asks users to attach a config file, what should the template specifically remind them?**
- [x] Remove passwords, tokens and personal data before pasting
- [ ] Include the full production secret so the issue can be reproduced
- [ ] Compress the config file into an image before uploading

> Explanation: Config files often contain sensitive data, and public issues are indexed and archived; remind users to redact it and route sensitive content through a private channel.
:::

## 2-4 Documentation Architecture and Onboarding

As a project grows, the README can no longer hold everything, and you need a layered **documentation architecture**. A widely useful classification groups pages by **reader intent** into four kinds: **tutorials** walk a newcomer from zero to a first concrete result; **how-to guides** give steps for a specific task; **reference** lists API, parameter and command specifications precisely; and **explanation** covers design ideas and trade-offs. Separating "want to learn", "want to do", "want to look up" and "want to understand" keeps any single page from being both a tutorial and a dictionary, and saves readers from feeling lost.

Beyond classification, **onboarding** is what helps newcomers stay. An ideal path runs: one-line positioning in the README → installation → quick start → a first worked example → which document to read next. Give every page an explicit "Next steps" link so readers follow a signposted route instead of assembling scattered pages on their own. Documentation should also be versioned alongside code (docs as code) in `docs/`, built with a tool such as MkDocs, Docusaurus or VitePress, so a PR can update a feature and its docs together; add link checking in CI to catch broken URLs early.

| Doc type | Question it answers | Typical form | Example |
| --- | --- | --- | --- |
| Tutorial | How do I accomplish my first task from scratch? | Step-by-step with a concrete result | Ten-minute getting started |
| How-to | How do I complete a specific task? | Step list, prerequisites and outcome | Configure single sign-on |
| Reference | How does this parameter or function work? | Specs, types, defaults | API and CLI reference |
| Explanation | Why was it designed this way? | Context, trade-offs, background | Architecture decision record (ADR) |

Documentation architecture must also handle two dimensions: **version** and **language**. If the project supports multiple active major versions, the docs site should let readers switch versions so nobody follows new instructions against old code. If the community contributes translations, mark each locale's maintenance status and corresponding version at the docs root so readers know whether a translation is up to date.

:::tip[💡 Tip]
Put a short "documentation map" in the README with four links to tutorials, how-tos, reference and explanation, and add a "Next steps" line at the end of each page. This turns scattered pages into a smooth onboarding route at very low cost.
:::

:::warning[⚠️ Common mistakes]
The most common problem is documentation scattered across the README, Wiki, issues and chat logs with no single source of truth; change a behavior, forget to sync one place, and the accounts contradict each other. Another trap is omitting version or language labels, so readers apply new steps to old code or read an outdated translation.
:::

:::example[📝 Example 1: Planning an onboarding path for a new project]
**Question**: You just released a command-line tool and want first-time users to reach "running successfully and understanding advanced usage" as smoothly as possible. Plan a documentation path.

**Steps**:

1. README: one-line positioning, installation, minimal quick start, plus a "documentation map."
2. Tutorial: a step-by-step "first task in ten minutes" example that yields a concrete result.
3. How-to guides: one page each for common tasks (configuration, integration, deployment).
4. Reference and explanation: an API / CLI parameter table and an ADR explaining the core design.

**Answer**: Use the path "README → ten-minute tutorial → matching How-to → Reference / Explanation" with a "Next steps" link at the bottom of every page. Newcomers get a clear starting point, while experienced users can jump straight to reference specs instead of hunting through one enormous README.
:::

:::example[📝 Example 2: Turning repeated issue answers into documentation]
**Question**: You notice a dozen issues this month all ask "how do I configure caching in CI," and you keep typing the same reply. How can you turn this into a reusable asset?

**Steps**:

1. Check whether the question is task-oriented: it is, so a how-to guide fits.
2. Add a page "Configuring CI caching" in `docs/` with a copy-pasteable config snippet and common pitfalls.
3. Link to it from the README documentation map and from replies to related issues.
4. When the question comes up again, reply with the link, and revise the page as new cases appear.

**Answer**: Write the answer as a how-to page and reference it in the README and templates, then reply with the link from then on. This saves time and gives the answer a single authoritative home, so different maintainers do not give conflicting replies.
:::

:::quiz[🧠 Quiz 2-4]
**1. "Why was this data structure chosen over another?" belongs in which documentation type?**
- [x] Explanation
- [ ] Reference
- [ ] How-to

> Explanation: Explanation records design context and trade-offs; reference lists specifications, and how-to guides cover how to perform a task.

**2. What is the main benefit of "docs as code"?**
- [x] Docs are versioned with code, updated in the same PR and checked by CI
- [ ] Documentation no longer needs to be written by humans
- [ ] It lets you omit the README

> Explanation: Version-controlling docs lets a feature change and its documentation be bundled in one PR, and link checking prevents docs from drifting away from the code.

**3. When a project maintains both v1 and v2, how should the documentation handle it?**
- [x] Provide version switching so readers can match the version they use
- [ ] Keep only the latest version and let readers infer the rest
- [ ] Mix steps for both versions on the same page

> Explanation: With only one version of the docs, users on the old version follow APIs that do not exist; version switching prevents that confusion.
:::

:::try[🧪 Try it]
Do a "front-door check" on a project you know (or a small tool you wrote): verify whether the root has a README, LICENSE, CONTRIBUTING, CODE_OF_CONDUCT, and `.github/ISSUE_TEMPLATE/`. Then hand only the README to a friend who has never used it, ask them to install it and run the first example, note every point where they stumble, and turn those notes into clarifications in the README.
:::

:::challenge[🔥 Challenge]
For an open-source project you start yourself, write all five items in one sitting: choose and include the full LICENSE text, a README with a "quick start in three minutes", a CONTRIBUTING, a CODE_OF_CONDUCT, and a YAML form bug report template. Then design an onboarding path "README → Tutorial → How-to → Reference" and add a "Next steps" link at the end of every document.
:::

:::key[🔑 Key terms]
**README**: the project's front door, explaining what it is, who it is for, how to install and how to start. **LICENSE**: the legal terms defining how others may use and distribute the code. **Permissive license**: requires only preserving notices, with almost no restriction on downstream use, e.g. MIT, Apache-2.0. **Copyleft license**: requires derivative works to be released under the same license, e.g. GPL, AGPL. **SPDX identifier**: a standardized short code for a license, e.g. `MIT`, `Apache-2.0`. **CONTRIBUTING**: the contribution guide specifying environment, tests, style and PR workflow. **CODE_OF_CONDUCT**: behavior standards governing community interaction and reporting. **Template**: a pre-structured issue or PR form for collecting actionable information. **Docs as code**: keeping documentation versioned, reviewed and verified alongside code. **Onboarding**: a deliberately signposted path taking newcomers from installation to proficiency.
:::

:::exam[🏆 Chapter 2 exam]
**1. Which best describes the primary job of a README?**
- [x] Letting visitors know, as quickly as possible, what the project is, how to install it and how to start
- [ ] Storing the complete history of every commit
- [ ] Replacing LICENSE as the legal basis

> Explanation: The README is the front door and entry point; lead with positioning, installation and quick start, and leave details in `docs/`.

**2. Which statement about having no LICENSE file is correct?**
- [x] It means all rights are reserved and others may not use it without permission
- [ ] It is equivalent to MIT
- [ ] It automatically places the work in the public domain

> Explanation: Unlicensed means all rights reserved; to let others use the work legally, you must explicitly provide the license text.

**3. Which license is the top choice for a library meant for wide commercial adoption where enterprises value clear patent terms?**
- [x] Apache-2.0
- [ ] AGPL-3.0
- [ ] GPL-3.0

> Explanation: Apache-2.0 is permissive with an explicit patent grant; GPL / AGPL copyleft obligations raise the barrier to commercial integration.

**4. Which of the following is a "file-level copyleft" license?**
- [x] MPL-2.0
- [ ] MIT
- [ ] BSD-3-Clause

> Explanation: MPL-2.0 requires only modified files to be open, while the rest may stay closed; MIT and BSD-3-Clause are both permissive.

**5. Which item should NOT normally appear in CONTRIBUTING.md?**
- [x] The production database password
- [ ] Commands for running tests and lint
- [ ] Commit and PR workflow conventions

> Explanation: Secrets and passwords are sensitive and must never appear in public documents; the other items are standard content that helps newcomers.

**6. What is the most critical element of a CODE_OF_CONDUCT that truly works?**
- [x] A clear reporting channel, a handling process and actual enforcers
- [ ] The longest possible statement of ideals
- [ ] Only a link to an external website

> Explanation: Only when it is contactable, responsive, and backed by confidentiality and recusal rules is a code of conduct more than words on paper.

**7. Which design for required fields in an issue template is most appropriate?**
- [x] Select three to five key fields and leave the rest optional
- [ ] Make every field required to ensure completeness
- [ ] Set no fields at all for total freedom

> Explanation: Too many required fields cause abandonment or filler, too few lack actionable detail; three to five is the best balance.

**8. What is the main effect of asking for `Closes #123` in a PR template?**
- [x] Merging the PR automatically closes the linked issue, keeping the connection traceable
- [ ] Automatically passing all CI checks
- [ ] Automatically marking the PR as confidential

> Explanation: GitHub's keyword reference closes the linked issue on merge, leaving a clear trail between the change and the request.

**9. When grouping docs by reader intent, which type covers "API parameter types and default values"?**
- [x] Reference
- [ ] Tutorial
- [ ] Explanation

> Explanation: Reference provides precise, lookup-friendly specifications; tutorials walk through tasks and explanation covers design rationale.

**10. How should documentation be structured when a project supports several major versions at once?**
- [x] Offer version switching and label each translation's corresponding version and status
- [ ] Keep only the latest version and delete the rest
- [ ] Mix steps for different versions on one page

> Explanation: Version switching and translation status labels keep readers from running commands for the wrong version and are key to long-term documentation maintenance.
:::
