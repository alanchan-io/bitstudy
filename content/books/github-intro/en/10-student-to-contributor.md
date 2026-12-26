---
title: 'From Student to Contributor: Building Your Open Source Record'
order: 10
level: 2
minutes: 24
summary: 'Start small with documentation and translation, learn to choose suitable projects, take part steadily with a quality-first rhythm, and run your profile and portfolio honestly.'
---

:::note[📌 Chapter overview]
Open source contribution is not a race to accumulate numbers, but a path along which ability gradually builds up. This chapter explains how to start small with documentation, translation, and testing, how to judge whether a project suits you, how to take part steadily with a rhythm of "finish one thing at a time", and how to run your profile and portfolio over the long term so that your open source record genuinely reflects your growth.
:::

## 10-1 Starting small: documentation, translation, typos, and tests

Many beginners think an open source contribution must mean writing a big feature or fixing a complex bug. In fact, **most long-term contributors started small**, and maintainers usually welcome this kind of contribution, because its scope is clear, it is easy to review, and it helps newcomers become familiar with the project process.

Contribution types suitable for getting started include:

| Type | Examples | What you learn |
| --- | --- | --- |
| Documentation fixes | Correcting typos, updating outdated installation steps, adding missing explanations | Reading project documentation and understanding how it is used |
| Link maintenance | Repairing broken links and updating URLs that have moved | The habit of checking and verifying |
| Translation | Translating interface text or documentation into another language | Checking against the original sentence by sentence and keeping terminology consistent |
| Reproducing problems | Reporting "I can reproduce this too" in an Issue, with environment information attached | Describing problems clearly and providing evidence |
| Adding tests | Adding missing test cases for existing features | Understanding program behaviour and how tests are written |
| Examples and tutorials | Adding usage examples and improving explanations in error messages | Thinking from the user's point of view |

"Small" does not mean "careless". A good small contribution has three characteristics:

1. **It genuinely helps**: it fixes an error or gap that really exists, rather than submitting for the sake of submitting. For example, correcting a typo in the documentation or replacing a broken link with the correct URL are real improvements; arbitrarily changing formatting or wording preferences may only add to the review burden.
2. **Its scope is complete**: if you change one place, check whether the same problem exists nearby. For example, when correcting the translation of a term, search the whole file for any remaining old rendering to keep it consistent.
3. **You have verified it yourself**: preview the layout after changing documentation, actually click a link after changing it to confirm it works, and check a translation against the original sentence by sentence. Checking it yourself once before submitting is basic respect for the reviewer.

Starting small has another important benefit: **the cost of becoming familiar with the process is low**. The first time you join a project, you have to learn its CONTRIBUTING rules, submission formats, and review habits. By walking through the whole process with a small fix — opening an Issue or submitting directly, waiting for review, replying to comments, and being merged — you will already know how the community works when you make a larger contribution next time.

Note that you should not manufacture meaningless changes just to "look like you have contributed". Changing a single space, rephrasing a correct sentence, or repeating the same mechanical change across many projects all consume maintainer time (the volume-farming problem discussed in the previous chapter). **The test is simple: does this change make the project better?** If the answer is not a clear yes, do not submit it yet.

If you cannot find a suitable task for the moment, start from "the user's point of view": actually install and use a project that interests you, and record the confusion you run into along the way — which step is unclearly explained, which link will not open, which error message you cannot understand. These real usage experiences are often the most valuable source of documentation improvements.

:::tip[💡 Tip]
While reading documentation, note down typos, broken links, and unclear passages as you go. Once you have accumulated a few problems of the same kind, organising them into one PR with a clear scope is more welcome to maintainers than submitting them piecemeal one by one.
:::

:::warning[⚠️ Common mistakes]
Sending PRs that only change spaces or formatting to many projects in order to accumulate contribution counts. Such changes provide no real help, yet maintainers must review them one by one; the community usually regards this as volume farming, and it damages your reputation instead.
:::

:::example[📝 Example 1: Is this small fix worth submitting?]
**Question**: While reading a project's documentation, Xiaoan finds that a link in the installation steps is broken and leads to a 404 page. He has found the correct new URL. Is this fix worth submitting as a PR?

**Steps**:

1. A broken link is a problem that really exists, and it will obstruct new users trying to install the project.
2. He has found and verified the correct URL, and the scope of the fix is clear and easy to review.
3. When submitting, he explains clearly in the PR description: "the original link is broken, and the new link has been confirmed to open".

**Answer**: Yes, it is worth it. This is a small but complete real improvement, exactly the kind of contribution suitable for getting started.
:::

:::example[📝 Example 2: Checking a translation contribution]
**Question**: Xiaomei wants to translate a project's interface text into Traditional Chinese and has finished a first draft. What checks should she do before submitting?

**Steps**:

1. Check against the original sentence by sentence, confirming the meaning is accurate with nothing omitted or mistranslated.
2. Check terminology consistency: the same English word should use the same rendering throughout the whole file.
3. Confirm that formatting symbols are complete, for example that placeholders such as `{name}` and `%s` have not been changed or omitted.
4. If the translation draft used an AI tool, disclose it in the PR according to the project rules, and explain that she has checked it sentence by sentence herself.

**Answer**: Check sentence by sentence, keep terminology consistent, keep placeholders complete, and disclose AI use according to the rules before submitting.
:::

:::quiz[🧠 Quiz 10-1]
**1. Which of the following is a contribution suitable for a beginner getting started?**
- [ ] Rewriting the project's core architecture
- [x] Fixing documentation typos or broken links
- [ ] Sending one PR to each of ten projects at the same time

> Explanation: Small fixes with a clear scope that are easy to review are a good starting point for becoming familiar with the process and building a reputation.

**2. What characteristics should a good small contribution have?**
- [x] It genuinely helps, its scope is complete, and you have verified it yourself
- [ ] The more lines changed, the better
- [ ] No checking is needed; just send it out

> Explanation: The value of a small contribution lies in real improvement and complete verification, not in quantity.

**3. Why does starting small help you become familiar with the project process?**
- [ ] Because small PRs do not need to obey the rules
- [ ] Because maintainers do not review small PRs
- [x] You walk through the complete process of submitting, review, and merging at low cost

> Explanation: Learning how the community works with a small fix first makes larger contributions go more smoothly afterwards.

**4. Which of the following is volume farming and should be avoided?**
- [ ] Fixing a typo that really exists
- [x] Sending PRs that only change spaces to many projects to accumulate counts
- [ ] Adding missing steps to the documentation

> Explanation: Mechanical changes with no real help only consume maintainer review time.
:::

## 10-2 Choosing a suitable project: activity, labels, and community atmosphere

There are millions of projects on GitHub, and not every one suits your current level and interests. **Choosing the right project greatly improves both the success rate of your contributions and what you learn from them**; choosing the wrong project may mean never getting a reply, not understanding the code, or losing confidence in an unfriendly atmosphere. When choosing, you can look at the following aspects:

| Aspect | How to judge it | The ideal state |
| --- | --- | --- |
| Activity | Recent commits, version releases, and Issue response times | Continuous updates in the last few months, and maintainers who reply |
| Beginner-friendliness | Whether there are `good first issue` and `help wanted` labels, and whether CONTRIBUTING is clear | Clear starter tasks and participation instructions |
| Technical fit | Whether the languages and tools used are within your ability | You can read the main code, or are willing to spend time learning |
| Project size | Number of files and architectural complexity | Small to medium-sized projects are easier to understand as a whole |
| Community atmosphere | The tone of discussion in Issues and PRs | Patient replies to newcomers, with no personal attacks |
| Licence and rules | Whether the `LICENSE` and CONTRIBUTING are clear | Clear rules, including the AI use policy |

A few practical ways to judge:

1. **Look at recent activity, not the star count**: a project with tens of thousands of stars but no updates for two years may have stopped being maintained; a project with a few hundred stars but commits every week and maintainers who reply to Issues carefully is more suitable for joining in. Stars represent past popularity, not current activity.
2. **Read a few recent PR discussions**: how do the maintainers reply to newcomer questions? Are the review comments specific and helpful, or just a single word like "wrong"? This lets you feel the community atmosphere in advance. A project with an unfriendly atmosphere is not worth your time.
3. **Confirm nobody is already doing the same thing**: after picking an Issue, first check the comments to see whether someone has already said they will handle it, or whether a related PR already exists. Duplicate effort makes two people's work conflict with each other; if you are unsure, comment first to ask whether you may take it over.
4. **Start with tools you really use**: software you use every day, projects related to languages you are learning in class, and topics that interest you are all good starting points. Because you understand what they are for, the problems and fixes you raise will be closer to real needs, and your motivation will last longer.

Also avoid two extremes: picking only the most popular large projects, where the code is too complex and the review queue too long, denting your confidence; and picking projects nobody maintains, where a PR never gets a reply. **Medium-sized, active projects with a friendly atmosphere** are usually the best practice ground for beginners.

If a project's CONTRIBUTING requires you to write the PR description yourself, prohibits AI assistance, or requires signing an agreement you do not understand, and you cannot do that at present, then honestly choose a different project. Leaving when you cannot obey the rules is far better than participating in violation of them. There are so many projects that there will always be one suited to your current stage.

:::tip[💡 Tip]
Build a "candidate project list" recording each project's language, activity, starter labels, and your level of interest. When picking a task, choose from the list instead of searching afresh every time; this also avoids the confusion of repeatedly joining the same project.
:::

:::warning[⚠️ Common mistakes]
Choosing a project by star count alone, or investing a lot of time in a project that has stopped being maintained. First confirm whether there have been recent commits and maintainer replies, then decide whether to join in.
:::

:::example[📝 Example 1: Which of two projects should you choose?]
**Question**: Project A has thirty thousand stars, but its last commit was two years ago and its Issue area has many unanswered questions. Project B has eight hundred stars, released a new version last week, has maintainers who reply to Issues one by one, and has a few `good first issue` tasks. Which should a beginner join first?

**Steps**:

1. Project A has many stars but has stopped being maintained, so a PR will very likely never be reviewed.
2. Project B is active, has starter tasks, and has maintainers willing to reply, making it suitable for practising the complete process.
3. Star counts represent past popularity, not present opportunities to participate.

**Answer**: Join Project B first. Activity and community responsiveness matter more than star counts.
:::

:::example[📝 Example 2: The Issue you want is already being worked on]
**Question**: Xiaohua finds an Issue that suits him, but someone in the comments has already said "I will handle this", and they commented three days ago. What should he do?

**Steps**:

1. Starting work directly may duplicate the other person's effort, and the two PRs would conflict with each other.
2. He can politely comment to ask about progress, saying that if they do not have time, he is willing to take over.
3. Or he can first pick another Issue that nobody is handling, and put this one on a watch list.

**Answer**: First comment to confirm the status, or choose a different task instead; do not silently duplicate the effort.
:::

:::try[🧪 Try it]
Use the checklist in this section to evaluate three projects that interest you, and record your findings:

1. When was each project's most recent commit and version release? Have the maintainers replied to Issues recently?
2. Are there `good first issue` or `help wanted` labels? Does CONTRIBUTING clearly explain how to participate?
3. Read two recent PR discussions and record the tone the maintainers use when replying to newcomers.
4. Check the licence and the AI use policy, and confirm you can obey them.
5. Rank the three projects by "activity, beginner-friendliness, technical fit, and community atmosphere", and choose the one most suitable for you to join now.
:::

:::quiz[🧠 Quiz 10-2]
**1. When choosing a project to join, which of the following indicators best reflects the present opportunity to participate?**
- [ ] The total number of stars
- [x] Recent commits, version releases, and maintainer replies
- [ ] The year the project was created

> Explanation: Activity means the maintainers are still investing in the project, so a PR has a chance of being reviewed and merged.

**2. What does the `good first issue` label mean?**
- [x] A task the maintainers have assessed as suitable for newcomers getting started
- [ ] This Issue has already been resolved
- [ ] A task only maintainers can handle

> Explanation: Labels like this mean the difficulty is moderate, the scope is clear, and help is genuinely needed.

**3. If the Issue you want to handle has already been claimed by someone, what is the appropriate thing to do?**
- [ ] Ignore them and send your own PR directly
- [ ] Demand that they hand it over to you
- [x] Politely comment to confirm progress, or choose a different task

> Explanation: Avoid duplicate effort and conflict by communicating first to confirm the status.

**4. If a project's rules (for example, prohibiting AI assistance) are something you cannot do at present, what should you do?**
- [x] Honestly choose a different, suitable project
- [ ] Hide it and participate anyway
- [ ] Demand that the project change its rules for you

> Explanation: Leaving when you cannot obey the rules protects your reputation better than participating in violation of them.
:::

## 10-3 A quality-first rhythm: one at a time, finish before starting the next

Once you have chosen a project and a task, what decides your long-term results is not speed but rhythm. A **quality-first rhythm** can be summed up in one sentence: concentrate on finishing one thing at a time, bring it to a state where it can be merged, and only then start the next one.

Why not open many PRs at the same time?

- **Review comments will come back all at once**: every PR may receive requests for changes. Running five PRs at the same time means five sets of comments to handle at once, making it easy to miss something or fall behind, and leaving maintainers waiting instead.
- **The learning effect is diluted**: every project's rules and code need understanding. Only by focusing on one can you truly learn something; skimming across many projects changing a little in each leaves only quantity, not ability.
- **Quality is hard to maintain**: when you rush to handle many things at once, checking steps are the easiest to skip, and errors increase along with that.

A sustainable rhythm looks roughly like this:

```text
Pick a task → read the rules and the relevant code → make the change and verify it yourself
→ submit the PR → reply to review comments until it is merged or closed
→ record what you learned → then pick the next task
```

Note that "reply to review comments until the case is closed" is part of the process. Many newcomers go off to open the next PR after submitting one and forget to come back and deal with the comments; after hanging for a few weeks, the PR is closed by the maintainers. **Following through on a PR you have submitted to the very end** is a sign of responsibility, and a basis on which maintainers judge whether you are reliable.

**Recording your learning** is the key to turning experience into ability. Each time you complete a contribution, spend a few minutes writing down:

| What to record | Example |
| --- | --- |
| What you did | Fixed broken links and typos in a project's documentation |
| What you learned | That project's documentation needs checking in preview mode for layout |
| Comments you received | A maintainer reminded you that terminology must match the interface |
| Improvements for next time | Search the full text for the same term before submitting |

These records can live in personal notes, a learning journal, or your own repository. Looking back after a few months, you will clearly see the types of mistakes you often make and the trajectory of your progress, which is worth far more than any contribution count.

Your rhythm should also fit your life. Studies and work come first, and open source participation should be a sustainable habit, not a sprint that exhausts you. Putting in a small fixed amount of time each week and completing one small step will, in the long run, far outweigh occasionally staying up all night to produce large numbers of low-quality PRs. If you are busy for a while, pausing participation is completely fine; just politely comment on any PR in progress to explain that you will reply later.

Finally, review your rhythm regularly: how is the quality of your recent contributions? Are review comments becoming fewer? Is there a project worth joining more deeply, progressing from fixing documentation to fixing code? **Going from shallow to deep, and gradually deepening your involvement**, is the steadiest path from student to contributor.

:::tip[💡 Tip]
Set yourself a limit of "no more than two PRs in progress at the same time". While one is waiting for review, you can prepare by reading for the next task, but do not let pending review comments pile up into pressure.
:::

:::warning[⚠️ Common mistakes]
Submitting many PRs at the same time and then having no time to reply to review comments, so the PRs get closed one by one. The quantity looks impressive, but in reality there is no merge record, and maintainers are left with an impression of irresponsibility.
:::

:::example[📝 Example 1: Opening five PRs at the same time]
**Question**: Xiaoan sends one PR to each of five projects in one go. As a result, three projects reply with review comments at the same time, he cannot keep up, and two of the PRs go unanswered for two weeks and are closed. Where did the problem lie?

**Steps**:

1. He had too many PRs in progress at the same time, and could not handle the review comments one by one when they came back together.
2. The hanging PRs occupied maintainer attention and were eventually closed, wasting his earlier effort as well.
3. A better rhythm is to focus on one or two PRs at a time and follow each through to closure before opening the next.

**Answer**: The problem was rhythm, not ability. Reduce the number in progress at the same time and follow each PR through to the end.
:::

:::example[📝 Example 2: Writing a learning record]
**Question**: Xiaomei's translation PR has been merged, and a maintainer had reminded her that the renderings of two terms must match the interface. How should she record this experience?

**Steps**:

1. Record what she did: completed the Traditional Chinese translation of a project's interface text.
2. Record the comment she received: term renderings must match the existing interface.
3. Record the improvement for next time: check the project's existing glossary before translating, and search the full text before submitting to confirm consistency.

**Answer**: Write the task, the comment, and the improvement method into her learning record, and check the glossary first next time she translates.
:::

:::quiz[🧠 Quiz 10-3]
**1. What is at the core of a "quality-first rhythm"?**
- [ ] Submitting at least one PR every day
- [x] Concentrating on finishing one thing at a time, and following it through to closure before opening the next
- [ ] Joining as many projects as possible at the same time

> Explanation: Only focus and following through to the end can maintain quality and genuinely build ability.

**2. What is the main risk of running too many PRs at the same time?**
- [x] Review comments come back all at once and cannot be handled, so PRs hang or are even closed
- [ ] GitHub will automatically delete your account
- [ ] Your star count will decrease

> Explanation: A backlog of pending comments delays progress and gives maintainers an impression of irresponsibility.

**3. What is the main benefit of recording your learning?**
- [ ] Adding squares to your contribution graph
- [ ] Proving to maintainers that you are busy
- [x] Seeing clearly the mistakes you often make and your trajectory of progress, turning experience into ability

> Explanation: Systematic records let every contribution become the foundation for the next improvement.

**4. When your studies are busy and you temporarily have no time to participate, what is the appropriate thing to do?**
- [x] Politely comment on PRs in progress to explain you will reply later, and pause new tasks
- [ ] Stay up all night producing large numbers of PRs to make up the count
- [ ] Disappear completely and reply to no comments

> Explanation: A sustainable rhythm fits your life; explaining in advance is more responsible than silently disappearing.
:::

## 10-4 Long-term upkeep: your profile, your portfolio, and honest presentation

Once you have accumulated some contributions and projects of your own, your GitHub profile becomes the window through which others get to know you. **The goal of long-term upkeep is not to inflate the numbers, but to let your profile present truthfully and clearly what you have done, what you are learning, and what level you can work at.**

A few basic elements of a profile:

- **Bio**: one or two sentences explaining the direction of your interests and the area you currently focus on. Keep the wording humble and specific; for example, "interested in open source documentation and translation, currently learning web development" is more credible than a vague "full-stack expert".
- **Profile README**: create a repository with the same name as your account, where you can put a fuller self-introduction, your skills, projects in progress, and contact details. Update the content regularly, and promptly correct outdated information (such as projects that have ended or links that no longer work).
- **Pinned repositories**: choose the projects that best represent your current ability to pin. The README of each pinned project should explain what it is, how to use it, and what licence it uses. It is better to pin three complete small projects than six half-finished ones.
- **Contribution record**: your PRs, Issue discussions, and code reviews all remain in the public record. Anyone who clicks through can judge the quality of your participation — which is why the previous sections emphasised quality and etiquette: the record accumulates over the long term, and the good and the bad are both visible.

Traps to avoid in upkeep:

1. **Do not buy stars or trade them**: paying for stars, agreeing with others to star each other, or creating fake accounts to star yourself all violate platform rules and are easily seen through. When a star count does not match actual ability, it instead makes people doubt the authenticity of the rest of the record.
2. **Do not farm squares for the contribution graph**: the contribution graph on your profile is only a visual presentation of activity. Making meaningless commits just to turn squares green has no learning value; leaving rest days blank is completely normal.
3. **Do not exaggerate your level**: describing exercises done by following a tutorial as an "independently developed product", or a project you took part in as being its "core developer", is easily exposed in an interview or deeper collaboration. Honestly labelling things "learning project", "documentation contribution", or "translation contribution" looks more reliable instead.
4. **Do not copy other people's projects to pad things out**: copying someone else's repository, renaming it, and publishing it violates licences and damages your reputation. Referring to other people's code while learning is normal, but you must obey the licence and credit the source.

How you present your portfolio is also worth care: for each project, use a few sentences to explain "what problem it solves, what technology it uses, and what you learned". For projects belonging to others that you took part in, you can link to the merged PRs so people can see the actual collaboration process. **Evidence is more persuasive than adjectives**: one link to a merged PR beats ten sentences of "familiar with open source collaboration".

In the long term, the returns from open source participation compound: improved ability, accumulated reputation, meeting like-minded people, and even opportunities in work or further study. But these returns come from genuine participation, not from packaged numbers. Keep a learning mindset, present yourself honestly, and keep making small, good contributions, and your open source record will naturally become your most powerful self-introduction.

:::tip[💡 Tip]
Check your profile every few months: is the bio still accurate, are the READMEs of your pinned projects complete, and do the links still work? Treat your profile as a project that needs maintenance; it is a showcase of your ability.
:::

:::warning[⚠️ Common mistakes]
Buying stars, trading stars, exaggerating your experience, or copying projects to decorate your profile. These approaches make the numbers look good in the short term but destroy your reputation in the long term; the open source community's memory is longer than you might imagine.
:::

:::example[📝 Example 1: Rewriting a bio]
**Question**: A beginner's bio reads "Full-stack development expert, proficient in all programming languages". In reality, he is currently learning web development and has done a few practice projects and documentation translation contributions. How should it be rewritten?

**Steps**:

1. The original bio exaggerates his level and does not match his actual record, so it easily loses trust.
2. Rewrite it as a specific and humble description: what he is learning and what types of contribution he has made.
3. For example: "Currently learning web development; taking part in open source documentation and translation; I like organising what I learn into notes."

**Answer**: Replace the exaggerated title with a truthful, specific description, so the bio matches the public record.
:::

:::example[📝 Example 2: Choosing pinned projects]
**Question**: Xiaohua has six repositories: two complete learning projects (with clear READMEs that can be run), three half-finished ones, and one exercise copied from a tutorial example. Which should he pin?

**Steps**:

1. The purpose of pinning is to showcase current ability, so he should choose complete, runnable projects with clear explanations.
2. The two complete learning projects are the most suitable to pin, with their READMEs explaining what he learned.
3. The half-finished ones can be pinned after he finishes improving them; the tutorial example should credit its source and is not suitable for showcasing as original work.

**Answer**: Pin the two complete learning projects; consider the half-finished ones after improving them, and honestly credit the source of practice work.
:::

:::challenge[🔥 Challenge]
1. Check your GitHub profile (or plan a draft first): is the bio truthful and specific? Do the READMEs of your pinned projects explain their purpose, how to use them, and their licence? List three things to improve and complete one of them.
2. Set yourself a participation plan for the next three months: choose one project, start with small tasks, put in a fixed amount of time each week, and design the format of your learning records.
3. Review the ten chapters of this book, write down the three ideas you think are most important, and explain how you plan to put them into practice in your first formal contribution.
:::

:::key[🔑 Key terms]
**`good first issue`**: a task maintainers have marked as suitable for newcomers getting started. **Activity**: a project's recent updates and maintainer replies, which reflect opportunities to participate better than star counts. **Learning record**: notes made after each contribution on what you did, what you learned, and how to improve. **Profile README**: the self-introduction page in the repository with the same name as your account. **Pinned repositories**: projects showcased as a selection on your profile. **Contribution graph**: the chart on your profile presenting your level of activity; you should not farm commits just to fill in squares. **Portfolio**: a systematic presentation of your projects and contributions, where evidence matters more than adjectives. **Volume farming**: sending large numbers of low-quality contributions for the sake of quantity. **Reputation**: a reliable image accumulated over the long term, coming from quality, honesty, and etiquette.
:::

:::quiz[🧠 Quiz 10-4]
**1. What is the core principle of running a profile?**
- [ ] The bigger the numbers, the better
- [x] Presenting truthfully and clearly what you have done and your current level
- [ ] Pinning all of your repositories

> Explanation: Only honest and specific presentation can build a long-term reputation.

**2. Which of the following is behaviour to avoid?**
- [ ] Updating your bio regularly
- [ ] Stating the project licence in the README
- [x] Buying stars or trading stars with others

> Explanation: Buying and trading stars violates platform rules and damages the credibility of your record.

**3. What kind of projects should you choose as pinned repositories?**
- [x] Complete, runnable projects with clear explanations that best represent your current ability
- [ ] The largest possible number of half-finished projects
- [ ] Copies of other people's popular projects

> Explanation: Pinning is a showcase of ability, and quality and honesty matter more than quantity.

**4. When presenting open source experience, what is most persuasive?**
- [ ] The more adjectives, the better
- [x] Actual evidence such as links to merged PRs
- [ ] The colour of the squares in your contribution graph

> Explanation: A verifiable actual record beats vague self-description.
:::

:::exam[🏆 Final exam: Chapter 10]
**1. Which of the following is most suitable as a beginner's first contribution?**
- [ ] Rewriting the project architecture
- [x] Fixing documentation typos or broken links
- [ ] Joining ten projects at the same time

> Explanation: A small but complete fix is a good starting point for becoming familiar with the process and building a reputation.

**2. What is the most important indicator for judging whether a project is suitable to join?**
- [x] Recent activity and maintainer replies
- [ ] The total number of stars
- [ ] Whether the project name sounds nice

> Explanation: Activity decides whether a PR has a chance of being reviewed; stars only represent past popularity.

**3. What does the `help wanted` label mean?**
- [ ] This Issue must not be touched
- [ ] The project has stopped being maintained
- [x] The maintainers welcome community help with this task

> Explanation: `help wanted` and `good first issue` are both labels inviting participation.

**4. When the Issue you want is already being handled by someone, what should you do?**
- [x] Politely comment to confirm, or choose a different task
- [ ] Send your own version directly to compete
- [ ] Demand that the other person withdraw

> Explanation: Communicating first to avoid duplicate effort is part of collaboration etiquette.

**5. What does a quality-first rhythm mean?**
- [ ] The more PRs you send every day, the better
- [x] Concentrating on finishing one thing at a time, and following it through to closure before opening the next
- [ ] Only doing the hardest tasks

> Explanation: Only focus and following through to the end can maintain quality and build ability.

**6. After submitting a PR, what does the author's responsibility include?**
- [ ] Doing nothing and waiting for it to be merged
- [ ] Opening the next PR immediately without coming back to look
- [x] Replying to review comments until the PR is merged or closed

> Explanation: Following up on review comments is a sign of responsibility and a source of reputation.

**7. What should a learning record note down?**
- [x] What you did, what you learned, the comments you received, and improvements for next time
- [ ] The colour of your contribution squares each day
- [ ] Other contributors' shortcomings

> Explanation: Systematic records turn experience into ability.

**8. Which of the following ways of writing a bio is best?**
- [ ] "A full-stack expert proficient in all languages"
- [x] Specifically explaining the direction you are learning and the types of contribution you have made
- [ ] Completely blank

> Explanation: A truthful, specific description that matches the public record builds trust best.

**9. Which of the following behaviours damages an open source reputation?**
- [ ] Honestly labelling learning projects
- [ ] Maintaining your profile regularly
- [x] Buying stars, trading stars, or exaggerating your experience

> Explanation: Once fake numbers and experience are seen through, the loss of reputation is hard to recover.

**10. Where do the most reliable long-term returns from open source participation come from?**
- [x] The ability, reputation, and connections accumulated through genuine participation
- [ ] Packaged numbers
- [ ] One-off mass submissions

> Explanation: The returns from open source compound, and come from sustained, genuine participation.
:::
