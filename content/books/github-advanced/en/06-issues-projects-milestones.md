---
title: 'Issues, Projects and Milestones'
order: 6
level: 3
minutes: 26
summary: 'Learn to manage tasks with issue templates, labels and assignees, track progress with Projects boards and custom fields, plan versions with milestones, and tell apart what Discussions, issues and pull requests are each for.'
---

:::note[📌 Chapter overview]
Beyond the code, a project also needs to manage "what needs doing, who is doing it, and how far along it is". This chapter covers four things: using issue templates and labels so task information is complete, using Projects boards to track progress visually, using milestones to tie tasks to a version goal, and finally sorting out the division of labour between Discussions, issues and pull requests so conversations stop scattering everywhere.
:::

## 6-1 Issue templates, labels and assignees

An **issue** is GitHub's basic unit for tracking work: a bug report, a feature suggestion or a to-do item can each be an issue. But if everyone writes them differently, maintainers waste enormous time asking follow-up questions like "what version are you on, and how do I reproduce this?" **Issue templates** are the answer: design the form in advance so reporters fill it in.

Templates live in the repository's `.github/ISSUE_TEMPLATE/` folder and can be Markdown files or YAML forms (Issue Forms). Here is an example bug report form:

```yaml
name: 錯誤回報
description: 回報程式的錯誤行為
title: "[Bug] "
labels: ["bug"]
body:
  - type: textarea
    id: description
    attributes:
      label: 發生什麼事？
      description: 請描述你看到的錯誤行為。
    validations:
      required: true
  - type: textarea
    id: steps
    attributes:
      label: 重現步驟
      placeholder: |
        1. 開啟程式
        2. 按下匯出按鈕
        3. 程式閃退
    validations:
      required: true
  - type: input
    id: version
    attributes:
      label: 版本號
      placeholder: 例如 v2.4.1
    validations:
      required: true
```

Once this is set up, clicking "New issue" first shows a template menu; choosing "Bug report" brings up the form, and it cannot be submitted with required fields left blank. A common template set is: bug report, feature request and documentation issue, plus a `config.yml` that directs users to Discussions for usage questions and can disable blank issues (`blank_issues_enabled: false`), ensuring every issue carries the basic information.

**Labels** are used to categorise and filter issues. GitHub provides defaults such as `bug`, `enhancement`, `documentation`, `good first issue`, `help wanted` and `question`, and teams usually extend them to fit their needs. A practical label scheme can be organised along three dimensions:

| Dimension | Examples | Purpose |
| --- | --- | --- |
| Type | `bug`, `enhancement`, `documentation` | What kind of work this is |
| Priority | `priority: high`, `priority: low` | Which one to handle first |
| Status | `needs-info`, `blocked`, `in-progress` | Where it is currently stuck |

Adding a prefix to label names (such as `priority:`) and distinguishing them by colour makes filtering much clearer. On the issue list page you can combine filters with syntax like `label:bug label:"priority: high"`.

**Assignees** designate who is responsible: an issue can be assigned to one or more members, assignees get notified, and the issue list can be filtered with `assignee:@me` to show "my tasks". Practical principles:

1. **Assign it to yourself before you start**, so two people do not fix the same problem at once.
2. **Leave unclaimed issues unassigned**, so everyone can see which work still needs someone.
3. **If you cannot finish, unassign yourself and leave a comment explaining**, rather than letting the issue sit quietly with nobody knowing its status.

Inside an issue you can also break the work into steps with a task list:

```markdown
- [x] 確認重現方式
- [x] 找出出錯的函式
- [ ] 寫修正與測試
- [ ] 開 Pull Request
```

The ticked progress shows on the issue list, so maintainers can see at a glance how far things have got.

:::tip[💡 Tip]
Reserve the `good first issue` label for small, clearly described tasks, and note the relevant file locations in the issue. New contributors fear not knowing where to start most of all, and these issues are their best entry point.
:::

:::warning[⚠️ Common mistake]
Do not create too many labels, or make them too fine-grained. With dozens of labels nobody remembers how to use them, and in the end people stop applying them altogether. Start with a few each for type, priority and status, and only add more when you truly need them.
:::

:::example[📝 Example 1: Designing a feature request template]
**Problem**: The team keeps receiving issues that say only "I wish there was an export feature", which are impossible to evaluate. Design the fields a feature request template should include.

**Steps**:

1. First ask "what problem are you trying to solve?", rather than asking directly what feature they want, so you do not end up with only a solution and no understanding of the need.
2. Then ask "what would you like it to do?", letting the suggester describe the feature they imagine.
3. Finally ask about "alternatives", to learn how they currently work around it and judge how urgent it is.
4. The template automatically applies the `enhancement` label and the `[Feature] ` title prefix.

**Answer**: The fields cover the problem description, the desired approach and alternatives, with the label and title prefix applied automatically.
:::

:::example[📝 Example 2: Filtering out my high-priority bugs]
**Problem**: Mei wants to see issues that are "assigned to me, labelled bug, and high priority". How is the filter syntax written?

**Steps**:

1. Assigned to me: `assignee:@me`.
2. Type is bug: `label:bug`.
3. High priority: `label:"priority: high"` (names containing spaces need quotes).
4. Join the three conditions with spaces, meaning all must match.

**Answer**: `assignee:@me label:bug label:"priority: high"`.
:::

:::quiz[🧠 Quiz 6-1]
**1. Where do issue templates live in a repository?**
- [x] In the `.github/ISSUE_TEMPLATE/` folder
- [ ] Inside `README.md`
- [ ] On each user's computer

> Explanation: Template files go in `.github/ISSUE_TEMPLATE/`, and users see the menu when opening an issue.

**2. What should a bug report template most insist reporters provide?**
- [x] A problem description, reproduction steps and the version number
- [ ] Their personal phone number and address
- [ ] The complete source code

> Explanation: Description, reproduction steps and version are the minimum a maintainer needs to locate the problem.

**3. What are labels mainly for?**
- [x] Categorising issues, making them easy to filter and prioritise
- [ ] Decorating the page with colour
- [ ] Deleting issues you do not need

> Explanation: Labels let you quickly filter out tasks of the same type, priority or status.

**4. What should you do before starting work on an issue?**
- [x] Assign the issue to yourself, so others know someone is on it
- [ ] Close the issue first
- [ ] Delete all its labels

> Explanation: Assigning signals that you have claimed it and avoids duplicated work; if you cannot finish, unassign yourself and explain.
:::

## 6-2 Projects boards and custom fields

An issue list is fine for going through items one by one, but to grasp the overall picture — what has not started, what is in progress, what is stuck — you need a **board**. GitHub **Projects** is the built-in project management tool: it collects issues and pull requests from multiple repositories onto one board, where you move cards by dragging them.

The basic steps to create a project:

1. On the organisation or repository page, go to the "Projects" tab and click "New project".
2. Choose a layout: board, table or roadmap (timeline).
3. Use "Add item" to add existing issues and pull requests, or create draft items (draft issues) directly on the board to jot down ideas first.
4. Drag cards between columns to show progress changing.

A board has three columns by default — Todo, In Progress and Done — which come from a single-select field called **Status**. Teams can customise them to match their process, for example "To triage → To do → In progress → In review → Done".

**Custom fields** let each card carry more information; common types include:

| Field type | Example | Purpose |
| --- | --- | --- |
| Single select | Priority: High / Medium / Low | Sorting and filtering |
| Number | Estimated hours, story points | Estimating workload |
| Date | Due date | Tracking deadlines |
| Text | Responsible team, notes | Free-form notes |
| Iteration | Week 12 sprint | Planning work in fixed cycles |

Projects can also have multiple **views**: within the same project, developers look at an "in progress" board, managers look at a table grouped by priority, and everyone looks at the timeline together. Views can have filter conditions, such as showing only cards assigned to you (`assignee:@me`) or only items in a particular milestone.

**Automation** is where Projects shine; the built-in workflows can be set up so that:

- When an issue or pull request is created, it is automatically added to the project and set to Todo.
- When a pull request is merged or an issue is closed, the card automatically moves to Done.
- When a card moves to a certain column, it is automatically assigned or labelled.

This keeps the board up to date by itself, with nobody having to move cards or reconcile progress by hand.

Practical principles for using Projects:

1. **One project, one goal** — for example "v2.0 release" or "website redesign"; do not stuff everything into a single board.
2. **Not too many columns**: five or six is plenty; the more columns there are, the more easily cards get stuck in a column nobody looks after.
3. **Tidy up regularly**: spend a few minutes each week archiving completed and cancelled cards, so the board reflects reality.

:::tip[💡 Tip]
Turn on Projects automation: new issues enter the board automatically, and closed ones move to Done automatically. If a board depends on manual upkeep, it quickly drifts out of sync with actual progress.
:::

:::warning[⚠️ Common mistake]
A draft item (draft issue) created on the board is only a note inside the project, not a real issue, and it does not appear in the repository's issue list. For tasks that need discussion and tracking, remember to convert it into a proper issue.
:::

:::example[📝 Example 1: Designing board columns]
**Problem**: A small team's process is: incoming reports are triaged first, confirmed work goes into the to-do queue, once someone starts it moves to in progress, after a pull request is opened it waits for review, and once merged it is done. Design the board columns.

**Steps**:

1. Give each stage of the process its own column: To triage, To do, In progress, In review, Done.
2. These five columns are the options of the Status single-select field.
3. Set up automation: when a pull request is merged, the card moves to "Done" automatically.

**Answer**: Set five options on the Status field and enable the merge-to-Done automation.
:::

:::example[📝 Example 2: Finding overdue tasks with fields]
**Problem**: A project manager wants to find cards whose "due date has passed but are not finished yet". How should Projects be set up?

**Steps**:

1. First add a "Due date" date field to the cards, and fill in deadlines as part of everyday work.
2. Create a table view sorted by due date.
3. Use a filter to exclude cards whose Status is "Done"; the ones at the top are the overdue, unfinished items.

**Answer**: Add a date field, build a sorted view and filter out completed cards, and overdue tasks are visible at a glance.
:::

:::quiz[🧠 Quiz 6-2]
**1. What is GitHub Projects mainly for?**
- [x] Collecting issues and pull requests onto a board or table to track progress visually
- [ ] Replacing Git branches
- [ ] Storing code backups

> Explanation: Projects is the project management layer; behind each card is still the original issue or pull request.

**2. Which field do the board's Todo, In Progress and Done columns come from?**
- [x] The Status single-select field
- [ ] Labels
- [ ] Milestones

> Explanation: The columns are the options of Status, and can be customised to match the team's process.

**3. Which of the following is an example of a custom field?**
- [x] Priority (High / Medium / Low) and due date
- [ ] The repository name
- [ ] The user's password

> Explanation: Single select, number, date, text and iteration are all customisable field types.

**4. What limitation do draft items (draft issues) on the board have?**
- [x] They are only notes inside the project, not proper issues
- [ ] They automatically become pull requests
- [ ] They cannot be deleted

> Explanation: Drafts do not appear in the repository's issue list; convert them into proper issues when they need tracking.
:::

## 6-3 Milestones and version planning

A board manages "where things stand now", while a **milestone** manages "what this version needs to accomplish". A milestone binds a set of issues and pull requests to a goal, usually a version, such as `v2.0.0` or "Q3 2026 redesign".

The steps to create a milestone:

1. In the repository's "Issues" tab, click "Milestones", then "New milestone".
2. Fill in the title (such as `v2.0.0`), a due date and a description; in the description, state this version's goals and scope.
3. Back in the issue list, tick the issues to include and set their milestone in bulk; you can also set it on the right side of an individual issue page.

The milestone page shows a completion percentage: the proportion of closed issues and merged pull requests out of the total. A glance before releasing tells maintainers how much work remains and whether the release can ship on time.

Milestones connect neatly with the version releases from the previous chapter; a complete version-planning cycle looks like this:

```text
① 建立里程碑 v2.0.0，寫明目標與截止日期
② 把要做的功能與要修的錯誤 Issue 納入里程碑
③ 用 Projects 看板追蹤每張卡片的進度
④ Issue 逐一完成、PR 逐一合併，里程碑百分比上升
⑤ 全部完成（或決定延後少數項目）後打標籤 v2.0.0
⑥ 建立 Release，發布說明引用里程碑的目標
⑦ 關閉里程碑，延後的 Issue 移到下一個里程碑
```

Practical principles for planning milestones:

- **State the scope clearly**: the milestone description should say "what this version does and does not do", to avoid new requirements being stuffed in midway (scope creep).
- **Fewer items rather than more**: stuff in too many issues and the percentage never climbs, making the milestone meaningless. Honestly move what cannot be finished to the next version.
- **The due date is a reference, not a promise**: dates help with prioritising; if quality is not up to standard, delaying the release beats shipping with known bugs.
- **An issue belongs to only one milestone at a time**: this is a GitHub limitation, and it also forces the team to think clearly about which version each thing belongs to.

The division of labour between milestones, labels and Projects can be remembered like this: **labels** answer "what type is this, and how urgent", **milestones** answer "which version does this belong to", and **Projects** answers "what stage is it at now". Together, the three give a complete picture of a task's status.

You can also check milestone progress with the GitHub CLI, or specify a milestone in filter syntax:

```text
milestone:v2.0.0 is:open label:bug
```

This filter means: issues belonging to the `v2.0.0` milestone, still open, and labelled bug — the list that needs the closest watching before a release.

:::tip[💡 Tip]
Use the version number directly as the milestone title (such as `v2.0.0`), so that at release time the tag, the Release and the milestone all share one name; later, checking "which version added this feature" becomes very easy.
:::

:::warning[⚠️ Common mistake]
Do not treat a milestone as an open-ended to-do list and throw everything into it. A milestone needs a clear scope and an end point: close it when it is done, and put new work in a new milestone.
:::

:::example[📝 Example 1: Milestone completion]
**Problem**: The `v1.2.0` milestone has 20 issues in total, 15 of which are closed. What is the completion percentage? What else should you watch before releasing?

**Steps**:

1. Completion = 15 ÷ 20 = 75%.
2. Judge the remaining 5 one by one: are they bugs that must be fixed, or features that can slip to the next version?
3. If what remains are high-priority bugs, deal with them first or delay the release; if they are minor features, move them to the `v1.3.0` milestone.

**Answer**: Completion is 75%; before releasing, review the remaining items — finish the essential ones and move the minor ones to the next milestone.
:::

:::example[📝 Example 2: What to do about scope creep]
**Problem**: The `v2.0.0` milestone originally had 10 issues, but new requirements kept being added during development until there were 25, and the due date is approaching. How should this be handled?

**Steps**:

1. Go back to the goals stated in the milestone description and judge whether the new requirements belong to this version's core scope.
2. Move anything outside the core to the next milestone, `v2.1.0`, and leave a comment on the issue explaining why.
3. Keep only the truly essential items, so this version can ship on time and stably.

**Answer**: Hold the original scope and move non-core requirements to the next milestone, instead of expanding this version endlessly.
:::

:::quiz[🧠 Quiz 6-3]
**1. What are milestones mainly for?**
- [x] Binding a set of issues and pull requests to a goal or version and tracking completion
- [ ] Backing up code
- [ ] Replacing branches

> Explanation: A milestone answers "what does this version need to accomplish" and shows a completion percentage.

**2. How many milestones can an issue belong to at the same time?**
- [x] One
- [ ] Unlimited
- [ ] At least two

> Explanation: GitHub limits an issue to belonging to only one milestone at a time.

**3. How is a milestone's completion percentage calculated?**
- [x] The proportion of closed issues and merged pull requests out of the total
- [ ] The proportion of lines of code
- [ ] The proportion of participants

> Explanation: The milestone page shows progress based on completed items as a share of all items.

**4. Which statement about the division of labour between labels, milestones and Projects is correct?**
- [x] Labels show type and priority, milestones show which version something belongs to, and Projects shows the current stage
- [ ] All three do exactly the same thing
- [ ] Only labels are useful; the others can be skipped

> Explanation: The three answer different questions, and only together do they give a complete picture of a task's status.
:::

## 6-4 Discussions, issues and pull requests: who does what

The most common confusion in project communication is stuffing everything into one place: usage questions opened as issues, feature ideas written in pull request comments, bug reports scattered across discussion threads. GitHub provides three different communication tools, each suited to different situations:

| Tool | Suited to what | Characteristics |
| --- | --- | --- |
| **Discussions** | Asking questions, exchanging ideas, announcements, sharing experiences | Organised by category, answers can be marked as best, no pressure to "close" |
| **Issue** | Bug reports, well-defined feature requests, to-do tasks | Has labels, assignees and milestones, and can be closed automatically by a pull request |
| **Pull Request** | Concrete code changes and their review | Comes with a diff; discussion revolves around "is this change good?" |

To decide which one to use, ask three questions:

1. **"Is this a piece of work someone needs to get done?"** Yes → an issue, with a clear statement of how completion will be judged.
2. **"Have I already written the code and want someone to review and merge it?"** Yes → a pull request, linking the corresponding issue in its description.
3. **"Do I just want to ask a question or hear everyone's thoughts?"** Yes → Discussions; once you get an answer, mark the best answer to help people who come later.

**Discussions** must be enabled in the repository settings; the default categories include Announcements, General, Ideas, Q&A and Show and tell, and they can be adjusted to suit the project. The Q&A category lets you "Mark as answer", so people with the same question can find the solution quickly and repeat questions are reduced.

The three tools can be converted into and linked with each other:

- Once a discussion in Discussions produces a clear requirement, it can be turned into an issue in one click for tracking.
- When a pull request containing `Closes #12` in its description is merged, the issue closes automatically (as covered in earlier chapters).
- Referencing `#<number>` in a pull request links to the related issue or discussion, so readers can click through for the background.

A maintainer's everyday triage roughly goes like this: for a new issue, first check whether the information is complete; if data is missing, apply the `needs-info` label and ask in a comment; once confirmed as a bug, apply `bug`, set the priority and add it to a milestone; if it is actually a usage question, politely guide the person to Discussions and close the issue; for duplicate reports, link to the existing issue and close. When triage is done well, the issue list contains only work that genuinely needs doing.

For contributors, choosing the right tool is also a matter of courtesy: first search existing issues and Discussions to confirm nobody has raised it before; if you are unsure whether something is a bug, ask in Discussions first; once you are sure it needs fixing, open an issue explaining it, then open a pull request linked to that issue. This flow saves maintainers effort and makes your contribution easier to accept.

:::tip[💡 Tip]
Add a Discussions link in the issue templates' `config.yml` to divert "usage questions" at the entrance, and the issue list will stay much cleaner.
:::

:::warning[⚠️ Common mistake]
Do not report a new bug underneath an already-merged pull request. The pull request is finished, so comments there are easily overlooked; open a new issue for the new problem and link the related pull request as background.
:::

:::example[📝 Example 1: Where should this go?]
**Problem**: A user wants to ask: "Which formats does the export feature support?" They have not run into any error; they just want to know how it works. Where should this be posted?

**Steps**:

1. This is not a piece of work that needs doing, and there is no code to review.
2. It is a usage question, suited to the Q&A category in Discussions.
3. Once answered, mark the best answer so people who come later can find it by searching.

**Answer**: Post it in the Q&A category of Discussions, not as an issue.
:::

:::example[📝 Example 2: From idea to merge]
**Problem**: Someone proposes "support dark mode" in Discussions, the discussion is lively, and the maintainers decide to do it. What happens next?

**Steps**:

1. Turn the discussion into an issue, spell out the scope of the requirement, apply the `enhancement` label and add it to the next milestone.
2. Whoever claims it assigns it to themselves and develops on a branch.
3. Open a pull request whose description says `Closes #<issue-number>`; once it passes review and is merged, the issue closes automatically.

**Answer**: Discuss in Discussions → convert to an issue for tracking → implement in a pull request that closes the issue automatically.
:::

:::quiz[🧠 Quiz 6-4]
**1. Which situation is best suited to Discussions?**
- [x] Asking how to use something, or sharing an idea to get opinions
- [ ] Reporting a reproducible bug in the program
- [ ] Submitting code for review

> Explanation: Questions and exchange go in Discussions; bugs and tasks go in issues; code changes go in pull requests.

**2. What is the biggest difference between an issue and Discussions?**
- [x] An issue is work to be tracked to completion, with labels, assignees and milestones
- [ ] Only maintainers can open issues
- [ ] You cannot comment in Discussions

> Explanation: An issue represents work still to be done; Discussions is open-ended conversation that does not aim at being closed.

**3. What special feature does the Q&A category in Discussions have?**
- [x] You can mark the best answer, helping people who come later find the solution quickly
- [ ] It fixes bugs automatically
- [ ] It creates branches automatically

> Explanation: Marking the best answer turns Q&A into a searchable knowledge base.

**4. You discover a new bug underneath an already-merged pull request. What should you do?**
- [x] Open a new issue to report it, linking that pull request as background
- [ ] Just leave a comment on the old pull request
- [ ] Do nothing

> Explanation: Comments on a finished pull request are easily overlooked; only a new issue gets the problem tracked.
:::

:::try[🧪 Try it]
1. In a practice repository, create `.github/ISSUE_TEMPLATE/` and add two templates: bug report and feature request.
2. Open one issue with each template and observe the form and the labels applied automatically.
3. Create the labels `priority: high` and `priority: low`, apply type and priority labels to the issues, and assign them to yourself.
4. Create a Projects board, add the two issues to it, and drag the cards to change their status.
5. Create a `v0.2.0` milestone, add the issues to it, and watch the completion percentage change.
:::

:::challenge[🔥 Challenge]
1. Add custom fields to Projects — priority (single select) and due date (date) — and create a view that shows only cards assigned to you.
2. Enable Discussions with Announcements, Ideas and Q&A categories, and add a link guiding people to Discussions in the issue templates' `config.yml`.
3. Think it through: if a project's issue list has 300 open items and half of them are usage questions, which tools and steps would you use to tidy it up?
:::

:::key[🔑 Key terms]
**Issue**: the basic unit for tracking bugs, requests and to-do tasks. **Issue template**: a pre-designed form that keeps reports complete, stored in `.github/ISSUE_TEMPLATE/`. **Labels**: markers that categorise issues, commonly used for type, priority and status. **Assignees**: the people designated as responsible for an issue. **Projects**: GitHub's project management tool, tracking issues and pull requests as a board, table or timeline. **Custom fields**: extra information on Projects cards, such as priority and due date. **Views**: different presentations and filters of the same project. **Milestone**: binds a set of issues and pull requests to a version goal and shows completion. **Discussions**: the discussion area inside a repository, suited to questions, exchanging ideas and announcements. **Triage**: the maintainer's everyday work of sorting new issues, categorising them and setting priorities.
:::

:::exam[🏆 Chapter 6 test]
**1. What is the main benefit of issue templates?**
- [x] Reporters fill in a form, so maintainers do not have to keep asking for basic information
- [ ] The number of issues automatically goes down
- [ ] They replace code review

> Explanation: Templates ensure key information such as the description, reproduction steps and version is complete from the start.

**2. What does setting `blank_issues_enabled: false` in `config.yml` do?**
- [x] Users cannot open a blank issue and must choose a template
- [ ] It deletes all issues
- [ ] It closes Discussions

> Explanation: Forcing template use ensures every issue carries the basic information.

**3. What does the filter syntax `label:bug is:open` mean?**
- [x] Issues labelled bug that are not yet closed
- [ ] Delete all bugs
- [ ] Open a new repository

> Explanation: Filter conditions are combined with spaces, and only items matching all of them are shown.

**4. What is behind a card on a Projects board?**
- [x] The original issue or pull request
- [ ] A separate copied document
- [ ] A code backup

> Explanation: Projects is just a management view; the cards still link to the original issues and pull requests.

**5. Which of the following is suitable to record with a custom field?**
- [x] Estimated hours and due date
- [ ] User passwords
- [ ] The repository's secret keys

> Explanation: Number and date fields suit management information such as workload and deadlines.

**6. What can Projects automation do?**
- [x] Move a card to Done automatically when a pull request is merged or an issue is closed
- [ ] Write code automatically
- [ ] Delete the repository automatically

> Explanation: The built-in workflows keep the board updated automatically as issue and pull request statuses change.

**7. What is the benefit of using a version number (such as `v2.0.0`) as the milestone title?**
- [x] It matches the tag and Release names, making it easy to trace which version a feature belongs to
- [ ] It makes the program run faster
- [ ] You no longer need to write release notes

> Explanation: Sharing one name across the three creates a clear correspondence, making version history easy to look up later.

**8. A milestone's scope keeps growing and cannot be finished. What is the right approach?**
- [x] Move non-core items to the next milestone and hold the original scope
- [ ] Close all the issues
- [ ] Delete the milestone and pretend there was no plan

> Explanation: Adjust the scope honestly so this version can still ship stably.

**9. A user wants to share their experience of using the software and ask for opinions. Where should they post?**
- [x] Discussions
- [ ] An issue
- [ ] A pull request

> Explanation: Exchange and sharing belong in Discussions; issues are reserved for work that needs tracking to completion.

**10. While triaging a new issue, a maintainer finds it is a usage question. What should they do?**
- [x] Politely guide the person to Discussions and close the issue
- [ ] Delete the user's account immediately
- [ ] Ignore it and leave it open forever

> Explanation: Diverting questions to the right tool keeps the issue list down to work that genuinely needs doing.
:::
