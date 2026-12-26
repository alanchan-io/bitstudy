---
title: 'Code Review: Writing Better Code Together'
order: 6
level: 2
minutes: 24
summary: 'Learn to take part in Code Review: understand what reviewers look at, write specific and friendly comments, reply to feedback and update your PR properly, and tell apart Approve, Request changes, and the three merge methods.'
---

:::note[📌 Chapter overview]
Code Review is not an exam, and it is not nitpicking; it is the process by which a team writes better code together. This chapter looks at it from both the reviewer's and the author's point of view: what review actually looks at, how to write comments that are useful, how to reply to feedback and update your PR, and finally how to choose between Approve, Request changes, and the merge methods.
:::

## 6-1 What Review Looks At

The first time many people receive review feedback, they get nervous and feel "my code is being criticised." Start with the right mindset: what is being reviewed is **this change**, not the author as a person. Experienced developers receive feedback every day too; this is simply the norm of teamwork.

Reviewers mainly look at four things:

| Aspect | What they look at | Common problem examples |
| --- | --- | --- |
| Correctness | Whether the change really solves the problem, and whether it introduces new errors | Edge cases not handled, empty values causing a crash |
| Readability | Whether others (including your future self) can understand it | Vague variable names, overly long functions, missing necessary comments |
| Tests | Whether there are tests proving the change works, and whether old tests still pass | A new feature with no tests at all |
| Scope | Whether the change does only one thing, with no unrelated changes mixed in | A bug-fix PR that also reformats the whole project |

Beyond these, reviewers also watch for: whether the project's code style is followed, whether an existing feature has been reinvented, and whether there are obvious performance or security problems (such as a password hard-coded in the code).

### What a Reviewer Looks at First

Experienced reviewers usually look at a PR in this order:

1. **The title and description first**: to know what problem this PR is trying to solve (which is why the previous chapter stressed writing a good description).
2. **Then the file list in "Files changed"**: which files were changed, and whether the scope is reasonable.
3. **The diff, file by file**: to understand the intent of each change and mark questions.
4. **The CI results**: whether the tests pass.
5. **Comments last**: gather all the feedback and send it at once, rather than commenting one thought at a time.

### How the Author Can Prepare

Half of review quality depends on the author. Before submitting a PR, be your own reviewer once:

- Read through your own diff line by line in "Files changed"; you will often catch typos and leftover debugging code yourself.
- Make sure you have not committed temporary files, personal settings, or things like secret keys.
- For a PR with large changes, point out in the description "please look at this file first," to give reviewers a reading order.

:::tip[💡 Tip]
The smaller the PR, the faster and better the review. A PR that changes 100 lines usually gets looked at the same day; with one that changes 3,000 lines, everyone unconsciously puts it off. Split work into several small PRs sent in sequence whenever you can.
:::

:::warning[⚠️ Common mistakes]
Treating review feedback as a personal attack, and rushing to defend yourself or feeling discouraged. The feedback is about the code; even if the other person's tone is direct, most of the time they just want to get things right. Understand the technical content of the feedback first, then decide how to reply.
:::

:::example[📝 Example 1: Is there a problem with this PR's scope?]
**Question**: Hua's PR is titled "Fix a login error," but the diff shows he also rewrote the entire registration page and updated three package versions. What feedback is a reviewer most likely to give first?

**Steps**:

1. The title and description mention only the login error, but the actual changes include three unrelated things.
2. An overly large scope stops reviewers from judging whether each part is correct, and makes it hard to roll back if something goes wrong.
3. A reviewer will usually ask for a split: one PR for the login fix, and separate PRs for the other changes.

**Answer**: Yes, there is a scope problem. The reviewer will ask for the unrelated changes to be split into independent PRs.
:::

:::example[📝 Example 2: Where should a reviewer look first?]
**Question**: Mei has to review a PR touching 40 files. Should she start reading line by line from the first file, or look at something else first?

**Steps**:

1. Read the title and description first, to understand what problem this PR solves.
2. Then look at the file list, to judge whether the scope of the changes matches the description.
3. With an overall picture in mind, review the diff file by file; both efficiency and judgement will be better.

**Answer**: Read the description and file list first to build an overall picture, then review the diff file by file.
:::

:::quiz[🧠 Quiz 6-1]
**1. What does Code Review mainly review?**
- [ ] The author's personal ability
- [x] This change itself: correctness, readability, tests, and scope
- [ ] The age of the author's account

> Explanation: Review is aimed at the change, not the person; this is the norm of teamwork.

**2. Which of the following is a "scope" problem in review?**
- [x] A bug-fix PR that also contains project-wide formatting changes
- [ ] A variable name that is too long
- [ ] Tests that run too slowly

> Explanation: One PR does one thing; mixing in unrelated changes makes both review and rollback harder.

**3. After receiving a PR, what is the recommended first step for a reviewer?**
- [ ] Immediately comment pointing out mistakes
- [ ] Click Approve straight away
- [x] Read the title, description, and file list first, to understand the purpose and scope of the change

> Explanation: Building an overall picture before reviewing the diff file by file makes for accurate judgement.

**4. Before submitting a PR, what is most worth the author doing first?**
- [x] Reading through their own diff line by line in "Files changed"
- [ ] Chasing the reviewers first
- [ ] Leaving the PR description blank

> Explanation: Reviewing it yourself first often catches typos, leftover debugging code, and unrelated files.
:::

## 6-2 How to Write Comments

Well-written review comments are understood at a glance and acted on quickly; badly written ones leave both sides guessing back and forth, and easily hurt feelings. Good comments follow three principles: **be specific, focus on the work not the person, and explain your reasoning**.

### Be Specific: Point Out the Location and the Problem

| Bad comment | Good comment |
| --- | --- |
| "This is badly written" | "`data2` on line 42 would be clearer renamed to `rawData`, so its purpose is obvious" |
| "There's a bug" | "When `items` is an empty array, line 18 will error; consider checking the length first" |
| "Why write it this way?" | "Querying one by one in a loop here may cause performance problems; the project has `batchQuery` to fetch everything at once" |

A specific comment has three elements: **where it is, what the problem is, and how you suggest fixing it (or why)**. On GitHub, hovering over a line in the diff and clicking "+" lets you comment on that exact line, with the location marked automatically.

### Focus on the Work, Not the Person

Using "this code" rather than "you" as the subject makes the tone much friendlier:

- Do not write: "How could you write it like this?"
- Write instead: "If this used the existing `formatDate`, there would be no need to maintain an extra copy of the logic."

Asking questions is also a good kind of comment. When you do not understand a change, asking directly "why does this need to be recalculated here?" is better than pretending to understand; the author's answer may even reveal the real problem.

### Distinguish "Must Fix" from "Small Suggestion"

Not all feedback is equally important. Marking the weight of your comments lets the author know the priorities:

- **Must fix**: things that will cause errors, security problems, or break project rules; spell out the consequences.
- **Suggested change**: improvements to readability, naming, and the like, which the author may discuss or politely decline.
- **Small reminder (nit)**: minor things like typos and spacing, often starting with `nit:`, meaning they do not block merging.

### Suggested Changes (suggestion)

GitHub provides the **suggestion** feature: a reviewer can write out the suggested code directly, and the author applies it with one click on "Commit suggestion." You write it by using a suggestion code block in your comment:

````markdown
```suggestion
const rawData = fetchData();
```
````

Suggestions suit small, well-defined changes (a rename, a one-line logic fix). Do not force large changes in through a suggestion; instead, comment explaining the direction and let the author make the change.

:::tip[💡 Tip]
Before submitting your review, write all your comments first, then click "Submit review." Sending them one by one gives the author a flood of notifications and makes the overall feedback hard to see.
:::

:::warning[⚠️ Common mistakes]
Commenting only "no" or "rewrite this" without giving a reason. The author does not know where the problem is, and can only guess or give up. Even if you disagree with the direction of a change, explain why and what alternative you suggest.
:::

:::example[📝 Example 1: Rewriting a comment]
**Question**: A reviewer commented: "This part of yours is a mess." Rewrite it to be specific and focused on the work, not the person. The problem is that the function `process()` is 80 lines long and does three things at once: reading, calculating, and outputting.

**Steps**:

1. Point out the location: the `process()` function.
2. Explain the problem: 80 lines doing three things at once is hard to read and test.
3. Make a suggestion: split it into three small functions for reading, calculating, and outputting.

**Answer**: "`process()` is currently 80 lines and handles reading, calculating, and outputting all at once, which makes it hard to read. Consider splitting it into three small functions, each responsible for one thing, which will also make it easier to test."
:::

:::example[📝 Example 2: When should you use a suggestion?]
**Question**: A reviewer notices the author named a variable `usrName` and wants it changed to `userName`; they also think the whole module's architecture needs adjusting. Which piece of feedback suits a suggestion?

**Steps**:

1. Renaming a variable is a small, well-defined change; a suggestion applies it in one click.
2. An architecture adjustment has a large impact and needs discussion; it does not suit giving code directly through a suggestion.
3. The architecture feedback should be a comment explaining the reasoning and the suggested direction.

**Answer**: The variable rename suits a suggestion; the architecture adjustment should be discussed in a regular comment.
:::

:::try[🧪 Try it]
Practise review comments in your own repository:

1. Open a PR, deliberately leaving in a vaguely named variable and a typo.
2. Switch to "Files changed" and leave a comment on each of those two lines: one using a suggestion to fix the variable name, and one starting with `nit:` to point out the typo.
3. Submit the review with "Review changes" and observe how the comments are presented.
:::

:::quiz[🧠 Quiz 6-2]
**1. What should a good review comment contain?**
- [x] Where it is, what the problem is, and how you suggest fixing it or why
- [ ] Just the single word "no"
- [ ] A personal evaluation of the author

> Explanation: Specific comments are understood at a glance and acted on quickly, with no guessing back and forth.

**2. Which comment focuses on the work, not the person?**
- [ ] "How could you write it like this?"
- [x] "Using the existing function here would avoid maintaining an extra copy of the logic"
- [ ] "You are not suited to writing code"

> Explanation: Making the code the subject and explaining your reasoning keeps the discussion on the technical matter itself.

**3. What does a comment starting with `nit:` usually mean?**
- [ ] A serious error that must be fixed immediately
- [ ] The project is about to shut down
- [x] A small reminder that does not affect merging

> Explanation: `nit` means a minor point; marking the weight of feedback helps the author set priorities.

**4. What kind of change does the suggestion feature suit?**
- [x] Small, well-defined changes, such as a rename or a one-line logic fix
- [ ] Rewriting a whole module's architecture
- [ ] Deleting the entire repository

> Explanation: A suggestion lets the author apply it in one click, suiting small, clear suggestions; large changes should be discussed in comments.
:::

## 6-3 Replying to Feedback and Updating the PR

After receiving review feedback, the author's job is to understand each point, make changes or explain, and update the PR. The process is not complicated; the hard part is the mindset — treating feedback as free teaching rather than criticism.

### The Basic Process

1. **Read through all the feedback point by point**, first sorting out which points must be fixed, which are suggestions, and which are questions.
2. **Make changes on the same branch**, commit, and push; the PR updates automatically, with no need to reopen it.
3. **Reply to each point**: for things you changed, briefly explain how; for things you disagree with, politely explain why; for things you do not understand, just ask.
4. **Click "Resolve conversation" on threads you have dealt with**, so reviewers know which ones are finished.
5. **Once everything is dealt with**, comment or click "Re-request review" to ask the reviewer to look again.

An example reply:

```text
Thanks for pointing that out. I have renamed data2 to rawData and added a check for empty arrays.
On the performance suggestion, I will keep the current approach for now, because there are at most a dozen or so records here;
if the volume grows later, I can switch to batchQuery. Does that sound all right to you?
```

Note the structure of the example: first thanks, and an explanation of what was changed; for the part they disagree with, a reason is given, and the decision is left open for discussion.

### When You Disagree with Feedback

Reviewers can also misread things, or lack background information that you have. When you disagree:

- First make sure you really understand what they mean; if unsure, ask first.
- Reply with facts and reasons, for example "X cannot be used here because older browsers do not support it," rather than "I think this is better."
- If both sides are stuck, ask a third member or a maintainer to decide, rather than going back and forth endlessly.
- The final decision usually rests with the maintainer; even if the outcome is not what you hoped, accept it and thank them for the discussion.

### Updating the Branch: Behind and Conflicts

While waiting for review, `main` may gain new commits, and the PR will show as "out-of-date" or conflicted:

| State | What to do |
| --- | --- |
| Behind but no conflicts | Click GitHub's "Update branch," or merge `main` into your branch locally and push |
| Conflicts | Resolve the conflicts locally (Chapter 4 of *Version Control and Git*), test, then push |
| The reviewer asks for a rebase | Follow the project's habit and rebase onto the latest `main`, push with `--force-with-lease`, and explain in a comment |

After updating, remember to run the tests again, and comment on the PR saying "updated to the latest main, conflicts resolved," so reviewers know they can continue.

:::warning[⚠️ Common mistakes]
Closing the PR and reopening it as soon as you receive "Request changes." The discussion history disappears, reviewers have to look at everything again, and you will most likely be asked to go back to the original PR. Always make changes and push on the original branch.
:::

:::tip[💡 Tip]
When replying to feedback, quote the other person's original words or line number, and state what you changed. When reviewers come back, they will not have to guess which comment corresponds to which change among dozens of comments.
:::

:::example[📝 Example 1: Replying to feedback you disagree with]
**Question**: A reviewer suggests rewriting a loop as recursion, thinking it is cleaner. Mei thinks the loop is easier for beginners to understand, and that with a large amount of data recursion could cause a stack overflow. How should she reply?

**Steps**:

1. Thank them for the suggestion first, and confirm she understands their reason (cleanliness).
2. Give her own reasons: readability and the risk of stack overflow, both factual considerations.
3. Leave the decision to them: ask whether keeping the loop is acceptable, or ask a maintainer to decide.

**Answer**: "Thanks for the suggestion. The recursive version is indeed cleaner, but this code may have to handle a large amount of data, so recursion risks a stack overflow, and a loop is easier for new members to understand. I will keep the loop for now — does that work for you?"
:::

:::example[📝 Example 2: The PR has conflicts]
**Question**: Hua's PR shows "This branch has conflicts that must be resolved." What should he do?

**Steps**:

1. Merge the latest `main` into his branch locally (or rebase, following the project's habit).
2. Resolve each conflict, making sure both sides' changes are kept correctly.
3. Run the tests and push to the same branch.
4. Comment on the PR explaining the conflicts are resolved, and ask the reviewer to continue.

**Answer**: Update the branch locally, resolve the conflicts, test, push, and comment to notify the reviewer.
:::

:::quiz[🧠 Quiz 6-3]
**1. After receiving review feedback, what is the correct way to update?**
- [ ] Close the PR and open a new one
- [x] Make changes on the original branch, commit, and push; the PR updates automatically
- [ ] Modify `main` directly

> Explanation: Continuing to commit on the original branch preserves the discussion history, and the PR content syncs automatically.

**2. What does "Resolve conversation" do?**
- [x] Marks that discussion thread as dealt with
- [ ] Deletes the reviewer's comments
- [ ] Merges the PR

> Explanation: Marking threads as resolved lets reviewers quickly see which feedback is still outstanding.

**3. When you disagree with review feedback, what is the appropriate way to reply?**
- [ ] Ignore it and do not reply
- [ ] Reply "I think this is better" and leave it at that
- [x] Explain the facts and your reasons, discuss politely, and ask a maintainer to decide if needed

> Explanation: Discuss with reasons rather than emotion; when stuck, the maintainer decides.

**4. When a PR shows conflicts with `main`, what should you do?**
- [x] Update the branch locally and resolve the conflicts, then test and push
- [ ] Delete `main`
- [ ] Wait for the conflicts to disappear on their own

> Explanation: Conflicts need human judgement about how to combine both sides' changes; once resolved and pushed, review of the PR can continue.
:::

## 6-4 Approve, Request Changes, and Merge Methods

The final step of review is reaching a conclusion. GitHub's "Review changes" offers three choices; understanding the difference lets you express your position correctly.

| Choice | Meaning | When to use it |
| --- | --- | --- |
| Comment | Comment only, without taking a position | Asking questions, adding information, or when you have not finished reading |
| Approve | Agree to merge | The change is correct, tests pass, and there are no must-fix problems |
| Request changes | Ask for changes before looking again | There are errors or problems that must be fixed |

A few principles for judging:

- **Approve means you are willing to vouch for this change**. If you have not understood it or not finished reading it, do not Approve; use Comment to say which parts you have looked at.
- **Request changes must spell out what has to change**. Clicking the button without commenting leaves the author not knowing what to fix.
- **Do not use Request changes to block merging over small suggestions**. Minor points like typos and naming preferences (`nit`s) only need a comment; save the merge barrier for real problems.
- Some projects are set up so that "at least one (or two) Approvals are needed to merge" and "authors cannot Approve their own PRs." These are branch protection rules, part of the project's settings.

### The Three Merge Methods

Once review has passed, there are three ways to merge (the operations were covered in Chapter 6 of *Version Control and Git*; here we cover how to choose):

| Method | Result | When it suits |
| --- | --- | --- |
| Create a merge commit | Keeps all the branch's commits, plus one merge commit | When you want to preserve the development process in full, or the branch is long |
| Squash and merge | Compresses the whole branch into one commit | When the branch has many small, scattered commits and you want a clean mainline history |
| Rebase and merge | Places the commits one by one after `main`, with no merge commit | When each commit is complete and meaningful on its own, and you want a straight-line history |

The key question in choosing is: **how much detail should the mainline history keep?** Most open-source projects have a fixed preference (Squash is common), written in `CONTRIBUTING.md` or handled by the maintainer. As a contributor, you usually do not need to merge it yourself; as a maintainer, pick one method and stay consistent, so the history stays easy to read.

After merging, remember to: delete the merged branch, confirm the linked Issue closed automatically, and thank the contributor in the Issue if appropriate.

### Overall Review Etiquette

This chapter can be summed up in a few principles:

1. **Be prompt**: respond to review requests as soon as you can; if you really have no time, comment with an expected time.
2. **Be specific**: comments should point out the location, the problem, and a suggestion; do not just drop a "no."
3. **Be friendly**: focus on the work, not the person, and remember the other person is here to help.
4. **Be responsible**: Approve means you have read and endorsed it; authors are responsible for their changes to the end.
5. **Be grateful**: whether it merges or not, thank the other person for their time contributing or reviewing.

:::tip[💡 Tip]
When you are unsure whether to Approve or Request changes, ask yourself: "If this change went live tonight, could I sleep?" If you could, Approve and leave small suggestions as comments; if you could not, write the problems worrying you as Request changes.
:::

:::warning[⚠️ Common mistakes]
Approving without finishing reading, out of politeness or to save time. Approve is an endorsement; if something goes wrong, the reviewer shares responsibility. If you have not finished, use Comment to explain your progress; do not pretend you have read it.
:::

:::example[📝 Example 1: Which conclusion should you choose?]
**Question**: Mei reviews a PR and finds the code logic correct and the tests passing; only one variable name could be clearer. Should she choose Approve, Request changes, or Comment?

**Steps**:

1. There are no must-fix problems, and the change can be merged.
2. The variable name is a small suggestion and should not block merging.
3. Choose Approve, and leave a comment with the naming suggestion (it can start with `nit:`).

**Answer**: Approve, with a small naming suggestion in a comment.
:::

:::example[📝 Example 2: Which merge method to choose?]
**Question**: A PR's branch has 15 commits, most with scattered messages like "fix this" and "try again." The project wants a clean mainline history. Which merge method should the maintainer choose?

**Steps**:

1. Scattered commits have no value for the mainline history; keeping them only adds noise.
2. Squash and merge compresses the whole branch into one commit, which can use the PR title.
3. Both a merge commit and a rebase would keep all 15 commits.

**Answer**: Squash and merge, compressing the branch into one clear commit.
:::

:::challenge[🔥 Challenge]
1. Open a PR in your own repository and practise the full review process: comment line by line, submit Request changes, Resolve conversation after fixing, and finally Approve and merge.
2. Merge three practice PRs using the three merge methods respectively, and observe how the history shape in `git log --oneline --graph` differs.
3. Find an open-source project you use often, see which merge method its recently merged PRs used, and check `CONTRIBUTING.md` to confirm whether that is the project's rule.
:::

:::key[🔑 Key terms]
**Code Review**: the process of checking someone else's changes before merging. **Approve**: the reviewer agrees to merge, meaning they are willing to vouch for it. **Request changes**: asking for changes and another review afterwards. **Comment**: a review conclusion that only comments, without taking a position. **suggestion**: the reviewer provides suggested code directly in a comment, which the author applies in one click. **nit**: a small reminder that does not affect merging. **Resolve conversation**: marking a discussion thread as dealt with. **Re-request review**: asking the reviewer to look again after making changes. **Squash and merge**: compressing all of a branch's commits into one before merging. **Branch protection rules**: project settings such as requiring at least one Approve before merging.
:::

:::quiz[🧠 Quiz 6-4]
**1. What does Approve really mean?**
- [x] I have read this change, agree to merge it, and am willing to vouch for it
- [ ] I have not read it yet; I will just click it for now
- [ ] I disagree, but feel awkward saying so

> Explanation: Approve is an endorsement; if you have not finished reading, use Comment instead of pretending you have.

**2. When should you use Request changes?**
- [ ] When you find a typo
- [x] When there are errors that must be fixed, and you need to look again after they are fixed
- [ ] When you want to thank the author

> Explanation: Request changes is reserved for real problems, and must spell out what has to change.

**3. When a branch has many scattered commits and you want a clean mainline, which merge method suits?**
- [ ] Create a merge commit
- [ ] Rebase and merge
- [x] Squash and merge

> Explanation: Squash compresses the whole branch into one commit, giving the cleanest mainline history.

**4. After merging is complete, what tidying up should be done?**
- [x] Delete the merged branch and confirm the linked Issue has closed
- [ ] Delete the repository
- [ ] Open an identical PR again

> Explanation: Cleaning up the branch and confirming the Issue's status completes the whole collaboration cycle.
:::

:::exam[🏆 Final exam: Chapter 6]
**1. What is the main purpose of Code Review?**
- [x] Checking changes together before merging, to improve code quality
- [ ] Evaluating the author's personal ability
- [ ] Increasing the number of comments on a PR

> Explanation: Review is aimed at the change itself; it is the team's quality-control mechanism.

**2. Which of the following is not a common aspect of review?**
- [ ] Correctness
- [ ] Readability
- [x] The design of the author's avatar

> Explanation: Review looks at correctness, readability, tests, and scope, which have nothing to do with personal appearance.

**3. What should a good review comment be like?**
- [x] Specifically pointing out the location, the problem, and a suggestion, focusing on the work not the person
- [ ] Just writing "rewrite this"
- [ ] Criticising the author's attitude

> Explanation: Specific, friendly comments let authors fix things quickly and preserve a cooperative atmosphere.

**4. What does a comment starting with `nit:` mean?**
- [ ] A serious error that must be fixed immediately
- [x] A small reminder that does not affect merging
- [ ] The project is about to shut down

> Explanation: Marking the weight of feedback lets the author set priorities.

**5. What is the suggestion feature for?**
- [x] The reviewer provides suggested code directly, which the author applies in one click
- [ ] Automatically deleting branches
- [ ] Turning a PR into an Issue

> Explanation: Suggestions suit small, well-defined change proposals.

**6. After receiving Request changes, what should the author do?**
- [ ] Close the PR and reopen it
- [x] Make changes on the original branch, push, reply point by point, and Resolve the threads dealt with
- [ ] Merge directly, ignoring the feedback

> Explanation: Updating on the original branch preserves the discussion history, and the PR syncs the new commits automatically.

**7. When you disagree with review feedback, what is the right thing to do?**
- [x] Discuss politely with facts and reasons, and ask a maintainer to decide if you are stuck
- [ ] Ignore it and do not reply
- [ ] Argue with the reviewer

> Explanation: Reviewers can misread things too; communicating with reasons is the professional approach.

**8. You have not finished reading a PR but want to ask a question first. Which conclusion should you choose?**
- [ ] Approve
- [ ] Request changes
- [x] Comment

> Explanation: Comment only comments without taking a position, suiting questions or when you have not finished reading.

**9. Which merge method keeps all of a branch's commits and adds one merge commit?**
- [x] Create a merge commit
- [ ] Squash and merge
- [ ] Rebase and merge

> Explanation: A merge commit preserves the development process in full; Squash compresses into one, and Rebase joins into a straight line.

**10. Which of the following shows correct review etiquette?**
- [ ] Approving without finishing reading, to be polite
- [x] Responding promptly, commenting specifically and in a friendly way, and thanking the other person for their time
- [ ] Using Request changes to block every small suggestion

> Explanation: Prompt, specific, friendly, and responsible are the four basic principles of review collaboration.
:::
