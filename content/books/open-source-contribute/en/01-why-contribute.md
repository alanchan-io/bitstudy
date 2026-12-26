---
title: 'Why Contribute to Open Source'
order: 1
level: 2
minutes: 20
summary: 'Understand open source through licences and community structure, separate real benefits from unrealistic expectations, survey ways to contribute beyond writing code, and follow a first-week checklist that sets you up for your first Pull Request.'
---

:::note[📌 Chapter Overview]
Many people use open-source software every day without ever imagining they could become contributors. This chapter first shows that open source is more than "public code": it is a collaborative community built from licences, documentation, issues and review. Then it honestly examines what you can gain and what you should not expect, surveys contribution paths that do not involve writing code, and finishes with a first-week checklist you can actually follow.
:::

## 1-1 What Is Open Source: A Community Beyond the Code

**Open source** refers to software whose source code is public and released under a licence that meets the Open Source Definition, allowing anyone to use, study, modify and redistribute it. It is not the same as "you can see the code online": some projects put their code in a public repository while their licence restricts commercial use or modification. Such **source-available** software does not meet the definition of open source. The decisive factor is the **licence**, not whether the software is free or which platform hosts it.

The most common misconception among beginners is to picture open source as "some expert wrote a program and posted it online for everyone to download." A real open-source project is more like a continuously running public workshop: **maintainers** steer the direction and merge changes, **contributors** fix a piece of code, improve a sentence of documentation or report a problem, and users raise needs and feedback in the issue tracker. Code is only one of the workshop's outputs; licences, documentation, discussion, review and a code of conduct are what keep it running over the long term.

The table below summarises the main parts of a typical open-source project and where a newcomer can start with each:

| Component | Common file or location | Role | Where a beginner can jump in |
| --- | --- | --- | --- |
| Source code | `src/`, `lib/` | Core implementation of features | Fix small bugs, add tests |
| Licence | `LICENSE`, `COPYING` | Defines rights and obligations for use, modification and distribution | Read it to confirm the terms for use and contribution |
| Getting-started docs | `README.md`, `docs/` | Explains what the project does and how to install it | Fix typos, add examples or translate |
| Contribution guide | `CONTRIBUTING.md` | Sets up the environment, style and submission workflow | Follow it and report anything unclear |
| Issue tracker | Issues | Records bugs, requests and discussion | Report problems, add reproduction steps, answer questions |
| Code review | Pull Requests | Proposes changes for discussion and verification | Submit a small change and learn from review comments |
| Code of conduct | `CODE_OF_CONDUCT.md` | Sets the baseline for communication and interaction | Follow it and help keep the community welcoming |
| Automated checks | CI configuration, test scripts | Validates every change automatically | Understand why a check failed, fix it and resubmit |

The licence is the foundation of open source, so it is worth forming a basic picture before you start editing. In practice you will mostly meet two broad families: **permissive licences**, which only require preserving notices, and **Copyleft** licences, which require derivative works to stay under the same open terms.

| Licence | Family | Main permissions | Main obligations | Common examples |
| --- | --- | --- | --- | --- |
| MIT | Permissive | Commercial use, modification, closed-source redistribution | Preserve copyright and licence notice | React, Vue |
| Apache-2.0 | Permissive (with patent grant) | Commercial use, modification, closed-source redistribution | Preserve notices, state changes, include NOTICE | Kubernetes |
| BSD-3-Clause | Permissive | Commercial use, modification, redistribution | Preserve notices, no endorsement by original authors | Go standard library |
| GPL-3.0 | Strong Copyleft | Use, study, modify, distribute | Distribute derivatives under the same licence | GIMP |
| MPL-2.0 | File-level Copyleft | Combine with private code | Release modified files under MPL | Firefox |

After cloning a project, spend a few minutes reading its "entry files" before rushing to edit code. The commands below download the repository, list the root directory, and show the licence and contribution guide:

```bash
git clone https://github.com/<owner>/<repo>.git
cd <repo>
ls -a
head -n 20 LICENSE
cat CONTRIBUTING.md CODE_OF_CONDUCT.md
```

Once you have read these files, you can usually answer three key questions: What kind of contributions does this project accept? How should changes be submitted? What rules apply when discussing? Getting these three things straight makes every later step much smoother.

:::tip[💡 Tip]
When you enter a new project, read `README.md` and `CONTRIBUTING.md` first, then look at a few recently merged Pull Requests. The README tells you what the project does, CONTRIBUTING tells you the rules, and merged PRs show what an accepted change actually looks like — more intuitive than any theory.
:::

:::warning[⚠️ Common mistakes]
Do not assume that "the code is public" means you can use or rewrite it freely. Different licences impose completely different obligations; copying code from a Copyleft project into a closed-source commercial product may violate the licence. Also, an open-source repository is not a private support desk: check the project's contribution norms before pitching in.
:::

:::example[📝 Example 1: Is this really an open-source project?]
**Question**: Ana finds a project whose source code sits in a public repository and can be downloaded for free, but its `LICENSE` says "for personal, non-commercial use only; no modification allowed." Is it open source? How should she judge?

**Steps**:

1. Return to the definition: besides public source code, the software must allow use, study, modification and redistribution, with those freedoms guaranteed by an open licence.
2. Inspect the licence: it explicitly forbids commercial use and modification, removing two core freedoms.
3. Match it to a category: this is **source-available**, not open source.
4. Conclude: always go by the licence for both use and contribution; visible code alone is not enough.

**Answer**: No. Open status depends on whether the licence guarantees the freedoms to use, modify and redistribute, not on whether the code is public or free. Restricting commercial use and modification makes this proprietary, source-available software. If Ana wants to help, she should first check whether the licence permits contributions, or pick a project with a clear open licence instead.
:::

:::example[📝 Example 2: Drawing a community map for a new project]
**Question**: Hua wants to join an open-source project he has never touched and does not know where to begin. List the three categories of files he should read after cloning, and say what question each answers.

**Steps**:

1. Read `README.md` first: the project's purpose, installation and main terminology, to judge whether he can follow it.
2. Read `LICENSE` next: the licence type and the obligations involved in using or rewriting the code.
3. Read `CONTRIBUTING.md` and `CODE_OF_CONDUCT.md`: the former covers setup, tests and submission; the latter covers interaction rules.
4. Finally skim one or two merged Pull Requests to compare against the actual workflow.

**Answer**: Read README in order (what it does, how to run it), LICENSE (what is and is not allowed), then CONTRIBUTING and CODE_OF_CONDUCT (how to contribute and how to interact). Together these files form a project's community map and give a newcomer the right expectations before making a change.
:::

:::quiz[🧠 Quiz 1-1]
**1. What is the decisive criterion for whether a project is open source?**
- [x] Whether its licence guarantees the freedoms to use, modify and redistribute
- [ ] Whether the source code is freely viewable online
- [ ] Whether the project is hosted on GitHub

> Explanation: Public visibility and free availability do not equal open source; only an open licence guarantees the rights to modify and redistribute.

**2. Which of the following is NOT part of the "community beyond the code" of an open-source project?**
- [x] Only the original author may merge changes; outside participation is not accepted
- [ ] Issue tracking and discussion
- [ ] A contribution guide and code of conduct

> Explanation: Open source thrives on public collaboration; issues, guides, review and a code of conduct keep the community working. Closed single-person decision-making is not typical of an open-source community.

**3. What is the core difference between MIT and GPL-3.0?**
- [x] GPL-3.0 requires derivative works to keep the same licence, while MIT only requires preserving the notice
- [ ] MIT forbids commercial use while GPL-3.0 allows it
- [ ] There is no difference at all

> Explanation: MIT is permissive with light obligations; GPL-3.0 is strong Copyleft, requiring derivatives to use the same licence. Both allow commercial use.
:::

## 1-2 Benefits and Realistic Expectations

Before investing time in open source, it is worth asking honestly: "What will I get?" and "What should I not expect?" Many people's first frustration is not that the technology is too hard, but that expectations and reality are far apart. Adjusting your mindset first keeps you from giving up after two weeks.

The most tangible reward is **practising engineering habits in a real project**. You will encounter branches, commit messages, code review, automated tests and continuous integration — collaboration workflows that are hard to experience in a solo practice project. Next comes a **publicly verifiable record of work**: a merged Pull Request, a test or a documentation section you added are concrete, traceable outputs that say more than writing "familiar with Git" on a résumé. You can also give back to the tools you use every day, learn from experienced maintainers, and gradually build trust and relationships with strangers through collaboration.

Rewards take time to develop, though. Here are the expectations beginners most often hold, alongside what usually happens:

| Common expectation | Reality | Recommended mindset |
| --- | --- | --- |
| My first PR should solve a big problem | Small fixes, typos and tests are the easiest to merge | Get the workflow working first, then scale up |
| Maintainers will reply immediately | Most maintainers are volunteers; replies may take days or longer | Be patient; do not nag |
| Every PR will be merged | Requests for changes or closures are completely normal | Treat review as learning, not rejection |
| Contributing is a quick way to earn money | Most contributions are unpaid; the return is experience and reputation | Start from learning and giving back |
| You must be an expert to contribute | Beginner-friendly issues exist precisely for newcomers | Basic Git and programming are enough to start |
| One PR should deliver a whole feature | The larger the change, the harder to review and the more likely conflicts | Split it into small changes and submit them one by one |

Seen over time, the benefits also arrive in stages. Week one is mostly "understanding the workflow and setting up the environment"; the first merged PR brings the confidence of "I really did it"; only after several contributions do technical depth, community ties and career rewards begin to appear.

| Stage | Typical effort | Reasonable reward |
| --- | --- | --- |
| Week 1 | 30 minutes a day reading docs and setting up | Understand the project structure and contribution flow |
| First PR | A few hours to a day or two | Get familiar with branches, tests and review interaction |
| Steady participation | A fixed slot each week | Build trust and take on more complex issues |
| Long-term involvement | Months or more | A portfolio, network and technical reputation |

:::tip[💡 Tip]
Set yourself an initial goal that is "too small to fail", such as "this week I only set up the environment" or "I only submit a typo-fix PR". That first success generates the momentum to keep going, and is far more practical than aiming at a big feature from day one.
:::

:::warning[⚠️ Common mistakes]
Do not treat open source as free customer support or a job-seeking shortcut: nagging in issues, asking maintainers to debug your setup, or sending repeated follow-ups three days after submitting will wear down community patience. Another common mistake is one huge PR touching dozens of files — the larger the diff, the slower the review and the more likely it is to sit untouched.
:::

:::example[📝 Example 1: Correcting an unrealistic expectation]
**Question**: Mei plans to submit a PR this week that "refactors an entire module" and expects the maintainer to merge it within two days. Point out the risks and rewrite the plan realistically.

**Steps**:

1. Assess scope: refactoring a whole module touches many files, costs a lot to review and test, and is easy for a newcomer to get wrong.
2. Assess timing: maintainers are mostly volunteers, so a two-day reply cannot be guaranteed; nagging hurts your case.
3. Narrow the scope: pick a small bug or documentation problem related to that module and change only the necessary lines.
4. Adjust the goal: aim to "complete one full submission-and-review cycle" and leave room for waiting.

**Answer**: Change it to "pick a `good first issue` related to that module this week, make the smallest possible fix with a matching test, wait patiently for feedback, and address review comments one by one." Building collaboration confidence first and taking on larger refactors later gives you a much higher success rate.
:::

:::example[📝 Example 2: Setting a reasonable first-month goal]
**Question**: Gang can only spare 30 minutes a day and wants a first-month open-source plan that balances learning with reality. Give him a schedule.

**Steps**:

1. Week 1: Set up Git and accounts, pick one project, read README, CONTRIBUTING and the licence.
2. Week 2: Run the project locally, understand a beginner issue and introduce yourself briefly on it.
3. Week 3: Make the first small change (docs or code), run the tests and open a PR.
4. Week 4: Revise according to review comments until it is merged or reaches a clear conclusion, and note down the workflow you learned.

**Answer**: Keep the rhythm of "30 minutes a day, one small deliverable per week". The first-month goal is to complete one full loop from claiming an issue to merging it — not to master every tool or fix three big problems. This pace is sustainable and builds positive feedback most reliably.
:::

:::quiz[🧠 Quiz 1-2]
**1. What is the most practical first goal for a first-time contributor?**
- [x] Make one small change and walk through the branch, test and PR workflow
- [ ] Refactor an entire core module in one go
- [ ] Ask the maintainer to guarantee a merge within three days

> Explanation: Getting the collaboration workflow running smoothly builds confidence more effectively than chasing size, and passes review more easily.

**2. What is the appropriate response when a Pull Request gets no reply for a while?**
- [x] Understand that maintainers are mostly volunteers, wait patiently, and politely add information if needed
- [ ] Repost urgent follow-ups across many issues every day
- [ ] Close the PR immediately and criticise the project for being inactive

> Explanation: Maintenance is voluntary and reply times are not guaranteed; repeated nagging or emotional reactions only damage the working relationship.

**3. Which is a realistic benefit of contributing to open source?**
- [x] Practising collaboration workflows in a real project and building a publicly verifiable record of contributions
- [ ] Receiving a fixed stipend for every submission
- [ ] Never having to write tests again

> Explanation: A verifiable body of work and collaboration experience are real gains; most contributions are unpaid and do not remove the need for tests.
:::

## 1-3 Many Ways to Contribute: It Is Not Just Code

When people hear "contributing to open source", many picture someone hunched over a keyboard writing code and opening Pull Requests. Developers are only one part of the picture: a project becomes genuinely usable thanks to documentation, translation, bug reports, answering questions, design and community stewardship. Even if you are not yet fluent in the project's language or have no time to build features, there are many badly needed contribution paths with friendlier entry barriers.

Start with the most underrated kinds: **documentation** determines whether a newcomer can get the project running in ten minutes; **translation and localisation** let speakers of other languages understand the instructions; **issue reports** turn "I am stuck here" into clues a maintainer can reproduce and locate; **triage and answering questions** filter out duplicates and point existing answers to new askers. These tasks do not produce an obvious code diff, yet they directly shape the user experience and the maintainer's efficiency.

| Form | Concrete actions | Good for | How it is usually accepted |
| --- | --- | --- | --- |
| Code | Fix bugs, add features, add tests | People familiar with the stack | PR passes tests and review |
| Documentation | Fix typos, add examples, clarify instructions | Careful, clear writers | Docs PR reviewed and merged |
| Translation | Translate README, tutorials, UI strings | Bilingual speakers | Translation PR proofread and merged |
| Issue reporting | Submit reproducible bugs and use cases | All users | Issue labelled, confirmed or fixed |
| Reproduction & verification | Test in other environments and add details | People willing to verify | Key clues posted on the issue |
| Q&A & triage | Answer questions, mark duplicate issues | People who know the project's behaviour | Questions get resolved |
| Design & examples | Provide screenshots, diagrams, sample projects | Design or teaching skills | Assets adopted into docs |
| Community support | Moderate discussions, write beginner guides | Good communicators | Healthier community and retention |

Non-code contributions also need verifiable quality. Take bug reporting: "it doesn't work" is nearly useless, while a report with reproduction steps, expected versus actual results and version numbers can save a maintainer hours. Many communities provide an issue template so the information arrives complete the first time:

```md
### Summary
A short, specific description of the problem.

### Steps to reproduce
1. Open the project page.
2. Run the documented command.
3. Observe the error.

### Expected behavior
What should happen.

### Actual behavior
What happens instead, including the exact error message.

### Environment
OS, runtime version, and project version.
```

The principle behind this template is "give the other person enough to act without asking follow-up questions." The same principle applies to documentation PRs: instead of merely saying "this is wrong", send the fix and explain in the description which line changed and why the new wording is more accurate.

:::tip[💡 Tip]
To find your first entry point, start with an inconvenience you have personally hit: which installation step confused you, which error message lacked an explanation, which example failed to run. Fixing it or reporting it clearly is a valuable contribution, and you understand its context better than anyone.
:::

:::warning[⚠️ Common mistakes]
Before opening an issue, search for existing reports to avoid duplicates; do not use the issue tracker as a personal help desk or a place to vent. Documentation and translation changes should follow the project's style and terminology too — avoid mixing in unrelated large rewrites, which make review difficult.
:::

:::example[📝 Example 1: Turning a vague complaint into an actionable report]
**Question**: Ana wrote only "verification keeps failing, why doesn't this work?" in an issue. Rewrite it using the template so a maintainer can act on it.

**Steps**:

1. Summary: state in one sentence which feature failed under which operation.
2. Reproduction steps: give a numbered sequence someone else can follow reliably.
3. Expected vs actual: state what should happen and what happened instead, with the full error message.
4. Environment: add OS, runtime and project version, and check for duplicate issues first.

**Answer**: "Summary: verification fails when running `npm test` on macOS. Steps to reproduce: 1. clone the repository; 2. run `npm install`; 3. run `npm test`. Expected: all tests pass. Actual: the third test throws `AssertionError: expected 200 to be 404`, full stack trace below. Environment: macOS 14, Node.js 20.11, project v1.2.0; searched and found no duplicate issue." With complete information, the maintainer can start right away.
:::

:::example[📝 Example 2: Planning a contribution path for a non-coder]
**Question**: Hua is good at writing and Chinese–English translation, but cannot yet code for this project. Suggest three feasible, reasonable-barrier contribution paths.

**Steps**:

1. Documentation: find outdated or confusing passages in the README and send a text-only PR.
2. Translation: claim Traditional Chinese translation of UI strings or a tutorial, staying consistent with the project glossary.
3. Q&A & reporting: answer questions he can verify in the issue tracker, or add reproducible use cases.

**Answer**: Start with typos and clearer wording in docs (smallest diff, easiest merge), then take on translation tasks to build familiarity with the project, and gradually join Q&A and issue triage. None of these require writing feature code, yet they quickly make Hua a trusted community member.
:::

:::quiz[🧠 Quiz 1-3]
**1. Which of the following is a "non-code" contribution?**
- [x] Adding a missing installation step to the README
- [ ] Refactoring the core algorithm
- [ ] Adding a database migration

> Explanation: Documentation fixes are a typical and much-needed non-code contribution; the other two involve code or schema changes.

**2. What should a good bug report contain above all?**
- [x] Reproduction steps, expected behaviour, actual behaviour and environment versions
- [ ] Just "broken, fix it" to save time
- [ ] Emotional judgements about the maintainer

> Explanation: Reproducible steps and a clear expected-versus-actual comparison let maintainers locate the problem quickly; vague or emotional descriptions only add back-and-forth.

**3. What is the right first step before reporting an issue?**
- [x] Search for existing reports of the same problem
- [ ] Open a new issue immediately and let maintainers sort it out
- [ ] Post a public complaint in the community first

> Explanation: Searching avoids duplicate tickets, saves everyone's time and shows respect for the project's existing record.
:::

## 1-4 Your First-Week Checklist

Once you know "why" you want to contribute, turn it into concrete action. The goal of week one is not to submit code right away, but to **get your tools, accounts and basic understanding in place**, so your attention can go to solving problems instead of fighting setup. Rather than trying to do everything, check items off one by one against a list.

On day one, decide your scope: pick one or two projects you actually use or care about, create an account and finish the basic setup. Then configure Git identity and the default branch, and verify your command-line tools work; if you plan to use GitHub CLI, sign in at the same time. After that, clone the project, read its entry files and try running it according to the README. By the weekend, pick an issue labelled `good first issue`, understand what it asks for and introduce yourself briefly in the comments to set up your first real change in week two.

| Day | Task | Done when | Suggested time |
| --- | --- | --- | --- |
| Day 1 | Pick 1–2 projects, create accounts | Project names and motivation written down | 30 min |
| Day 2 | Set up Git and CLI tools | `git config --list` shows the right name and email | 30 min |
| Day 3 | Read README, LICENSE, CONTRIBUTING | You can state the project's purpose and submission flow in one sentence | 30 min |
| Day 4 | Clone and start locally | It runs and you execute a test once | 45 min |
| Day 5 | Browse issues and merged PRs | You shortlist 2 interesting `good first issue` items | 30 min |
| Day 6 | Introduce yourself and ask on an issue | Politely state your interest and homework done | 20 min |
| Day 7 | Review and schedule | Decide the single issue to claim next week | 20 min |

Before you start, run the commands below to set up basic Git configuration and sign in to GitHub CLI (replace the placeholders with your own details):

```bash
git config --global user.name "Your Name"
git config --global user.email "you@example.com"
git config --global init.defaultBranch main
git config --global pull.rebase false
gh auth login
```

When finished, check each item in the table below to avoid having your first PR blocked by a basic environment problem:

| Check | How to verify | Common snag |
| --- | --- | --- |
| Identity | `git config --list` | Email differs from account; commits are not attributed |
| Account auth | `gh auth status` | Token lacks scope or has expired |
| Network & clone | `git remote -v` | Fork and upstream remotes mixed up |
| Local startup | Follow README install and test steps | Package version or runtime mismatch |
| Branch discipline | Never edit `main` directly | Changes land on the main branch and are hard to clean up |

:::tip[💡 Tip]
Putting "30 minutes a day" directly on your calendar works far better than writing "start contributing to open source this week". A fixed slot turns it into a habit, and completing six to seven items from this list in week one already puts you ahead of most people who only "want to try it someday".
:::

:::warning[⚠️ Common mistakes]
Never paste tokens, passwords or private keys into code or public issues; if one leaks, revoke and regenerate it immediately. Also, do not edit `main` directly before creating a branch and confirming how upstream sync works, and do not rush to open a PR before reading CONTRIBUTING.
:::

:::example[📝 Example 1: Building your own first-week calendar]
**Question**: Gang has 30 minutes on weekday evenings and 2 hours at the weekend, and wants to finish environment setup and project familiarisation in week one. Allocate the tasks for him.

**Steps**:

1. Five weekday evenings × 30 minutes: in order, choose a project, configure Git, read entry files, browse issues, introduce yourself.
2. First weekend hour: clone the project, install dependencies and run the tests.
3. Second weekend hour: read two merged PRs and pick a `good first issue` to claim next week.
4. Spend two minutes each evening ticking off the checklist and noting any blockers.

**Answer**: Use weekday evenings for Days 1–5 (documentation and setup), the first weekend hour for Day 6 (getting the project running) and the second hour for Day 7 (review and issue selection). The key is one clear small output every day, so even if you miss a day you can pick up the next without losing momentum.
:::

:::example[📝 Example 2: Checking whether your environment is ready]
**Question**: Mei followed the checklist but notices her commits do not appear in her contribution graph. List what she should check and the matching commands.

**Steps**:

1. Check Git identity: `git config user.name` and `git config user.email`, confirming they match her account.
2. Check remotes: `git remote -v`, confirming she pushed to her fork rather than upstream.
3. Check history: `git log --oneline -5`, and see whether the commit author email matches her account.
4. If the email differs, fix the last commit with `git commit --amend --reset-author`, or follow the project's convention.

**Answer**: The most common cause is `user.email` differing from the email bound to the GitHub account, so commits are not attributed. Check `git config user.email` first, then verify `git remote -v` points to her own fork, and correct the author information if needed. Sorting this out in week one saves a lot of trouble later.
:::

:::quiz[🧠 Quiz 1-4]
**1. What is the most reasonable top priority in week one?**
- [x] Finish accounts, Git and project familiarisation so the environment is in place
- [ ] Immediately submit a large feature PR
- [ ] Open an issue on every project you use

> Explanation: Remove environment and conceptual obstacles first so you can focus on real changes; trying to do too much tends to create blockers.

**2. Which setting best prevents commits from failing to be attributed to your account?**
- [x] `git config --global user.email` matches the email bound to your account
- [ ] Leave the email blank
- [ ] Use a different display name on every commit

> Explanation: GitHub attributes contributions by the email in each commit; matching your account email ensures your record appears correctly.

**3. Which practice regarding tokens and private keys is correct?**
- [x] Never paste them into code or public issues; revoke and reissue immediately if a leak is suspected
- [ ] Put one in the PR description so maintainers can test more easily
- [ ] Write it into a config file and commit it to the repository

> Explanation: Once a credential enters a public repository or issue, treat it as compromised: revoke it right away and store credentials safely.
:::

:::try[🧪 Try It]
Pick an open-source tool you use every day. In its repository, read `LICENSE`, `README.md` and `CONTRIBUTING.md` in order, then open an issue labelled `good first issue`. Write three sentences: which licence it uses, what the submission workflow is, and whether you think you could handle that issue.
:::

:::challenge[🔥 Challenge]
Within three days, complete one "no-code" contribution: fix a typo or add an example to a document, or report a reproducible problem you personally hit using the template. Write down where you hesitated or could not find the entry point, then compare your experience with the "expectation vs reality" table in 1-2 to see what differed from what you expected.
:::

:::key[🔑 Key Terms]
**Open source**: software whose source code is public and released under an open licence, permitting use, study, modification and redistribution. **Licence**: the legal terms defining users' rights and obligations, and the key to judging whether software is open source. **Maintainer**: the person responsible for reviewing, merging and steering a project. **Contributor**: anyone who participates through code, docs, reports or answering questions. **Issue**: the unit for recording bugs, requests and discussion. **Pull Request (PR)**: the mechanism for proposing changes and requesting a merge. **CONTRIBUTING**: the guide explaining how to participate. **Code of Conduct**: the document setting the baseline for community interaction. **CI**: continuous integration that runs tests and checks automatically. **Good first issue**: an issue deliberately set aside for newcomers.
:::

:::exam[🏆 Exam: Chapter 1]
**1. What is the core condition for software to meet the open-source definition?**
- [x] An open licence guaranteeing the freedoms to use, modify and redistribute
- [ ] Source code placed in a public repository
- [ ] Download and use completely free of charge

> Explanation: Open source is about the freedoms guaranteed by the licence, not visibility or price; "source-available" software that restricts modification or commercial use is not open source.

**2. Which best represents "the community beyond the code"?**
- [x] Issue discussions, contribution guides, review workflows and a code of conduct
- [ ] Only a downloadable archive
- [ ] A piece of code with no licence notice

> Explanation: Documentation, issues, review and norms are what sustain collaboration in an open-source project; they are indispensable parts of the community beyond the code.

**3. What does the MIT licence require users to do?**
- [x] Preserve the copyright and licence notice
- [ ] Release derivative works under GPL
- [ ] Pay for a commercial licence

> Explanation: MIT is permissive; its main obligation is preserving the copyright and licence notice, while allowing commercial use and closed-source redistribution.

**4. What is the main difference between GPL-3.0 and MIT?**
- [x] GPL-3.0 requires derivative works to be distributed under the same licence
- [ ] MIT forbids modification while GPL-3.0 allows it
- [ ] Both forbid commercial use

> Explanation: GPL-3.0 is strong Copyleft, requiring derivatives to use the same licence; MIT has no such requirement. Both allow commercial use and modification.

**5. What is a suitable first goal when contributing for the first time?**
- [x] Make one small change and complete the branch, test and PR workflow
- [ ] Submit one PR refactoring an entire module
- [ ] Ask maintainers to promise a merge date in advance

> Explanation: Small changes are easier to review and let a newcomer experience the full collaboration cycle, which is where confidence comes from.

**6. How should you respond when a PR receives no reply for several days?**
- [x] Wait patiently and, if needed, politely add clarification or information
- [ ] Repeatedly nag across multiple channels and blame the maintainer
- [ ] Declare the project abandoned and criticise it publicly

> Explanation: Maintainers are mostly volunteers and cannot guarantee reply times; patience and courtesy preserve a healthy working relationship.

**7. Which of the following is NOT a non-code contribution?**
- [x] Rewriting the core algorithm for better performance
- [ ] Adding an installation example to the README
- [ ] Translating a tutorial into Traditional Chinese

> Explanation: Documentation and translation are classic non-code contributions; rewriting an algorithm is a code change.

**8. What information should a good bug report include?**
- [x] Reproduction steps, expected behaviour, actual behaviour and environment versions
- [ ] Only the words "doesn't work"
- [ ] Just an emotional complaint

> Explanation: Concrete, reproducible information lets maintainers locate the problem quickly and cuts down on follow-up questions.

**9. Why is it recommended to search existing issues before reporting?**
- [x] To avoid duplicates, save everyone's time and continue an existing discussion
- [ ] Because new issues are always closed automatically
- [ ] To make the issue number fall before a specific value

> Explanation: Searching can surface existing solutions or discussion, avoids duplicates, and shows respect for the project's history.

**10. In the first-week checklist, which setting most directly affects whether commits are attributed to you?**
- [x] `git config --global user.email` matching your account email
- [ ] Setting `init.defaultBranch` to `main`
- [ ] Installing a graphical Git client

> Explanation: GitHub attributes contributions by the email in each commit; a mismatch causes your record to be lost. The other settings are useful but do not affect attribution.
:::
