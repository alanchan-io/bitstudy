---
title: 'Issues and Discussions: Reporting Problems and Proposing Ideas'
order: 4
level: 2
minutes: 24
summary: 'Learn to judge when to open an issue and when to use Discussions, write a good issue with reproduction steps and environment information, track progress with labels, assignees and milestones, and observe open-source community discussion etiquette.'
---

:::note[📌 Chapter overview]
An issue is the tool on GitHub for "writing a problem or idea down and tracking it through to a solution"; Discussions is the place for open-ended exchange. A well-written issue lets a maintainer understand, reproduce and fix a problem quickly; a vague issue only leads to questions back and forth, wasting everyone's time. This chapter teaches you to tell the two apart, write a complete issue, manage progress with labels and milestones, and master the basic etiquette of taking part in discussion.
:::

## 4-1 What an Issue Is and When to Open One

An **issue** is a work record in a repository: a program bug, a new feature idea, or a to-do item can all be opened as an issue. Each issue has a number (for example `#12`), a title, a body, a comment thread and a state (open or closed), and labels, an assignee and a milestone can be attached to it. All issues are gathered on the "Issues" tab of the repository, and anyone can view the issue list of a public project.

The value of an issue lies in "writing things down and tracking them": a problem does not exist only in someone's memory or chat history, but has a number, can be searched and can be referenced, and after it is solved you can look back at how it was handled. When a pull request fixes a problem and says `Closes #12`, the issue closes automatically on merging, forming a complete chain of records.

In which situations is opening an issue appropriate?

| Situation | Open an issue? | Explanation |
| --- | --- | --- |
| You found a program bug and can explain how it happens | Yes | This is the most typical use of an issue |
| You are proposing a new feature idea | Yes | Discuss the need and the approach first, then decide whether to build it |
| The documentation is wrong or unclear | Yes | A documentation problem is also a project problem |
| You do not understand how to use something and want to ask | Check Discussions or the documentation first | Pure questions usually do not belong in issues |
| Casual chat, sharing your experience of using it | Use Discussions | Open-ended topics belong in the discussion area |
| A security vulnerability | Do not open a public issue | Report it privately following the security policy of the project |

The last item is especially important: writing a security vulnerability publicly in an issue is equivalent to telling everyone how to attack a system that has not been fixed yet. Many projects have a `SECURITY.md` in the repository explaining how to report, and GitHub also provides a private vulnerability reporting feature; when you find a vulnerability, check these channels first.

Before opening an issue, do two things first:

1. **Search existing issues**: search by keyword on the Issues tab to see whether someone has already reported the same problem. If it already exists, adding your situation to that issue helps more than opening a duplicate.
2. **Confirm you are on the latest version**: the problem may already be fixed in a new version. Update to the latest version and test once more, to avoid reporting a problem that has been solved.

:::tip[💡 Tip]
When searching issues, look at closed ones as well as open ones: a closed issue may contain the solution, or an explanation of why it will not be dealt with, saving you from asking the same question again.
:::

:::warning[⚠️ Common mistakes]
Opening an issue directly without searching, only to duplicate an existing issue. The duplicate issue will be marked duplicate and closed, and the discussion is split across two places; searching first and adding information to the original issue is more efficient for both the maintainer and yourself.
:::

:::example[📝 Example 1: Should an issue be opened in this situation?]
**Question**: While using a tool, Ming presses the "Export" button and the program crashes; he tries three times with the same result. Should he open an issue? What should he do first?

**Steps**:

1. This is a reproducible program bug, which suits opening an issue.
2. Before opening it, search the Issues tab for keywords such as "export" and "crash" to confirm there is no duplicate report.
3. Confirm he is using the latest version and note down the version number to write into the issue.

**Answer**: He should open an issue; first search existing reports and confirm the version, then write the content.
:::

:::example[📝 Example 2: A question or an issue?]
**Question**: Hua wants to ask "Can this tool export to PDF?" She is not sure whether the feature does not exist or she simply has not found the setting. Should she open an issue or ask in Discussions?

**Steps**:

1. She is unsure whether this is a bug, a missing feature, or a question about how to use the tool.
2. This kind of open question, where she wants to ask and confirm, suits the Q&A category of Discussions.
3. If the discussion confirms it is a missing feature, opening an issue to propose the feature then is not too late.

**Answer**: Ask in Discussions first; once it is confirmed as a feature need, open an issue.
:::

:::quiz[🧠 Quiz 4-1]
**1. What is the main purpose of an issue?**
- [x] Recording and tracking problems, ideas and to-do items through to a solution
- [ ] Storing a backup of the code
- [ ] Replacing the README

> Explanation: An issue is a work-tracking tool; each one has a number, a state and a discussion thread.

**2. What should you do before opening an issue?**
- [x] Search existing issues to confirm there is no duplicate report, and confirm you are using the latest version
- [ ] Open ten identical issues at once to increase exposure
- [ ] Delete the repository first

> Explanation: Searching first avoids duplicates, and confirming the version avoids reporting a problem that has already been fixed.

**3. When you find a security vulnerability, what is the correct approach?**
- [x] Notify the maintainer following the security policy of the project or through a private reporting channel
- [ ] Immediately open a public issue explaining the attack method in detail
- [ ] Publish the details of the vulnerability on social media

> Explanation: Publishing vulnerability details exposes an unfixed system to attack; it should be reported privately.

**4. Which of the following situations suits Discussions rather than an issue?**
- [x] Sharing your experience of using the project, open-ended questions and exchange
- [ ] A reproducible program crash
- [ ] A clear error in the documentation

> Explanation: Discussions suits open topics; clear problems and to-do items are tracked with issues.
:::

## 4-2 Writing a Good Issue

Maintainers may receive many issues every day, and what they need most is information that lets them "understand and reproduce the problem right away". A good issue contains five parts:

1. **A clear title**: one sentence stating the problem, for example "Program crashes when exporting to PDF (v2.1)", rather than "There is a problem", "Help" or "It does not work".
2. **A description of the problem**: what happened, as concretely as possible.
3. **Reproduction steps**: step by step, how to make the problem happen again, so the maintainer can see the same phenomenon on their own computer.
4. **Expected and actual results**: what you originally expected to happen, and what actually happened.
5. **Environment information**: operating system, software version, browser version and so on, because many problems appear only in specific environments.

An example:

```markdown
### Problem description
After pressing "Export PDF", the program crashes and no file is produced.

### Reproduction steps
1. Open the example project example.zip
2. Choose "File → Export → PDF"
3. The program crashes at 50% progress

### Expected result
A PDF file is produced and a completion message is shown.

### Actual result
The program closes directly, with no error message.

### Environment
- Version: 2.1.0
- Operating system: Windows 11
- Other: using default settings, no plugins installed
```

Attaching a screenshot, the original text of an error message or a short recording can all help the maintainer locate the problem faster; but take care not to expose passwords or personal data in screenshots. If an error message is long, wrap it in a code block to keep the layout readable.

Many projects provide **issue templates**: when you click "New issue", options appear, such as "Report a bug" or "Propose a feature"; once chosen, the body field is pre-filled with a title and fields, and you just fill them in. Templates live in the `.github/ISSUE_TEMPLATE/` folder of the repository; maintainers can also use issue forms to make fields required, ensuring key information is not missing. When you meet a template, fill it in completely; do not delete the fields and write only one sentence: what the template asks is exactly the information the maintainer needs.

Proposing a new feature idea is written a little differently: explain the situation you ran into, what is inconvenient about the current workaround, and what the feature you hope for looks like. The point is to make clear "why it is needed", not merely "I want a certain button", because the maintainer may have a better way to implement it.

:::tip[💡 Tip]
After writing an issue, reread it from the maintainer's point of view: looking only at this issue, could I reproduce the problem on my own computer? If not, the missing information is what needs to be added.
:::

:::warning[⚠️ Common mistakes]
An issue that says only "The program is broken, please fix it", with no steps, version or environment. The maintainer can only reply with questions, and the back and forth wastes days; filling in reproduction steps and environment information often gets the problem dealt with much faster.
:::

:::try[🧪 Try it]
1. Find a public project you use often, open the Issues tab, and pick a resolved issue to read: what information does it contain? How did the maintainer respond?
2. In your own practice repository, click "New issue" and write a simulated bug report using the five parts from this section.
3. Check whether the title states the problem in one sentence and whether the steps let someone else reproduce it by following along.
:::

:::example[📝 Example 1: Rewriting a title]
**Question**: The title of an issue is "Does not work, urgent!!!" Rewrite it as a good title and explain why.

**Steps**:

1. The original title does not say what does not work or under what circumstances.
2. A good title includes the feature, the phenomenon and the version, for example "v2.1: program crashes after pressing Export PDF".
3. From the title alone, the maintainer can judge the scope and priority of the problem.

**Answer**: "v2.1: program crashes after pressing Export PDF" — it states the feature, the phenomenon and the version concretely.
:::

:::example[📝 Example 2: What information is missing?]
**Question**: An issue reads: "There is an error on the sign-in page, please fix it." What additional information does the maintainer need before starting work?

**Steps**:

1. The concrete phenomenon of the error: what error message does the screen show?
2. Reproduction steps: after entering what and pressing what does it appear?
3. Environment information: version, browser or operating system.
4. The expected result: which page should a successful sign-in originally reach?

**Answer**: The original text of the error message, reproduction steps, environment information and the expected result are needed.
:::

:::quiz[🧠 Quiz 4-2]
**1. What quality should a good issue title have?**
- [x] One sentence concretely stating the feature and the phenomenon, for example "v2.1 crashes when exporting to PDF"
- [ ] The shorter the better, for example "There is a problem"
- [ ] The more exclamation marks, the more attention it attracts

> Explanation: A concrete title lets the maintainer understand the problem immediately and makes it easy to search for later.

**2. What is the purpose of "reproduction steps"?**
- [x] Letting the maintainer see the same problem in their own environment
- [ ] Proving the reporter worked hard
- [ ] Increasing the word count of the issue

> Explanation: A problem that can be reproduced can be located and fixed; reproduction steps are the key information.

**3. When a project provides an issue template, what is the correct approach?**
- [x] Fill in the template fields completely
- [ ] Delete the template and write only one sentence
- [ ] Skip the template and open a blank issue instead

> Explanation: The template fields are exactly the information the maintainer needs, and filling them in completely speeds up handling.

**4. When proposing a new feature idea, what is most important to explain?**
- [x] The usage situation and why it is needed, so the maintainer understands the need
- [ ] Demanding that the maintainer implement it exactly to your design
- [ ] How the code for the feature should be written

> Explanation: Making the need and the situation clear lets the maintainer assess it and choose a suitable way to implement it.
:::

## 4-3 Labels, Assignees, Milestones and Tracking

Once there are many issues, classification and tracking tools are needed. GitHub provides several fields on the right side of each issue, and maintainers use them to manage the work list of the whole project.

**Labels** are small colored markers used to classify the type, state and priority of an issue. GitHub provides a default set of common labels:

| Label | Meaning |
| --- | --- |
| `bug` | A program error |
| `enhancement` | A new feature or improvement |
| `documentation` | Related to documentation |
| `duplicate` | Duplicates an existing issue |
| `good first issue` | A task suited to new contributors getting started |
| `help wanted` | Community help is welcome |
| `invalid` | Not valid, or not enough information |
| `question` | A question |
| `wontfix` | Decided not to deal with it |

Projects can also define custom labels, for example by module, `area: ui` and `area: api`, or by priority, `priority: high`. For people who want to take part in open source, `good first issue` and `help wanted` are the best starting points: they mean the maintainer has assessed the difficulty and welcomes outside contributions.

**Assignees** specify who is responsible for the issue. The person assigned receives a notification, and the issue list can be filtered by assignee. An issue with no assignee means nobody has claimed it yet; if you want to help, you can comment to say you are willing to handle it and ask the maintainer to assign it to you, avoiding several people doing the same thing at once.

**Milestones** group several issues under the same goal or version, for example "v3.0 release". The milestone page shows the percentage complete, so everyone can see at a glance how far the goal still is. When filtering issues, you can also view only the items in a particular milestone.

There are a few more practical features for tracking progress:

- **Task lists**: list sub-tasks in the issue body with `- [ ]`; as they are ticked, the completion progress is shown at the top, which suits breaking down larger work.
- **References and links**: writing `#12` in a comment or pull request automatically links to that issue; writing `Closes #12` and merging the PR closes the issue automatically.
- **Mentions**: writing `@account` notifies that person. Use it only when you truly need their attention; do not mention unrelated people casually.
- **Subscribing to notifications**: on the right side of an issue you can subscribe or unsubscribe from updates; issues you opened or commented on notify you by default.

When closing an issue, you can choose the reason: **Completed** or **Not planned**. This distinction lets people looking back later know the ending: was it fixed, or was it assessed and decided against? If the problem appears again, the original issue can be reopened with new information added, keeping the complete context of the discussion.

:::tip[💡 Tip]
When looking for open-source tasks to practise on, searching GitHub for `label:"good first issue"` together with a language you know finds issues the maintainer has specially marked as welcoming newcomers.
:::

:::warning[⚠️ Common mistakes]
Seeing an issue you want to work on and starting to write code right away, without commenting to confirm first. Someone may already be handling it, or the maintainer may have a different idea about the approach; comment to express your willingness first, wait for the maintainer to confirm or assign it, and only then start work.
:::

:::example[📝 Example 1: Choosing labels]
**Question**: An issue reports that "the installation command in the README is missing a step", and this is a simple task suited to a newcomer fixing it. Which labels suit it?

**Steps**:

1. The content is a documentation problem, so add `documentation`.
2. The difficulty is low and it suits a newcomer, so add `good first issue`.
3. It is not a program error, so do not add `bug`.

**Answer**: `documentation` and `good first issue`.
:::

:::example[📝 Example 2: Planning version progress]
**Question**: A maintainer plans to release v3.0 next month, with 20 related issues in total, 15 of them already completed. Which feature should be used so everyone can see the progress?

**Steps**:

1. Create a milestone named "v3.0" and add the 20 issues to it.
2. The milestone page automatically calculates the percentage complete (15/20 = 75%).
3. Everyone can see the remaining work from the milestone page.

**Answer**: Use a milestone to group the issues and show completion progress.
:::

:::quiz[🧠 Quiz 4-3]
**1. What does the `good first issue` label mean?**
- [x] A task suited to new contributors getting started
- [ ] The most serious error
- [ ] A closed issue

> Explanation: Maintainers use this label to mark tasks of suitable difficulty that newcomers are welcome to claim.

**2. What do assignees do?**
- [x] They specify the person responsible, so the work is claimed and can be filtered by assignee
- [ ] They delete the issue
- [ ] They make the issue private

> Explanation: Assignment makes responsibility clear and avoids several people handling the same thing repeatedly.

**3. What does a milestone suit?**
- [x] Grouping several issues under the same version or goal and showing completion progress
- [ ] Encrypting the content of issues
- [ ] Replacing label classification

> Explanation: A milestone groups by goal and automatically calculates the percentage complete.

**4. When an issue is closed with "Not planned" chosen, what does it mean?**
- [x] It was assessed and decided not to be dealt with, rather than completed
- [ ] The problem has been fixed
- [ ] The issue has been deleted

> Explanation: Completed and Not planned distinguish the two endings of "it was done" and "it was decided against".
:::

## 4-4 Discussions and Etiquette

**Discussions** is the discussion area of a repository, suited to open-ended exchange: asking questions, sharing ideas, showing off work, and voting. Maintainers can set categories, common ones being:

| Category | Purpose |
| --- | --- |
| Announcements | The maintainer publishes important news |
| Q&A | Usage questions, where a best answer can be marked |
| Ideas | Feature ideas that are not yet mature |
| Show and tell | Sharing work made with this project |
| Polls | Gathering community opinions |
| General | Other topics |

The Q&A category has a "mark as answer" feature: the person who asked, or the maintainer, can mark the most helpful reply as the answer, so people who later meet the same problem can find the solution right away. This is also why you should search Discussions before asking: your question may already have a ready-made answer.

The division of labor between issues and Discussions can be remembered this way: **things that need to be tracked through to completion use issues; topics for exchange and exploration use Discussions**. Once an idea has matured through discussion in Discussions, it can be turned into an issue and formally placed on the work list; conversely, if an issue is really a usage question, the maintainer can also move it to Discussions.

The core of open-source community etiquette is respecting other people's time:

- **Search first, then ask**: only open a new topic after searching the documentation, existing issues and Discussions without finding an answer, and explain what you have already checked and tried.
- **Be concrete in title and content**: as with writing an issue, a clear question is more likely to get a useful reply.
- **Do not press for speed**: maintainers are mostly volunteers using their spare time. Commenting "why is this not fixed yet" does not speed anything up; adding useful information (for example a new way to reproduce the problem) does help. If there is no response for a long time, politely adding new information once is enough; do not comment repeatedly and flood the thread.
- **Continue the discussion in the same topic**: do not open several issues for the same problem or comment everywhere; when referencing another topic, link it with `#number` so the context stays clear.
- **Report the result after the problem is solved**: tell everyone which method worked, or that a new version has fixed it, and close your own issue when appropriate. One "solved, thank you" from the person who asked helps later readers judge whether the answer is reliable.
- **Be friendly in tone and stick to the matter at hand**: when you disagree with an approach, explain your reasons and an alternative; criticism targets ideas and code, not people. Many projects have a code of conduct file, which is worth reading before taking part.

Remember that every comment on a public project is a public record and also represents your image in the community. Clear, polite and constructive participation builds trust in the long run better than any trick.

:::tip[💡 Tip]
After getting an answer to a question in Q&A, mark the reply that worked as the answer. This small action lets people who later search and find the discussion see the solution right away, and it is the simplest way to give back to the community.
:::

:::warning[⚠️ Common mistakes]
After opening an issue, commenting every few hours to press for a response: "Is anyone there?" "When will this be fixed?" Pressing does not make volunteer maintainers handle it faster and may even reduce their willingness to reply; adding information and waiting patiently is the correct approach.
:::

:::challenge[🔥 Challenge]
1. Go to a public project that interests you, read its Discussions categories and code of conduct, and write down what this project hopes people asking questions will do first.
2. Find an issue marked `good first issue`, read the complete discussion, and judge: is the problem described clearly? Could you reproduce it? If you were to claim it, how would you comment?
3. Think about this: should a feature idea start as an issue or in Discussions? Write down your criteria for judging, with one example of each.
:::

:::key[🔑 Key terms]
**Issue**: a work record tracking a problem, idea or to-do item. **Reproduction steps**: the sequence of operations that makes a problem happen again. **Issue template**: a pre-designed form ensuring complete information. **Label**: a marker classifying the type and state of an issue. **Assignee**: the person responsible for an issue. **Milestone**: grouping several issues under the same goal and showing progress. **Discussions**: the open discussion area of a repository. **Mark as answer**: choosing the most helpful reply in Q&A. **Code of Conduct**: the basic rules for community participation.
:::

:::example[📝 Example 1: Issue or Discussions?]
**Question**: A user wants to suggest "I hope dark mode will be supported", but is unsure whether the community needs it and the approach is not yet settled. Which should be used first?

**Steps**:

1. This is an idea that is not yet mature and needs opinions gathered and the approach discussed.
2. The Ideas category of Discussions suits exactly this kind of exploratory topic.
3. Once the discussion matures and implementation is decided, it can be turned into an issue to track progress.

**Answer**: Discuss it first in the Ideas category of Discussions, and open an issue once it has matured.
:::

:::example[📝 Example 2: How to follow up politely]
**Question**: An issue Ming opened has had no response for two weeks, and he finds the problem still exists in the new version. How should he follow up?

**Steps**:

1. Do not comment repeatedly to press for a response.
2. Add one comment to the original issue explaining that he has retested on the new version (with the version number), that the problem still exists, and attaching new reproduction information.
3. This provides new information to help the maintainer judge, while staying polite.

**Answer**: Add the retest result on the new version and the new information, following up politely once, without pressing or flooding.
:::

:::quiz[🧠 Quiz 4-4]
**1. Which kind of topic suits Discussions best?**
- [x] Asking questions, sharing ideas and open-ended exchange
- [ ] A program bug that must be tracked through to being fixed
- [ ] Storing passwords

> Explanation: Things that need tracking to completion use issues; exchange and exploration use Discussions.

**2. What should you do before asking a question?**
- [x] Search the documentation, existing issues and Discussions to confirm there is no ready-made answer
- [ ] Ask the same question in several places at once
- [ ] Mention the maintainer directly and demand a reply

> Explanation: Searching first avoids duplicate questions and shows respect for other people's time.

**3. When an issue has had no response for a long time, what is the appropriate approach?**
- [x] Add new useful information and follow up politely once
- [ ] Comment every hour to press for a response
- [ ] Open five more identical issues

> Explanation: Maintainers are mostly volunteers; adding information helps, while pressing and flooding only causes trouble.

**4. After a problem is solved, what should the person who asked do?**
- [x] Report the method that worked or confirm it is fixed, and close the issue when appropriate
- [ ] Simply disappear without leaving any explanation
- [ ] Delete all the comments

> Explanation: Reporting the result helps people who later meet the same problem judge whether the answer is reliable.
:::

:::exam[🏆 Final exam: Chapter 4]
**1. Which of the following situations suits opening an issue best?**
- [x] Finding a reproducible program bug
- [ ] Sharing your experience of using the project
- [ ] Casual chat about recent project news

> Explanation: Clear problems and to-do items are tracked with issues; sharing experience uses Discussions.

**2. Before opening an issue, what is the purpose of searching existing issues first?**
- [x] Avoiding duplicate reports and adding information to the existing discussion
- [ ] Increasing your own comment count
- [ ] Testing the search feature

> Explanation: Duplicate issues split the discussion; adding to the original issue is more efficient.

**3. A good issue must contain which of the following?**
- [x] Reproduction steps, expected and actual results, and environment information
- [ ] The personal experience of the author
- [ ] Pressing the maintainer for speed

> Explanation: This information lets the maintainer understand and reproduce the problem.

**4. What is the main problem with the issue title "Does not work"?**
- [x] It does not say which feature has a problem or under what circumstances
- [ ] It has too few characters and breaks the rules
- [ ] It has no exclamation mark

> Explanation: A title should state the feature and phenomenon concretely, making it easy for the maintainer to judge and to search for later.

**5. When a project provides an issue template, what should you do?**
- [x] Fill in the fields completely
- [ ] Delete the template and write only one sentence
- [ ] Report by email instead

> Explanation: The template fields are exactly the information the maintainer needs.

**6. What does the `help wanted` label mean?**
- [x] Community help in handling this task is welcome
- [ ] The project has stopped being maintained
- [ ] The issue content contains an error

> Explanation: help wanted means the maintainer welcomes outside contributors taking part.

**7. What is the main function of a milestone?**
- [x] Grouping several issues under the same goal and showing completion progress
- [ ] Automatically fixing all issues
- [ ] Turning issues into pull requests

> Explanation: A milestone groups by version or goal and automatically calculates the percentage complete.

**8. After writing `Closes #12` in a pull request description and merging it, what happens?**
- [x] Issue #12 closes automatically
- [ ] Issue #12 is deleted
- [ ] A new issue is opened

> Explanation: The keyword links the issue, and it closes automatically on merging, forming a complete record.

**9. What special feature does the Q&A category of Discussions have?**
- [x] The most helpful reply can be marked as the answer
- [ ] Questions are automatically turned into code
- [ ] All replies are hidden

> Explanation: Marking the answer lets people who come later find the solution right away.

**10. When taking part in open-source discussion, which behavior is most appropriate?**
- [x] Search first, describe the problem concretely, wait patiently and add useful information
- [ ] Comment repeatedly to press the maintainer
- [ ] Open several issues for the same problem to increase exposure

> Explanation: Respecting the time of maintainers is the core of open-source community etiquette.
:::
