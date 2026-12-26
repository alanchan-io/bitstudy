---
title: 'Maintaining an Open-Source Community'
order: 10
level: 3
minutes: 26
summary: 'Learn to write contribution guides and codes of conduct, set up issue and PR triage workflows, define version and support policies, and maintain, hand over or archive an open-source project sustainably over the long term.'
---

:::note[📌 Key points of this chapter]
The long-term value of an open-source project comes not only from its code, but also from clear rules, stable workflows and a sustainable maintenance rhythm. This chapter explains how to use contribution guides and codes of conduct to lower communication costs, how to triage issues and PRs with labels, templates and automation, how to manage user expectations with version and deprecation policies, and how to arrange a handover or archiving when maintainers have limited energy. The core idea is: **write expectations down clearly, automate repetitive work, and save maintainers' time for the things that truly need judgement.**
:::

## 10-1 Contribution guides and codes of conduct

Many contribution problems are not about technical ability, but about missing information: not knowing how to set up the environment, where to ask questions, how to run tests, or what a PR should contain. A **contribution guide** (usually `CONTRIBUTING.md`) exists to gather those answers in one place, so new contributors can complete most steps on their own.

A practical contribution guide usually includes:

- The project's goals and the kinds of changes it does not accept.
- The local development environment, dependencies and how to start things up.
- Commands for running tests, formatting and static checks.
- Branch naming, commit messages and PR description formats.
- How to open issues: where bug reports, feature suggestions and questions should go.
- Code style, documentation updates and how to contribute translations.
- Licensing: submitted content will be released under the project licence, and whether a Contributor Licence Agreement (CLA) or Developer Certificate of Origin (DCO) must be signed.
- The AI-use policy, disclosure requirements and prohibited behaviour.
- Maintainers' response rhythm, and the boundaries around chasing for replies.

The guide should be written for someone encountering the project for the first time. Avoid writing only "run the tests" without giving the command, and avoid assuming readers know the project's internal jargon. If setup steps are long, you can link to dedicated documentation, but the entry point must be clear. The guide should also be checked regularly: do the commands still work, are links broken, have version requirements changed? An outdated guide is more frustrating than no guide, because it makes contributors suspect they did something wrong.

A **code of conduct** (usually `CODE_OF_CONDUCT.md`) governs community interaction. It should explain:

1. Expected behaviour: respect, inclusiveness, focusing on the issue, accepting constructive criticism.
2. Unacceptable behaviour: harassment, discrimination, threats, publishing other people's private information, persistently disrupting discussion.
3. Scope: the repository, discussion areas, chat groups, events and official community spaces.
4. How to report: the contact point, whether reports are confidential, and how emergencies are handled.
5. Enforcement: consequences such as warnings, removing content, and temporary or permanent bans from participation.
6. Enforcers' responsibilities: avoiding conflicts of interest, protecting reporters, and keeping records of how cases were handled.

A code of conduct is not a decorative document. Without a reporting channel and the willingness to enforce it, the rules stay on paper. Small projects can adopt a mature template and adapt it to their situation, but they must fill in real contact details and make sure maintainers know how to handle reports. When dealing with violations, focus on behaviour rather than identity, preserve the necessary evidence, and avoid escalating conflict in public discussion.

Besides these two documents, common community health files include:

| File | Purpose |
| --- | --- |
| `README.md` | Project introduction, installation and quick start |
| `LICENSE` | Licence terms for use, modification and distribution |
| `SECURITY.md` | How to report security vulnerabilities privately, and supported versions |
| `SUPPORT.md` | Channels and scope for users getting help |
| `CODEOWNERS` | Who is responsible for reviewing particular directories or files |
| `CHANGELOG.md` | Record of version changes |
| `.github/ISSUE_TEMPLATE/` | Issue forms and templates |
| `.github/pull_request_template.md` | PR description template |

Together, these files answer three questions: What is this project? How do I take part? When something goes wrong, who do I contact and under what rules is it handled? The clearer the answers, the less maintainers need to repeat explanations in every issue.

:::tip[💡 Tip]
Write the contribution guide as a checklist, and link to the relevant sections from the PR template. New contributors can check things themselves before submitting, and reviewers do not have to remind them item by item.
:::

:::warning[⚠️ Common mistakes]
Copying a code of conduct template but leaving the template's contact email or blank fields in place. A reporting channel nobody can reach destroys the rules' credibility, so check every item before publishing.
:::

:::example[📝 Example 1: Improving a contribution guide]
**Problem**: A project's contribution guide says only "PRs welcome; please make sure the tests pass." New contributors often do not know how to install or test. What should be added?

**Steps**:

1. Add the supported language versions, installation commands and how to start things up.
2. Add test, formatting and check commands, and explain the expected results.
3. Explain branch, commit message and PR description formats.
4. Explain licensing, the AI-use policy and the kinds of changes not accepted.
5. Ask someone unfamiliar with the project to follow the guide, and verify the steps are complete.

**Solution**: Turn environment setup, verification commands, submission rules and policies into a checklist that can be followed step by step, and actually verify it.
:::

:::example[📝 Example 2: Handling a code of conduct report]
**Problem**: In a discussion thread, someone persistently attacks a contributor with insulting language. How should maintainers handle this under the code of conduct?

**Steps**:

1. Stop the ongoing attacks first, locking or hiding violating content if necessary.
2. Preserve evidence, and assess severity and whether this is a repeat offence under the code.
3. Contact the people involved privately, explaining the violating behaviour and the consequences.
4. Apply measures under the rules, such as a warning, suspension or ban from participation.
5. Protect the reporter's identity, and do not reveal private information in public discussion.

**Solution**: Stop it quickly, preserve evidence, handle it in tiers under the code, and protect both the reporter and the community's safety.
:::

:::quiz[🧠 Quiz 10-1]
**1. What is the main purpose of `CONTRIBUTING.md`?**
- [x] Explaining environment setup, testing, submission and how to take part
- [ ] Replacing the licence terms
- [ ] Storing user passwords

> Explanation: A contribution guide lowers the information barrier for new contributors and reduces repeated explanations by maintainers.

**2. What must a code of conduct include to be enforceable?**
- [x] A real reporting channel and a handling process
- [ ] The project's advertising slogan
- [ ] Maintainers' private addresses

> Explanation: Without reporting and enforcement mechanisms, a code of conduct can hardly protect the community in practice.

**3. Which document usually guides how security vulnerabilities should be reported?**
- [x] `SECURITY.md`
- [ ] `CHANGELOG.md`
- [ ] `CODEOWNERS`

> Explanation: `SECURITY.md` explains private reporting and supported versions, avoiding vulnerabilities being publicly exploited first.

**4. Once a contribution guide is written, why check it regularly?**
- [x] Commands, versions and links can become outdated
- [ ] To increase the file size
- [ ] To confuse new contributors more

> Explanation: An outdated guide misleads contributors; it should be updated and verified as the project evolves.
:::

## 10-2 Issue and PR triage: labels, templates and automation

As a project grows, the number of issues and PRs exceeds what maintainers can read one by one. **Triage** means quickly judging each item's type, priority, status and owner, so important problems are handled first, problems with insufficient information get more data first, and unsuitable proposals receive a clear answer early.

Good triage usually covers four dimensions:

| Dimension | Examples |
| --- | --- |
| Type | `bug`, `enhancement`, `documentation`, `question` |
| Status | `needs-info`, `ready`, `blocked`, `duplicate` |
| Priority | `priority: high`, `priority: low` |
| Area | `area: api`, `area: ui`, `area: docs` |

Do not have too many labels. Every label should have a clear purpose and criteria for use; if two labels always appear together, consider merging them. If a label is never used for searching, assignment or automation, it can be deleted. Label names and colours should stay consistent, and be explained in the contribution guide or maintainer handbook.

**Issue templates** collect the necessary information right from the start. A bug report form usually asks for: version, operating system, steps to reproduce, expected behaviour, actual behaviour and error messages. A feature suggestion asks for: the use case, current workarounds, expected behaviour and scope of impact. Templates should not be too long; too many fields make users give up reporting. Advanced information can be optional, and a "questions and discussion" entry point can be provided so users who are unsure whether something is a bug can ask in Discussions first.

A **PR template** asks authors to explain the change, the reason, how it was tested and the risks. Common fields include:

```markdown
### 變更內容
### 相關 Issue
### 測試方式
### 風險與相容性
### AI 使用說明（如專案要求）
```

Automation can help with triage, but should be designed carefully:

- Automatically adding area labels based on the paths changed.
- Automatically requesting the corresponding reviewers based on `CODEOWNERS`.
- Commenting when CI fails, pointing out the failing check and how to view it.
- Reminding long-unanswered issues to add information first, then closing them under the policy.
- Linking duplicate issues to the main discussion thread, to avoid information scattering.
- Automatically closing related issues and updating milestones after a PR merges.

Automatic closing needs particular care. Users may not reply promptly because of holidays, time zones, or a problem that is hard to reproduce; closing directly makes people feel ignored. A better approach is to comment first explaining what information is needed, allow a reasonable deadline, permit reopening, and clearly mark the reason for closing. Automation assists maintainers; it does not replace communication.

The triage rhythm should also be public. For example, maintainers handle new issues on a fixed day each week, security problems come first, and feature suggestions are assessed together during version planning. A public rhythm manages expectations and reduces chasing and misunderstandings. Valuable proposals that cannot be handled for now can be marked `help wanted` or `good first issue`, but the scope must be clear and someone must be able to answer questions; marking them and then never responding only drains contributors' enthusiasm.

:::tip[💡 Tip]
Write a one-sentence definition and usage occasion for each label, and regularly clean up unused labels. The simpler the label system, the faster triage goes and the easier automation rules are to maintain.
:::

:::warning[⚠️ Common mistakes]
Marking every issue as high priority, or creating dozens of labels nobody understands. When everything is important, nothing has priority, and labels lose their triage value.
:::

:::example[📝 Example 1: Triaging an issue]
**Problem**: A new issue is titled "doesn't work", and contains only a screenshot, with no version or steps to reproduce. How should maintainers triage it?

**Steps**:

1. First judge that the type is unclear, and temporarily mark it `needs-info`.
2. Politely reply asking for the missing information: version, environment, steps to reproduce, expected and actual behaviour.
3. Link to the bug report template or an example to help the reporter fill things in.
4. Once the information arrives, classify it as bug, question or documentation, and set a priority.

**Solution**: Mark it as needing information and ask specific questions first; classify and prioritise it properly once the details are complete.
:::

:::example[📝 Example 2: Designing automation rules]
**Problem**: A project wants to reduce manual labelling work. Which automation should be introduced first?

**Steps**:

1. Automatically add `area:` labels based on the paths a PR changes.
2. Automatically request reviewers based on `CODEOWNERS`.
3. When CI fails, comment automatically with a link to the failure log and how to rerun.
4. For long-unanswered issues, send a reminder first, then handle them under the public policy.
5. After introducing automation, watch the mislabelling rate and adjust the rules rather than automating every decision at once.

**Solution**: Automate low-risk, predictable work first; keep human confirmation for judgements involving closing and priority.
:::

:::quiz[🧠 Quiz 10-2]
**1. What is the main purpose of issue triage?**
- [x] Judging type, priority, status and owner so work is handled in an orderly way
- [ ] Making the issue count look smaller
- [ ] Replacing all maintainer communication

> Explanation: Triage helps important problems get handled first, and problems with insufficient information get more data first.

**2. What should a bug report template collect most?**
- [x] Version, environment, steps to reproduce, expected and actual behaviour
- [ ] The reporter's password
- [ ] The project's star count

> Explanation: Reproducible information is the foundation for fixing a bug, and templates should collect it from the start.

**3. Which label design is better?**
- [x] A moderate number, clearly defined, usable for searching and automation
- [ ] A dedicated label for every issue
- [ ] Marking every issue high priority

> Explanation: Labels should serve triage decisions; too many, or abused labels, reduce their value.

**4. Before automatically closing a long-unanswered issue, what should happen first?**
- [x] Explain what information needs adding, allow a deadline, and permit reopening
- [ ] Delete the issue directly
- [ ] Block the reporter

> Explanation: Automation should preserve room for communication and appeal, to avoid harming users by mistake.
:::

## 10-3 Version policy, support scope and deprecation announcements

One of users' biggest concerns is: "Will this version still get bug fixes? Will upgrading break things? When will the old feature be removed?" A clear **version policy** answers these questions, and also protects maintainers from being flooded with unlimited support demands.

Many projects use **Semantic Versioning**, in the format `MAJOR.MINOR.PATCH`:

| Part | When it increases | Examples |
| --- | --- | --- |
| MAJOR | Incompatible API changes | Removing an old function, changing a return format |
| MINOR | Backward-compatible new features | Adding an optional parameter, adding a command |
| PATCH | Backward-compatible bug fixes | Fixing a crash, correcting a documentation error |

Semantic Versioning is a communication tool, not magic. If a project is still in the `0.x` stage, its API may be less stable, and the documentation should say so explicitly. Even with Semantic Versioning, you must explain which interfaces are public API and which are internal implementation; otherwise users cannot judge whether a change is compatible.

The **support scope** should be written down concretely:

- Which versions still receive security fixes and bug fixes.
- Each major version's support period or end condition.
- Supported operating systems, language versions and dependency versions.
- The reporting and fixing process for security vulnerabilities.
- How users on unsupported versions should upgrade.

For example, a policy might say: "The latest major version receives features and fixes; the previous major version receives security fixes only, supported until six months after the next major version is released." Specific periods should be decided by the project's capacity; do not promise long-term support you cannot sustain.

**Deprecation** is the transition period before a feature is removed. A good deprecation process includes:

1. Announcing the reason for deprecation and the alternative in the documentation and release notes.
2. Emitting deprecation warnings in code, pointing to the replacement API and the planned removal version.
3. Providing a migration guide and examples, and an automated migration tool where necessary.
4. Allowing enough time for users to adjust within a normal upgrade rhythm.
5. Removing it in a major version, and clearly marking the breaking change in the changelog.

Do not quietly remove public features in a minor version, and do not let deprecation warnings exist indefinitely without ever removing the feature. The former breaks trust; the latter adds maintenance burden. A deprecation announcement should answer four things: what will be removed, why, what to use instead, and when it will be removed.

Releases should also include a **changelog**. Good release notes are not just a list of commits; they should be organised into new features, fixes, breaking changes, deprecation announcements and upgrade notes. Changes that affect users belong in a prominent place, linked to migration documentation. An automatically generated commit list can serve as a draft, but maintainers should add the impact and recommended actions.

Security fixes need special handling. Confirm and fix through private channels first, then coordinate the disclosure timing, affected versions and upgrade method. Do not publish exploitable details before the fix is released, and do not hide the scope of impact after release. A clear security advisory helps users quickly judge whether they need to upgrade immediately.

:::tip[💡 Tip]
Put a supported-versions table in `SECURITY.md` and the README, listing versions, support status and end dates. Users can judge for themselves, and maintainers do not have to answer repeatedly.
:::

:::warning[⚠️ Common mistakes]
Promising that "all old versions will be supported forever". With limited capacity, unlimited promises eventually lead to declining quality and maintainer burnout; set a sustainable support scope and announce it in advance.
:::

:::example[📝 Example 1: Judging how the version number increases]
**Problem**: A project is currently at version `2.3.1`. The new release adds a backward-compatible optional parameter and fixes a crash. What should the next version be?

**Steps**:

1. Adding a backward-compatible feature is a MINOR increase.
2. Fixing a crash is a PATCH, but when released together with a new feature, the higher level takes precedence.
3. When MINOR increases, PATCH resets to zero.

**Solution**: `2.4.0`.
:::

:::example[📝 Example 2: Writing a deprecation announcement]
**Problem**: A project plans to remove `load_old_config()` in `3.0.0`, replacing it with `load_config()`. Write the key points of the announcement.

**Steps**:

1. State the API being removed and the planned version: `load_old_config()` will be removed in `3.0.0`.
2. State the reason: the old format is no longer supported and is costly to maintain.
3. Provide the alternative and a migration example: switch to `load_config()` and adjust the parameters.
4. Explain the transition arrangements: deprecation warnings during the `2.x` period, with a migration guide kept in the documentation.

**Solution**: The announcement must include what is being removed, the reason, the alternative, a migration example and the removal version.
:::

:::quiz[🧠 Quiz 10-3]
**1. In Semantic Versioning, when does MAJOR increase?**
- [x] When there is an incompatible public API change
- [ ] When fixing a documentation typo
- [ ] When adding a backward-compatible feature

> Explanation: MAJOR signals a breaking change; MINOR is a compatible new feature, and PATCH is a compatible fix.

**2. What should a support policy spell out?**
- [x] Supported versions, periods, environment scope and how to upgrade
- [ ] Maintainers' private schedules
- [ ] That all old versions are supported forever

> Explanation: A concrete support scope manages user expectations and protects maintainer capacity.

**3. What should a good deprecation announcement include?**
- [x] What is being removed, the reason, the alternative and the removal time
- [ ] Just writing "being removed soon"
- [ ] Notifying users only after removal

> Explanation: Users need enough information and time to complete the migration.

**4. Before a security fix is released, what should be avoided?**
- [x] Publishing exploitable details
- [ ] Confirming and fixing it privately
- [ ] Preparing upgrade instructions

> Explanation: Fix first and coordinate disclosure, to avoid the vulnerability being exploited before the fix.
:::

## 10-4 Long-term maintenance: preventing burnout, handover and archiving

Open-source maintenance is often long-term, unpaid work with fuzzy boundaries. Issues, PRs, discussions, security reports and community conflicts can appear at any time. If maintainers treat "reply at any time, accept every request, support every version" as their responsibility, burnout is only a matter of time. The first step in **sustainable maintenance** is acknowledging limited capacity, and writing the boundaries into project policy.

Practical ways to prevent burnout include:

- Publishing a response rhythm, for example triaging in a fixed weekly slot, without promising instant replies.
- Defining the project scope clearly, and being willing to decline features and support requests beyond its goals.
- Turning repeated questions into documentation, templates and automated replies, reducing repetitive labour.
- Setting supported-version and deprecation policies, to avoid maintaining old versions indefinitely.
- Developing co-maintainers to share review, triage and release work.
- Taking regular breaks, and announcing a pause or cover arrangements during breaks.
- Using staged policies such as "pausing new features" or "security fixes only".

When declining a request, be clear and polite, and explain the reason. For example: "Thanks for the suggestion. This feature is beyond the project's current scope and would add long-term maintenance cost, so we are not accepting it for now. If there is a separate plugin solution, you are welcome to share it." A clear refusal respects contributors more than long silence, and stops them investing more time.

**Developing a successor** should start while the current maintainers can still take part. Handover is not just granting repository permissions; it also includes:

1. The release process, version policy and automation settings.
2. Management of the package registry, website, domain and community accounts.
3. Security reporting channels and handling records.
4. Important design decisions, known issues and technical debt.
5. Code of conduct enforcement and community communication experience.
6. Licensing, trademark and financial arrangements.

Permissions should follow the principle of least privilege, and key assets should be held by an organisation account rather than a personal account. Important operations such as releasing, deleting the repository and transferring ownership should have a backup person responsible and a confirmation process. During handover, let the new maintainer join triage and review first, then gradually take over releases, and finally announce the role change publicly.

If a project has fulfilled its mission, been replaced by an alternative, or gone unmaintained for a long time, **archiving** is the responsible choice. Before archiving, you should:

- Announce the reason for archiving, the date and alternatives at the top of the README.
- Explain the last supported version and the security-fix status.
- Close or tidy up outstanding issues and PRs, so users do not mistakenly think it is still maintained.
- Keep the code and documentation readable, for learning, forking and migration.
- If someone is willing to take over, assess transferring ownership or recommending an active fork.
- Mark it deprecated in the package registry, and link to the alternative project.

Archiving is not failure. Honestly announcing a project's status protects users better than a repository that looks active but where nobody responds. Users can plan migration early, and contributors will not invest time in PRs nobody will review.

The goal of long-term maintenance is not to keep the same project going forever, but to make sure users, contributors and maintainers all know the current situation and the next step. Clear rules, a stable rhythm, and timely handover or archiving are all ways of being responsible to the community.

:::tip[💡 Tip]
Create a maintainer handbook recording release steps, an account inventory, common questions and emergency contacts. The handbook should live somewhere the organisation can access, not only in one maintainer's private notes.
:::

:::warning[⚠️ Common mistakes]
Waiting until maintainers are completely burned out before looking for a successor. By then, knowledge, permissions and community trust are all hard to hand over smoothly; develop co-maintainers while the project is still healthy.
:::

:::example[📝 Example 1: Setting maintenance boundaries]
**Problem**: A maintainer is chased daily for issue replies and is gradually burning out. The project has no public response rhythm. How can this be improved?

**Steps**:

1. Assess how much time can be committed, and set fixed triage slots.
2. Announce the response rhythm and priorities in the README and contribution guide.
3. Turn common questions into documentation and templates, reducing repeated replies.
4. Invite co-maintainers to share triage and review.
5. Clearly decline out-of-scope requests instead of leaving them hanging indefinitely.

**Solution**: Publish the rhythm, document repetitive work, share maintenance responsibility, and explicitly decline out-of-scope requests.
:::

:::example[📝 Example 2: Deciding to archive a project]
**Problem**: A tool has been replaced by an official feature, has had no new release for two years, and its issues go unanswered, but users still download it. How should the maintainer handle this?

**Steps**:

1. Confirm whether anyone is willing to take over, or whether an active fork already exists.
2. If nobody will take over, announce the archiving date, reason and alternatives.
3. Mark the lack of maintenance and the security support status in the README and package registry.
4. Tidy up outstanding issues and PRs, keeping the code available for learning and migration.
5. Provide a migration guide to help users move to the alternative tool.

**Solution**: Honestly announce and archive it, providing alternative and migration information so users do not misjudge its maintenance status.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is an effective way to prevent maintainer burnout?**
- [x] Publishing a response rhythm, setting scope, and sharing maintenance work
- [ ] Promising to reply to every request at any time
- [ ] Supporting every historical version

> Explanation: Clear boundaries and shared work make maintenance sustainable.

**2. When handing over a project, besides repository permissions, what else should be handed over?**
- [x] The release process, security reporting, account assets and design decisions
- [ ] Maintainers' private passwords
- [ ] Users' personal data

> Explanation: A complete handover includes processes, assets and knowledge, and should use organisation accounts and least privilege.

**3. When a project has long been unmaintained, what is the responsible approach?**
- [x] Announce its status, provide alternatives, and archive it if necessary
- [ ] Pretend it is still actively maintained
- [ ] Delete all the code and documentation

> Explanation: Honest announcement helps users plan migration, and keeping the code has learning and forking value.

**4. When declining a feature request beyond the project scope, how should you reply?**
- [x] Clearly and politely explain the reason and possible alternatives
- [ ] Do not reply for a long time
- [ ] Mock the person who suggested it

> Explanation: A clear refusal respects contributors' time and maintains the project scope.
:::

:::try[🧪 Try it]
1. Check whether an open-source project has `README`, `LICENSE`, `CONTRIBUTING`, `CODE_OF_CONDUCT` and `SECURITY` documents, and record what is missing.
2. Design no more than six issue labels for an imaginary project, covering type, status and priority, and write a definition for each label.
3. Draft a bug report template including version, environment, steps to reproduce, and expected and actual behaviour.
4. Write a supported-versions table for a project, listing support status, end conditions and how to upgrade.
5. Draft a deprecation announcement including what is being removed, the reason, the alternative and the removal version.
:::

:::challenge[🔥 Challenge]
1. Write a maintainer handbook outline for an imaginary project, covering triage, review, releases, security reporting, handover and archiving processes.
2. Design a set of automated triage rules, explaining which work can be automated, which must be judged by a person, and how to avoid closing issues by mistake.
3. Compare the applicable conditions and risks of three options: "keep maintaining it", "transfer it to a new maintainer", and "archive it and recommend an alternative".
:::

:::key[🔑 Key terms]
**Contribution guide**: the `CONTRIBUTING.md` explaining environment setup, testing and how to submit. **Code of conduct**: the document governing community interaction, reporting and enforcement. **Triage**: judging issues' and PRs' type, priority, status and owner. **Label**: an issue/PR marker used for classification, searching and automation. **Issue template**: a form guiding reporters to provide the necessary information. **PR template**: a format requiring authors to explain changes, testing and risks. **`CODEOWNERS`**: settings specifying who is responsible for reviewing files or directories. **Semantic Versioning**: a version format using MAJOR, MINOR and PATCH to express compatibility. **Deprecation**: the announcement and transition period before a feature is removed. **Support scope**: the versions, environments and period a project commits to fixing. **Handover**: transferring permissions, processes, assets and knowledge to a new maintainer. **Archiving**: setting a repository read-only and announcing it is no longer maintained.
:::

:::exam[🏆 Chapter 10 exam]
**1. What is the most important role of a contribution guide?**
- [x] Letting new contributors know how to set up, test and submit
- [ ] Replacing the licence terms
- [ ] Increasing the number of files in the repository

> Explanation: A clear guide lowers the barrier to taking part and reduces repeated explanations by maintainers.

**2. If a code of conduct has no reporting channel, what problem arises?**
- [x] The rules are hard to enforce, and community trust falls
- [ ] The code runs more slowly
- [ ] The version number cannot increase

> Explanation: A code of conduct needs real contact details and a handling process to be effective.

**3. What should `SECURITY.md` explain?**
- [x] How to report security vulnerabilities privately, and supported versions
- [ ] The project's advertising copy
- [ ] The format of user passwords

> Explanation: A security document guides researchers to report privately, avoiding vulnerabilities being made public first.

**4. During issue triage, how should a problem with insufficient information be handled first?**
- [x] Mark it as needing information and ask specifically what is missing
- [ ] Delete it directly
- [ ] Mark it highest priority

> Explanation: Only after version, environment and steps to reproduce are filled in can it be classified correctly.

**5. Which automation is more suitable to introduce first?**
- [x] Labelling by paths changed, and requesting review via `CODEOWNERS`
- [ ] Automatically rejecting all new contributors
- [ ] Deleting issues without notice

> Explanation: Low-risk, predictable work suits automation; judgement-based work keeps human confirmation.

**6. Semantic Versioning `2.3.1` gains a compatible feature. What does it become?**
- [x] `2.4.0`
- [ ] `3.0.0`
- [ ] `2.3.2`

> Explanation: A compatible new feature increases MINOR, and PATCH resets to zero.

**7. What must a deprecation announcement include?**
- [x] What is being removed, the reason, the alternative and the timing
- [ ] Just writing "being removed soon"
- [ ] An announcement added only after removal

> Explanation: A complete announcement lets users plan their migration.

**8. Why can a support policy not promise unlimited support?**
- [x] Capacity is limited, and unlimited promises lower quality and cause burnout
- [ ] Users do not like support
- [ ] GitHub forbids supporting old versions

> Explanation: A sustainable support scope is more responsible than a promise that cannot be kept.

**9. When handing over maintenance, what should most be avoided?**
- [x] Giving only repository permissions, without handing over processes, assets and knowledge
- [ ] Announcing the role change
- [ ] Letting the new maintainer join review first

> Explanation: A complete handover includes releases, security, accounts and decision records.

**10. A project is no longer maintained and an alternative exists. What should be done?**
- [x] Announce its status, provide migration information, and archive it if necessary
- [ ] Pretend it is still maintained
- [ ] Delete the code so users cannot migrate

> Explanation: Honest announcement and archiving protect users and preserve the code's value.
:::
