---
title: 'What GitHub Is: The Platform and How It Differs from Git'
order: 1
level: 2
minutes: 24
summary: 'Tell the roles of the Git tool and the GitHub platform apart, meet repositories, issues, pull requests, Actions, Pages, Discussions and organizations, and learn to judge whether an unfamiliar project is worth trusting and joining.'
---

:::note[📌 Chapter overview]
After reading *Version Control with Git*, you already know how to record versions of your files on your own computer. This chapter answers a different question: what exactly is GitHub? In short, **Git is the tool and GitHub is the platform**. Git handles version control itself, while GitHub adds a whole set of online collaboration features on top of Git: hosting repositories, discussing problems, reviewing changes, running checks automatically, publishing websites, and letting people all over the world take part in open-source projects. Once you can tell the two apart, you will never confuse "what the tool can do" with "what the platform provides" as you learn each GitHub feature.
:::

## 1-1 Git Is the Tool, GitHub Is the Platform

**Git** is a version control tool installed on your computer. Even with no network at all, you can still create a repository locally, make commits, create branches and merge them. Git itself knows nothing about "accounts" and has no web interface; it is simply a program that manages version history, and anyone can use it for free.

**GitHub**, by contrast, is a website platform run by the GitHub company, which belongs to Microsoft. It provides servers that host Git repositories, so you can push a local project online for backup and sharing; at the same time it adds many features around the repository that Git itself does not have, such as issues, pull requests, browsing files on the web, search, notifications and permission management.

The relationship between the two can be understood with an analogy:

```text
Git    = a camera (the tool, for taking and keeping photos)
GitHub = a photo-sharing website (the platform, for storing, sharing, commenting and organizing)
```

Without a camera, the website has no photos to hold; without the website, the photos you took still exist, but nobody else can see them. Likewise, without Git, a repository on GitHub would have no version history; without GitHub, your Git repository still works perfectly well, you just have no place for online collaboration.

| Compared item | Git | GitHub |
| --- | --- | --- |
| What it is | A version control tool | An online collaboration platform |
| Where it runs | Your computer (works offline) | GitHub servers (needs a network) |
| Main jobs | Recording versions, branching, merging | Hosting, discussion, review, automation, publishing |
| Account needed? | No | Yes (not for browsing public projects) |
| Alternatives | Other version control tools | GitLab, Bitbucket, Gitea and others |

The last row is worth noting: GitHub is not the only choice. Because Git is an open tool, the same repository can be hosted on several platforms at once and moved at any time; but platform data such as issues, pull request threads and stars belong to GitHub itself and may not come along intact when you move. That is the most practical difference between "tool" and "platform": **your code history belongs to you, while the record of interactions on the platform depends on the platform**.

There is another common misunderstanding: the "green buttons" and the web editor on GitHub are not part of Git. When you edit a file directly on the GitHub website and save it, GitHub servers create a commit for you behind the scenes; the copy on your computer does not update automatically, and you still need to pull the latest version back. Understanding this saves you from wondering why "I changed it on the web, but nothing changed on my computer."

:::tip[💡 Tip]
To judge which side a feature belongs to, ask one question: "Can I still do this with the network disconnected?" Anything you can finish locally and offline is Git at work; anything that requires signing in to a website and being seen by others belongs to the GitHub platform.
:::

:::warning[⚠️ Common mistakes]
Treating GitHub as a "cloud drive" is a common misunderstanding. GitHub hosts repositories with version history; it is not suited to storing large binary files, videos or personal backups. Pushing passwords or keys to a public repository is even more dangerous: even if you delete them later, they may still be found in the history.
:::

:::example[📝 Example 1: Does this belong to Git or to GitHub?]
**Question**: Decide whether each of the following belongs to the Git tool or the GitHub platform: A. Making a commit on a train with no network; B. Commenting on someone else's pull request on the web; C. Moving a repository from GitHub to another platform and continuing to use it there.

**Steps**:

1. A needs no network and no account; it is work done by the local tool, so it belongs to Git.
2. B requires signing in to the website and interacting with other people, so it is a GitHub platform feature.
3. C is possible precisely because the repository itself is in Git format and is not locked to a single platform; but platform data such as discussion threads may not move with it.

**Answer**: A belongs to Git; B belongs to GitHub; C shows that a Git repository is portable, while platform data depends on the platform.
:::

:::example[📝 Example 2: Changed on the web, unchanged on the computer?]
**Question**: Mei edited the README directly on the GitHub website and saved it, then opened the same file on her computer and could not see the change. What did she do wrong?

**Steps**:

1. Editing on the web means GitHub servers created a new commit for her, stored in the remote repository.
2. The local copy on her computer is still at the old version; Git does not synchronize automatically.
3. She needs to pull the new remote commit back to her computer before the file will update.

**Answer**: She did nothing wrong; her local copy simply has not synchronized yet. Pulling the latest remote version back will fix it.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which sentence most accurately describes the relationship between Git and GitHub?**
- [ ] GitHub is the new version of Git; once you install GitHub you no longer need Git
- [x] Git is a version control tool, and GitHub is a platform that provides hosting and collaboration on top of Git
- [ ] Git is a paid product released by the GitHub company

> Explanation: Git is a tool anyone can use for free, while GitHub is a website platform that hosts repositories and provides collaboration features; the two are not the same thing.

**2. With no network at all, which of the following can you still do?**
- [ ] Open a new issue on GitHub
- [ ] Receive notifications about someone else's pull request
- [x] Make a commit and create a new branch in a local repository

> Explanation: Commits and branches are work Git does locally and need no network; issues and notifications are platform features and require a connection.

**3. When moving a repository from GitHub to another platform, which part is most likely to be left behind?**
- [x] The discussion records of issues and pull requests
- [ ] The version history of the files
- [ ] Branches and tags

> Explanation: Version history, branches and tags belong to the Git repository itself and can be moved in full; discussion threads, stars and the like are platform data and may not come along.

**4. After you edit a file directly on the GitHub website and save it, what happens to the file on your computer?**
- [ ] It updates automatically right away
- [x] It does not update automatically; you need to pull the new remote commit back to your computer
- [ ] It is deleted by GitHub

> Explanation: Editing on the web creates a new commit on the remote; your local copy only gets the latest content when you synchronize it yourself.
:::

## 1-2 What You Will Find on GitHub

Once you sign in to GitHub, you will meet a few core concepts. Later chapters of this book go into each of them in depth; here we first build the overall map.

A **repository (repo for short)** is the home of a project: files, version history and the README all live here. Every repository has a URL in the form `github.com/owner/repository-name`. At the top right of a repository page there are a few buttons you will use often: **Watch** (subscribe to notifications), **Fork** (copy the repository into your own account) and **Star** (mark it as appreciated or saved).

An **issue** is a place to discuss and track matters: reporting a bug, suggesting a feature or asking a question can all start as an issue. Each issue has a number, labels, an assignee and a discussion thread, and it can be closed once the matter is dealt with.

A **pull request (PR)** is the mechanism for proposing a change and asking for it to be merged. You make your changes on your own branch or fork, open a PR, and the maintainer can view the differences line by line, comment, request changes, and finally decide whether to merge. The PR is the core workflow of open-source collaboration.

**GitHub Actions** is the automation service: when someone pushes code or opens a PR, it automatically runs tests, checks formatting, builds the project, and can even deploy it. Its configuration files live in the `.github/workflows/` folder of the repository and use the YAML format.

**GitHub Pages** publishes the static files in a repository (HTML, CSS, JavaScript) as a website. It is commonly used for project documentation, personal websites or portfolios, and the URL is usually `owner.github.io/repository-name`.

**Discussions** is the community discussion area, suited to open-ended questions, announcements, polls and casual chat. The difference from issues is this: issues track "things that need to be dealt with", while Discussions holds "topics people want to talk about", which do not necessarily need a conclusion.

An **organization** is a kind of account owned jointly by many people. A personal account belongs to one person, while an organization can invite many members and set up teams and permissions, so a project does not depend on one person's account. Many well-known open-source projects live under organizations.

Besides these core features, a repository page also has a few supporting sections; knowing them helps you get started faster:

| Section | Purpose |
| --- | --- |
| Code | Browse files, the README and branches |
| Issues | View and open matters awaiting attention |
| Pull requests | View changes awaiting review |
| Actions | View the results of automation jobs |
| Projects | Plan work progress with boards or tables |
| Wiki | Store project documentation (not enabled on every project) |
| Security | View the security policy and how to report vulnerabilities |
| Insights | View statistics such as contributors and commit frequency |

Not every project enables all of these tabs; maintainers can switch them on or off as needed. When you first browse a project, there is no need to open each one; start with the README on the Code tab, then head to Issues or Discussions depending on your purpose.

Putting it all together, the daily life of an active project looks roughly like this:

```text
Someone finds a problem  -> opens an issue to discuss it
Someone starts fixing it -> opens a pull request
Actions runs tests automatically -> results appear on the PR
Maintainer approves in review -> merged, and the issue closes automatically
Pages updates automatically -> the documentation site shows the latest content
```

:::tip[💡 Tip]
To get to know a project quickly, look at the "About" box on the right side of the repository page: it usually has a one-line description, a website link and topic tags, and it is the project name card written by the maintainer.
:::

:::warning[⚠️ Common mistakes]
A star is neither a "download" nor a "subscription to updates": starring only saves the project and shows support, and brings no notifications. To follow a project's activity, use Watch; to get your own copy of the code, use Fork or copy it to your computer directly.
:::

:::example[📝 Example 1: Issue or Discussions?]
**Question**: Hua wants to ask a project maintainer: "Have you considered supporting a Traditional Chinese interface? I would like to hear what everyone thinks." Should he open an issue or post in Discussions?

**Steps**:

1. This is an open-ended proposal; he wants to gather opinions, and nobody necessarily needs to start work right away.
2. Issues suit tracking concrete matters, such as the to-do item "the interface lacks a Traditional Chinese translation".
3. Discussions suits open discussion; if the discussion leads to a decision to do it, an issue can then be opened to track progress.

**Answer**: Discuss it in Discussions first; once there is a consensus, open an issue to track the actual work.
:::

:::example[📝 Example 2: Reading a repository URL]
**Question**: What does the URL `github.com/example-team/notes-app` mean? If this project publishes a documentation site with GitHub Pages, what form would the URL probably take?

**Steps**:

1. The first part of the URL, `example-team`, is the owner, which may be a personal account or an organization.
2. The second part, `notes-app`, is the repository name.
3. The default form of a Pages site is `owner.github.io/repository-name`.

**Answer**: This is the notes-app repository owned by example-team; its documentation site would be roughly `example-team.github.io/notes-app`.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which of the following is the main tool on GitHub for tracking bug reports and feature suggestions?**
- [x] Issue
- [ ] GitHub Pages
- [ ] Star

> Explanation: Issues record and track matters awaiting attention; Pages is a service for publishing websites, and a star is only a bookmark.

**2. What is the main purpose of GitHub Actions?**
- [ ] Storing large video files
- [x] Automatically running tests, builds and similar jobs when code is pushed or a PR is opened
- [ ] Replacing the branching feature of Git

> Explanation: Actions is the automation service, commonly used for automatic testing, checking and deployment.

**3. What is the difference between Fork and Star?**
- [ ] The two are exactly the same
- [ ] Fork is a bookmark and Star copies the project
- [x] Fork copies the repository into your own account, while Star only bookmarks it and shows support

> Explanation: To start changing someone else's project you usually fork it first; starring copies no files and brings no notifications.

**4. What is the biggest difference between an organization and a personal account?**
- [x] An organization can be managed jointly by many people and suits team and community projects
- [ ] An organization cannot create repositories
- [ ] All repositories of an organization must be public

> Explanation: An organization lets a project belong to a team jointly, with members and permissions, instead of depending on a single personal account.
:::

## 1-3 The Line Between Public and Private, Free and Paid

When you create a repository, the first important choice is its visibility:

| | Public | Private |
| --- | --- | --- |
| Who can see it | The whole world, including people who are not signed in | Only you and the collaborators you invite |
| What belongs there | Open-source projects, portfolios, documentation | Unpublished work, internal company projects, practice |
| Can it be searched? | Yes, it appears in search results | No |
| Can it be changed later? | It can be made private (with conditions) | It can be made public |

Two ideas must be established first. First, **public means the whole world can see it, including every line in your commit history**. A password or key that was once pushed may already have been copied by others or may remain in the history, even if you later delete the file; the correct response is to change that password immediately, not merely to delete the file. Second, before making a private repository public, check the entire history: past commits may contain a private email address, internal links or content that should not be public, and all of it will be exposed once the repository goes public.

As for free versus paid, the free plan of GitHub is already quite generous for personal learning and open source: unlimited public and private repositories, unlimited collaborators, and core features such as issues, PRs and Pages are all available. Paid plans (such as the personal Pro plan, the Team plan and the Enterprise plan) mainly add:

- More Actions execution minutes and storage space (the automation allowance for private repositories is more limited).
- Advanced security and management features, such as finer permission control, audit logs and single sign-on.
- A larger allowance for Codespaces (the cloud development environment).
- Priority technical support.

In other words, **paying buys allowance and management features, not "the ability to use GitHub"**. Students and open-source maintainers can also apply for education or open-source related benefits from GitHub to get some paid features. Exact allowances and prices change over time, so check the official GitHub pricing page before relying on them.

To judge whether a project should be public or private, ask three questions: Does the content contain secrets (passwords, personal data)? Am I allowed to publish it (a company or school project may have rules)? Would making it public benefit me (a portfolio, open-source collaboration, letting people report problems)? If all three are fine, public is usually the better choice, because it lets others see, learn from and take part in your work.

:::tip[💡 Tip]
A practice repository can start out private; once the README is tidy and you have confirmed there is no sensitive content, you can make it public. The timing of going public is yours to decide; there is no need to broadcast to the whole world on day one.
:::

:::warning[⚠️ Common mistakes]
"I made my private repository public, but an old commit contains my private email address" is an exposure that cannot be undone. Check the history before going public; if it already contains sensitive data, it is better to create a brand-new, clean repository and upload again.
:::

:::example[📝 Example 1: Should this project be public?]
**Question**: Mei built a small expense-tracking tool and wants to put it on GitHub as part of her portfolio. Her own database password is hard-coded in the code. What should she do?

**Steps**:

1. A portfolio suits being public, but a password must never appear in a public repository, and the history will keep it.
2. She should first move the password out of the code, using an environment variable or a configuration file instead, and keep that configuration file out of version control.
3. Because the password was once written into a commit, she should also change that password, then create a clean history before going public.

**Answer**: Remove and change the password, clean up the history, and only go public after confirming there is no sensitive content.
:::

:::example[📝 Example 2: Is the free plan enough?]
**Question**: A student wants to keep three public projects and two private practice repositories on GitHub, and to publish a personal website with Pages. Does he need to pay?

**Steps**:

1. The free plan allows unlimited public and private repositories, and Pages is available too.
2. He has no need for large amounts of private automation or team management, so he does not hit the limits of the free allowance.
3. The free plan is therefore enough; if he later needs more allowance, he can consider upgrading or applying for student benefits.

**Answer**: No payment is needed; the free plan already covers his needs.
:::

:::quiz[🧠 Quiz 1-3]
**1. Who can see the contents of a public repository?**
- [ ] Only people who follow you
- [x] The whole world, including people who are not signed in to GitHub
- [ ] Only paying users

> Explanation: Public means anyone can browse and copy it, including the contents of the commit history.

**2. If you accidentally push a password to a public repository, what is the correct response?**
- [ ] Deleting the file makes it fine
- [ ] Renaming the repository
- [x] Change the password immediately and clean the sensitive content out of the history

> Explanation: Deleting the file cannot erase the history or stop content that has already been copied; changing the password is what actually stops the bleeding.

**3. What do the paid plans of GitHub mainly add?**
- [x] A larger automation allowance and advanced management and security features
- [ ] The ability to use Git commands
- [ ] Making public repositories visible only to you

> Explanation: The core features are already available for free; paying buys allowance, permission management, support and other advanced items.

**4. Before making a private repository public, what should you check most carefully?**
- [ ] Whether the repository name is long enough
- [x] Whether the entire commit history contains private data or secrets
- [ ] Whether there are enough stars

> Explanation: Going public exposes the whole history, so sensitive content in past commits must be dealt with first.
:::

## 1-4 How to Browse an Unfamiliar Project

GitHub holds hundreds of millions of repositories. Learning to judge within a few minutes whether an unfamiliar project "is what it claims, can be used, and is worth joining" is a basic skill on this platform. You can look at five places in order.

**First, the README.** This is the face of the project; it usually explains what the project does, how to install it, how to use it, and whether there are examples. A README that is written clearly, with screenshots or examples, usually means the maintainer cares about users; with a project that has only a one-line title, be a little more careful before using it.

**Second, the license.** The `LICENSE` file in the root of the repository states the conditions under which you may use, modify and distribute the code. Common licenses such as MIT and Apache-2.0 are quite permissive; GPL requires derivative works to be published under the same license. **A project with no license file is, by legal default, "all rights reserved"**: even though the code is publicly visible, you may not simply copy and use it.

**Third, activity.** Look at the time of the most recent commit, how quickly issues and PRs get replies, and whether releases are published regularly. A project with no updates for two years and unanswered issues may have stopped being maintained; before using it, think about the fact that if you hit a problem, nobody may deal with it. If the repository page shows "Archived", the maintainer has made clear that it will no longer be updated and can only be browsed read-only.

**Fourth, the contribution guide.** `CONTRIBUTING.md` explains how to take part: how to report problems, the code style, whether you need to open an issue for discussion first, whether AI-assisted contributions are accepted, and so on. `CODE_OF_CONDUCT.md` is the community code of conduct. Reading these two files before joining in is basic courtesy, and it also saves you from wasted effort.

**Fifth, community signals.** Star counts, fork counts and the number of contributors can be a reference, but do not worship them: many stars only mean a project is popular, not that it is high quality or still maintained; a small, focused project may be very reliable even with few stars. Treat stars as a "fame indicator" and the README, license and activity as "quality indicators", and look at both together for an accurate picture.

```text
Five-minute checklist for browsing a project
[ ] README: What does it do? How do I install it? Are there examples?
[ ] LICENSE: May I use it? Under what conditions?
[ ] Activity: Updated recently? Do issues get replies?
[ ] CONTRIBUTING: What rules must I follow to take part?
[ ] Community signals: Many stars and contributors? (For reference only)
```

:::tip[💡 Tip]
The "Releases" section on the right side of a repository page shows the official versions and their release notes; when using someone else's project, prefer an officially released version over grabbing the latest code still under development.
:::

:::warning[⚠️ Common mistakes]
"The code is sitting publicly on GitHub, so I can take it and use it however I like" is a mistaken idea. No license file means all rights are reserved; and even with a license, you must follow its conditions, such as keeping the copyright notice.
:::

:::example[📝 Example 1: Can this project be used?]
**Question**: Hua found an image-processing library: the README has installation instructions and examples, it carries an MIT license, there was a commit last week, and issues get replies within two days on average. Assess whether it suits use in his own project.

**Steps**:

1. The README is clear, which means it is easy to get started with.
2. The MIT license is permissive; keeping the copyright notice is enough to use it.
3. It has recent updates and issues get replies, so its maintenance is healthy.

**Answer**: It suits use; remember to follow the MIT license and keep the original author's copyright and license notices.
:::

:::example[📝 Example 2: Lots of stars, but...]
**Question**: Another project has twenty thousand stars, but its last commit was three years ago, hundreds of issues have no replies, and the page shows Archived. Should Mei adopt it just because of the many stars?

**Steps**:

1. Stars reflect past fame, not whether anyone still maintains the project now.
2. Archived means the maintainer has shelved the project and no longer accepts changes or reports.
3. Adopting an unmaintained project means handling security or compatibility problems on your own.

**Answer**: Do not look only at stars; for a project that is archived and long unupdated, you must assess the cost of maintaining it yourself before using it.
:::

:::try[🧪 Try it]
1. Search GitHub for a topic that interests you (for example "notes" or "weather") and open one of the repositories.
2. Go through this section's checklist item by item: README, LICENSE, most recent commit, CONTRIBUTING (if there is one), and the star count.
3. Write down your judgement in three sentences: what it does, whether you may use it, and how its maintenance looks.
4. Then find an archived project and compare how the two differ on the page.
:::

:::challenge[🔥 Challenge]
1. Find two projects with similar features and compare their licenses, activity and documentation quality; write down which one you would choose and why.
2. Think about this: if a project has no LICENSE but the author writes "feel free to use it" in the README, how does the legal effect differ from a formal license? Read the explanation on choosealicense.com, then explain it in your own words.
3. Look at the issue list of an open-source project you use often: how does the maintainer categorize problems with labels? Which issues are pinned or marked "good first issue"? How does that help new participants?
:::

:::key[🔑 Key terms]
**Git**: the version control tool that runs on your own computer and works offline. **GitHub**: the online platform that hosts Git repositories and provides collaboration features. **Repository**: the unit that stores a project's files and version history. **Issue**: a discussion thread for tracking bugs, suggestions and to-do items. **Pull request (PR)**: the mechanism for asking for changes to be merged into a target branch after review. **Fork**: copying someone else's repository into your own account. **Star**: a bookmark showing support; it brings no notifications. **Watch**: subscribing to update notifications for a repository. **GitHub Actions**: the service that automatically runs tests, builds and deployments. **GitHub Pages**: publishing the static files of a repository as a website. **Discussions**: the open community discussion area. **Organization**: a kind of account managed jointly by many people. **License**: the legal document that sets the conditions for using code; no license means all rights are reserved. **Archived**: the repository has been shelved and the maintainer no longer updates it.
:::

:::quiz[🧠 Quiz 1-4]
**1. What does it mean when a public project has no LICENSE file?**
- [ ] It can be used freely with no restrictions at all
- [x] All rights are reserved by default, so it cannot simply be copied and used
- [ ] The project has been deleted

> Explanation: Being publicly visible is not the same as being licensed for use; with no license file, the author reserves all rights.

**2. Which combination of signals most reliably shows whether a project is still maintained?**
- [x] Recent commits, how quickly issues get replies, and the state of releases
- [ ] The total star count
- [ ] The length of the repository name

> Explanation: Activity means updates and replies; stars only reflect fame and cannot prove a project is still maintained.

**3. Before joining a project, which file should you read first?**
- [ ] The advertising copy of the project
- [x] The CONTRIBUTING.md contribution guide
- [ ] The maintainer's personal diary

> Explanation: The contribution guide explains the rules and process for taking part; reading it first avoids work that does not meet the project's requirements.

**4. What does it mean when a repository shows "Archived"?**
- [ ] The project is under rapid development
- [ ] The project requires payment to view
- [x] The maintainer has shelved the project; it is no longer updated and can only be browsed read-only

> Explanation: Archiving is the maintainer's clear signal that maintenance has stopped, so assess the cost of maintaining it yourself before using it.
:::

:::exam[🏆 Final exam: Chapter 1]
**1. Which of the following best explains the difference between Git and GitHub?**
- [ ] Git is a website and GitHub is a tool
- [x] Git is a version control tool and GitHub is a hosting and collaboration platform
- [ ] The two are the same product from the same company

> Explanation: Git handles version history on your own computer, while GitHub provides hosting, discussion and review services online.

**2. With no network, which of the following cannot be done?**
- [ ] Creating a new branch locally
- [ ] Viewing the local commit history
- [x] Replying to someone else's issue on GitHub

> Explanation: Branches and history are local Git work; replying to an issue requires connecting to the platform.

**3. What is the main purpose of a pull request?**
- [x] To propose changes, have them reviewed and discussed, and ask for them to be merged
- [ ] To make a repository private
- [ ] To buy a paid plan

> Explanation: The PR is the core of collaboration: show the differences, accept review, and merge once approved.

**4. If you want tests to run automatically when someone pushes code, which feature should you use?**
- [ ] GitHub Pages
- [x] GitHub Actions
- [ ] Discussions

> Explanation: Actions handles automated workflows such as testing, building and deployment.

**5. What is GitHub Pages suited to?**
- [ ] Storing private passwords
- [ ] Replacing a database
- [x] Publishing the static files of a repository as a website

> Explanation: Pages publishes static files such as HTML, CSS and JavaScript as a public website.

**6. What is the main difference between issues and Discussions?**
- [x] Issues track things that need to be dealt with, while Discussions holds open-ended topics
- [ ] Only maintainers can open issues, while anyone can open Discussions
- [ ] There is no difference between the two

> Explanation: Use an issue when a conclusion and progress tracking are needed; open discussion, announcements and polls suit Discussions.

**7. Which sentence about public repositories is correct?**
- [ ] Only people who are signed in can see them
- [x] The whole world can see them, including the commit history
- [ ] After a file is deleted, its content in the history disappears automatically

> Explanation: Public means anyone can browse the entire history, and deleting a file does not erase past commits.

**8. After pushing a password to a public repository, what is the first thing to do?**
- [x] Change that password immediately
- [ ] Wait for GitHub to handle it automatically
- [ ] Rename the repository

> Explanation: The password may already have been copied; changing it is what actually stops the bleeding, and cleaning the history comes after.

**9. What is the main difference between the free plan and the paid plans?**
- [ ] The free plan cannot create private repositories
- [ ] The free plan cannot use pull requests
- [x] Paid plans provide a larger allowance and advanced management and security features

> Explanation: The core features are already available for free; paying buys allowance and advanced features.

**10. When browsing an unfamiliar project, which of the following should not be the sole basis for judging quality?**
- [ ] Whether the README is clear
- [x] The star count
- [ ] Whether there is a license file

> Explanation: Stars only reflect fame; quality must be judged from the documentation, the license and maintenance activity.
:::
