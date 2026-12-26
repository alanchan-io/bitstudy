---
title: 'Creating and Managing Repositories'
order: 3
level: 2
minutes: 24
summary: 'Learn to create a GitHub repository and complete its basic settings, write a good README, add topics and a homepage link, and use collaborator permissions, branch protection and CODEOWNERS to manage who can change what.'
---

:::note[📌 Chapter overview]
A repository is the home of a project on GitHub: code, documentation, issues and pull requests all live in the same place. This chapter focuses on management at the platform level: how to choose the name, description and visibility when creating one, how to write a README people can understand, how to use topics and a homepage link to make a project easier to find, and how to set collaborator permissions and branch protection so important branches are not changed by accident. Git commands themselves were covered in *Version Control with Git* and are not retaught here.
:::

## 3-1 Creating a Repository and Basic Settings

Click "+" at the top right of GitHub and choose "New repository", or click "New" on the "Repositories" tab of your profile, and you will reach the page for creating a repository. On the surface there are only a few fields, but each one affects how other people understand and use your project, so each is worth thinking through.

The **repository name** is part of the URL, for example `github.com/your-account/project-name`. A good name is short, says what the project is for, and uses lowercase English letters, digits and hyphens, such as `weather-app` or `study-notes`. Avoid spaces, Chinese characters or overly long sentences, because the name appears in URLs, commands and links. The name can be changed later and GitHub will redirect the old URL to the new one, but old links already written into other people's documents or code may still break, so getting the name right at the start saves the most trouble.

The **description** is a one-sentence explanation shown at the top of the repository page and in search results. A good description answers "what is this, and who is it for", for example "A free little tool for practising typing in the browser". A description is not advertising copy and needs no exaggeration; accurate and specific is enough.

**Visibility** decides who can see the repository:

| Option | Who can see it | What it suits |
| --- | --- | --- |
| Public | Everyone, including people without a GitHub account | Open-source projects, portfolios, learning results you want to share |
| Private | Only you and the collaborators you invite | Unfinished work, notes containing personal data, internal company projects |

Repositories owned by an organization may also have an Internal option, open to all members of the organization. When choosing visibility, remember: anyone can copy the contents of a public repository, and even if you later make it private, copies already downloaded or reposted cannot be taken back. Passwords, keys, personal documents and other sensitive data should therefore never go into any repository, and certainly not a public one.

At the bottom of the creation page there are three "initialize" options; ticking them makes GitHub generate the corresponding files automatically:

- **Add a README file**: generates `README.md`, the face of the project, covered in detail in the next section.
- **Add .gitignore**: choose a template by language or framework to automatically ignore files that should not be committed, such as build output, dependency folders and local settings.
- **Choose a license**: choose a license template that tells others under what conditions they may use, modify and redistribute your code; common ones are MIT, Apache-2.0 and GPL-3.0.

If the project is to be shared publicly in the future, choosing all three is recommended: the README helps people understand it, the .gitignore keeps the repository clean, and the license tells others the rules of use. A public project with no license file is, in legal terms, "all rights reserved": others can see the code, but have no clear permission to copy and use it.

:::tip[💡 Tip]
Before creating a repository, settle on a one-sentence description and three to five keywords. The description goes into Description, and the keywords can later become topics (section 3-3), so the project is easy to understand and search for from day one.
:::

:::warning[⚠️ Common mistakes]
Committing a file containing a password or API key to a public repository and later deleting that file does no good, because it can still be found in the Git history. The correct approach: keys always live outside the repository (for example in environment variables or the Secrets settings of the platform), and if one is accidentally made public, revoke it at the service provider immediately and have a new key issued.
:::

:::example[📝 Example 1: Should this project be public or private?]
**Question**: Ming built a small tool for memorizing vocabulary and wants to share it with classmates and gather feedback; he also has a repository holding a personal diary and account memos. Which visibility should each one use?

**Steps**:

1. The vocabulary tool is meant for others to see, use and report problems with, so Public suits it.
2. The diary and account memos contain personal data and must be Private, and account passwords themselves should not be written into any file and committed at all.
3. Even choosing Private only means others cannot see it; it does not mean passwords can be stored there safely.

**Answer**: Public for the vocabulary tool; Private for the diary, and passwords should not be stored in a repository.
:::

:::example[📝 Example 2: How to choose the initialize options]
**Question**: Hua is creating a public Python practice project and hopes classmates can freely copy and modify it. How should the three initialize options be chosen at creation?

**Steps**:

1. Tick Add a README file so the project has an explanatory page.
2. Choose the Python template for .gitignore to ignore output such as `__pycache__`.
3. Choose the MIT license, allowing others to use and modify freely as long as the license notice is kept.

**Answer**: Choose all three: a README, the Python .gitignore, and the MIT license.
:::

:::quiz[🧠 Quiz 3-1]
**1. Which style suits a repository name best?**
- [x] Lowercase English letters, digits and hyphens, for example `weather-app`
- [ ] A complete Chinese sentence
- [ ] A long name containing spaces and special symbols

> Explanation: The name appears in URLs and commands, so short lowercase English with hyphens is easiest to type and share.

**2. After a public repository is made private, what happens to content that was public before?**
- [x] Copies that others have already downloaded or made still exist and cannot be taken back
- [ ] All copies are automatically deleted from other people's computers
- [ ] GitHub notifies everyone to delete their copies

> Explanation: Content that was public may already have been copied; making it private does not take it back, so sensitive data should never go in from the start.

**3. What does it mean when a public project has no license file?**
- [x] Others can see the code but have no clear permission to copy and use it
- [ ] Anyone can use it freely without restriction
- [ ] GitHub automatically adds an MIT license to the project

> Explanation: No license means all rights are reserved; if you want others to use it legally, add a license file yourself.

**4. What is the main purpose of a .gitignore template?**
- [x] Ignoring build output, dependencies and other files that should not be committed
- [ ] Encrypting the contents of the repository
- [ ] Making the repository private

> Explanation: .gitignore tells Git which files not to track, keeping the repository clean.
:::

## 3-2 Writing a Good README

The README is the first thing a visitor sees on entering a repository, displayed below the file list. Many people spend only a dozen seconds deciding whether to keep looking at a project, and the README is everything in those seconds. A good README does not need to be long, but it should answer the questions in a visitor's mind in order: What is this? What does it look like? How do I install it? How do I use it? Where do I go if something goes wrong? What is the license?

A suggested structure is as follows:

```markdown
# Project name

One sentence explaining what this project is and what problem it solves.

![Screenshot](docs/screenshot.png)

### Features
- Feature one
- Feature two

### Installation
(Installation steps, one per line, with commands)

### How to use
(The smallest working usage example)

### Frequently asked questions
(Optional)

### License
MIT, see the LICENSE file for details.
```

A few writing points:

- **The first sentence matters most.** Do not open with something information-free like "This is a program I wrote"; state the purpose directly, for example "A small tool that exports a school timetable as a calendar file".
- **Screenshots or a demonstration.** For a project with a screen, include a screenshot; for a command-line tool, include sample output. Put images in the `docs/` or `assets/` folder of the repository and reference them with a relative path, so the images are kept together with the project.
- **Installation steps must be followable.** State what environment is needed (for example the Python version) and give the command for each step, so someone meeting the project for the first time can succeed. The fewer and more specific the steps, the better.
- **Give the smallest usage example.** Start with an example that runs right away and add advanced usage later; do not list every option at the beginning.
- **Link to the license and how to contribute.** At the end, state the license name and link to `LICENSE`; if you welcome participation, add how to report problems and how to submit changes.

READMEs are written in Markdown: `#` is a heading, `-` is a list, three backticks wrap a code block, and `![description](path)` inserts an image. When editing a README on the GitHub website, you can switch to the Preview tab to preview the result live and confirm the layout is right before committing.

Maintenance matters too: when features change or the installation method changes, the README must be updated to match. An out-of-date README confuses people more than no README at all, because visitors follow the wrong steps and then assume the problem is theirs.

:::tip[💡 Tip]
After writing the README, pretend you are seeing this project for the first time, read only the first ten lines, and ask yourself three questions: Do I know what this is? Do I know how to get started? Do I know where to ask for help? If all three answers are "yes", the README passes.
:::

:::warning[⚠️ Common mistakes]
A README that contains only the project name and one line of "welcome", with no installation or usage instructions. Visitors cannot get started and simply leave, and the maintainer keeps receiving avoidable "how do I use this" questions. At the very least, add installation steps and one usage example.
:::

:::try[🧪 Try it]
1. Open one of your repositories and check whether the README contains: a one-sentence explanation, installation steps, a usage example, and a license statement.
2. Fill in whichever item is missing; if the project has a screen, take a screenshot, put it in the `docs/` folder and reference it in the README.
3. Preview the layout with Preview and confirm that heading levels and code blocks display correctly before committing.
:::

:::example[📝 Example 1: Which opening is better?]
**Question**: Two README openings: A. "This is a program I wrote; I hope everyone likes it." B. "A small tool that exports a school timetable as an .ics calendar file, with support for importing into a phone calendar." Which is better, and why?

**Steps**:

1. A does not explain what the program is for, so readers cannot judge whether they need it.
2. B explains in one sentence the feature (exporting a timetable), the form (an .ics file) and the use (importing into a calendar).
3. After reading B, a visitor can decide whether to keep reading.

**Answer**: B is better, because it answers "what is this and what is it for" in one sentence.
:::

:::example[📝 Example 2: Where should a screenshot go?]
**Question**: Mei wants to put a screenshot of her program in the README. Where should the image file go, and how should it be referenced?

**Steps**:

1. Create a `docs/` folder in the repository, save the screenshot as `docs/screenshot.png` and commit it.
2. Reference it in the README with a relative path: `![Program screen](docs/screenshot.png)`.
3. This way the image is kept with the repository and is there when others copy the project, without depending on an external image host.

**Answer**: Put the image in the `docs/` folder of the repository and reference it in the README with a relative path.
:::

:::quiz[🧠 Quiz 3-2]
**1. What should the first sentence of a README say?**
- [x] One sentence explaining what the project is and what problem it solves
- [ ] A self-introduction by the author
- [ ] The complete changelog

> Explanation: Visitors first need to know what the project is for before deciding whether to keep reading the installation and usage instructions.

**2. How should screenshots in a README be stored?**
- [x] In a folder of the repository, referenced with a relative path
- [ ] Only on the desktop of your own computer
- [ ] Uploaded to an unknown free image host, then linked

> Explanation: Images kept with the repository are the most reliable; they are not lost when the project is copied and do not depend on an external service surviving.

**3. Which way of writing installation steps is best?**
- [x] State the required environment and give a directly followable command for each step
- [ ] Write only "please search for the installation method yourself"
- [ ] List all advanced options at once, in no particular order

> Explanation: Specific, followable steps let someone meeting the project for the first time get started successfully.

**4. After a feature update, how should the README be handled?**
- [x] Update the installation and usage instructions to match, so stale content does not mislead visitors
- [ ] Never modify the README
- [ ] Delete the README and start over

> Explanation: Out-of-date instructions make visitors follow the wrong steps; maintaining the README is part of maintaining the project.
:::

## 3-3 Topics, the Homepage Link and Tidying Repositories

A project also needs to be findable, however well it is made. The "About" section on the right side of a GitHub repository page has three things you can set: the description, the homepage link (Website) and topics. Click the gear icon beside About to edit them.

The **homepage link (Website)** suits the official website of the project, a live demonstration or a documentation page. When a visitor has read the README and wants to try it right away, this link is the fastest route. If the project itself has a deployed website (for example GitHub Pages, covered in Chapter 8), be sure to fill in the URL here.

**Topics** are tags marking the subject, language and purpose of a project, for example `python`, `web-app`, `education` and `beginner-friendly`. Topics are shown on the repository page; clicking any tag shows other projects on the same topic, and search can also filter by tag. Principles for choosing them:

- Choose words people really search for: one or two each for language, framework and purpose.
- Use lowercase English letters, digits and hyphens; a repository can have at most 20.
- Do not pile on unrelated tags; inaccurate tags only stop the people who truly need the project from finding you.

When tidying repositories, there are a few more management operations to know, all on the "Settings" page of the repository:

| Operation | Effect | When to use it |
| --- | --- | --- |
| Rename | The URL changes and the old URL redirects automatically | When the name was wrong or the project is renamed |
| Transfer | Hands the repository to another account or organization | When the project changes owner or moves into an organization |
| Archive | Becomes read-only; no more commits or issues | When the project ends maintenance but you want to keep the content |
| Delete | Permanently removes the repository and all its records | When you are certain it is completely unneeded |

The difference between archiving and deleting is important: after archiving, the content is still visible and copyable, just no longer changeable, which suits a project that is "finished and no longer maintained"; deleting is irreversible, and issues, pull requests and history all disappear. Before deletion, GitHub asks you to type the repository name to confirm, and that step exists to make you stop and think it through. If you only want to pause maintenance for a while, archive first and do not delete.

Settings also let you switch features on and off: a project that does not need issues can turn off the Issues tab, and one with no discussion needs can turn off Discussions. The fewer the features, the less likely visitors are to end up in the wrong place; but public projects usually keep Issues so users have somewhere to report problems.

:::tip[💡 Tip]
Review your list of repositories from time to time: fill in descriptions and topics for those still maintained, archive those that have ended, and delete only those you are certain you do not want. A tidy repository list is itself a clear catalogue of your work.
:::

:::warning[⚠️ Common mistakes]
Deleting old projects directly in the name of "tidying up", then discovering later that they held code or records you need. Deletion is irreversible; when unsure, archive first, because archiving can be undone at any time and deletion cannot.
:::

:::example[📝 Example 1: Choosing topics]
**Question**: A small web tool written in Python for beginners to practise typing: which topics suit it?

**Steps**:

1. Language: `python`.
2. Form and purpose: `web-app`, `typing-practice`.
3. Audience: `beginner-friendly`, `education`.
4. Avoid adding popular tags unrelated to the content.

**Answer**: `python`, `web-app`, `typing-practice`, `beginner-friendly` and `education` form a suitable combination.
:::

:::example[📝 Example 2: Archive or delete?]
**Question**: Last year Hua made a course project that is now finished and will not be updated again, but he wants to keep it as a record of his work. Should he archive it or delete it?

**Steps**:

1. He wants to keep the content for later viewing, and deleting would make all records disappear.
2. After archiving, the repository is read-only and the content remains visible and copyable, exactly matching "keep it but no longer maintain it".
3. If he wants to continue in the future, he can simply unarchive it.

**Answer**: Archive it; do not delete it.
:::

:::quiz[🧠 Quiz 3-3]
**1. What suits the homepage link (Website) in the About section?**
- [x] The official website, live demonstration or documentation page of the project
- [ ] The private social account of the author
- [ ] The homepage of any search engine

> Explanation: The homepage link lets visitors try the project or read the documentation right away; it is the main outward entrance of the project.

**2. What is the principle for choosing topics?**
- [x] Choose subject, language and purpose words that people search for and that match the content
- [ ] Add as many popular tags as possible, whether relevant or not
- [ ] Use a whole sentence as a tag

> Explanation: Topics exist so the right people can find the project; accuracy matters more than quantity.

**3. After a repository is archived, what happens?**
- [x] The repository becomes read-only; the content remains visible, but no more commits or issues are possible
- [ ] All content is permanently deleted
- [ ] The repository automatically becomes private

> Explanation: Archiving means "keep it but stop maintaining it"; deleting is the permanent removal.

**4. Before a repository is deleted, GitHub asks you to type its name to confirm. What is the purpose?**
- [x] To make the operator stop and confirm, because deletion is irreversible
- [ ] To test typing speed
- [ ] To generate a new repository name

> Explanation: Deletion removes all records with no way back, so the confirmation step is the last safeguard against mistakes.
:::

## 3-4 Collaborators, Branch Protection and Permissions

A project maintained by one person needs no complicated permissions, but as soon as you start working with others, you need to think clearly about "who can do what". Permission design on GitHub has two layers: roles at the repository level, and protection rules at the branch level.

**Collaborators** are people invited to join the repository. In "Settings → Collaborators", enter the other person's GitHub account to send an invitation; once they accept, they can take part. Repositories owned by an organization have a finer division of roles:

| Role | What they can do |
| --- | --- |
| Read | View and copy content, take part in issues and discussions |
| Triage | Manage issues and pull requests, but cannot change code |
| Write | Push branches and merge pull requests |
| Maintain | Manage settings and collaborators, but cannot delete the repository |
| Admin | All permissions, including deleting and transferring |

The principle is "grant the minimum permission needed to do the work": someone who only needs to report problems does not need Write, and someone who only helps organize issues needs only Triage. The wider the permission granted, the greater the damage from a mistaken operation or a stolen account.

**Branch protection** is a set of rules for important branches (usually `main`), set in "Settings → Branches". Common protection items include:

- **Require a pull request before merging**: no direct pushes to main; every change must go through a pull request.
- **Require approvals**: at least a specified number of reviews must approve before merging.
- **Require status checks to pass**: automatic checks (such as tests) must pass before merging.
- **Block force pushes / deletions**: force pushes and deleting the branch are forbidden, so history cannot be rewritten and the branch cannot disappear.

These rules turn team agreements into checks the platform enforces: rather than relying on everyone remembering, the system directly blocks operations that break the rules. Note that which protection features are available depends on the plan (for example, advanced protection for private repositories may require a paid plan), so go by what the page shows when you set them up.

**CODEOWNERS** is a file placed in the root of the repository, in `docs/`, or in the `.github/` folder, specifying "who is responsible for reviewing which paths". The format is one rule per line: a path pattern followed by the account of the person responsible.

```text
# Documentation is reviewed by the documentation owner
docs/            @docs-team
# Front-end code is reviewed by the front-end owner
src/frontend/    @frontend-lead
# All other files
*                @project-owner
```

When a pull request changes a matching path, GitHub automatically requests a review from that owner; if branch protection also has "Require review from Code Owners" turned on, merging must wait for the owner's approval. This turns "who knows this part of the code best" into an automatic process, with no need to find people by hand each time.

:::tip[💡 Tip]
Even with only two or three people working together, turning on the two basic protections for main, "must merge through a pull request" and "no force pushes", is recommended. They block most mistaken operations, at the cost of just one extra step in the review process.
:::

:::warning[⚠️ Common mistakes]
Making every collaborator an Admin for convenience. Any Admin can delete or transfer the repository, and if an account is stolen, the whole project could disappear. Granting the minimum permission according to the actual work needed is the safe approach.
:::

:::challenge[🔥 Challenge]
1. Design a permission table for one of your repositories: suppose there are three members, responsible for writing code, organizing issues, and only viewing results respectively; write down the role each should get and why.
2. Create a `CODEOWNERS` file in the root of the repository, assigning an owner for `docs/` and for all other files (you can use your own account for now), and observe whether opening a pull request automatically requests a review.
3. Think about this: if branch protection requires "at least one approving review" but you are the only person maintaining the project, what problem does this rule cause? How would you adjust it?
:::

:::key[🔑 Key terms]
**Repository**: the home of a project on GitHub, containing code, documentation and collaboration records. **Public / Private**: public or private visibility. **README**: the project description document shown on the repository homepage. **License**: the legal document setting the conditions under which others may use the code. **Topics**: tags marking the subject and purpose. **Archive**: making a repository read-only, stopping maintenance but keeping the content. **Collaborator**: a person invited to take part in a repository. **Branch protection**: enforced rules for important branches, such as requiring merges through a PR. **CODEOWNERS**: the file specifying the review owner for each path.
:::

:::example[📝 Example 1: Which role to grant?]
**Question**: Mei invites a classmate to help organize issues: adding labels and closing duplicates, with no need to change code. Which role should be granted?

**Steps**:

1. The work is managing issues and does not involve pushing code.
2. The Triage role can manage issues and pull requests but cannot change code, which fits exactly.
3. Granting Write or Admin would exceed the need and add risk.

**Answer**: Grant the Triage role, in line with the minimum-permission principle.
:::

:::example[📝 Example 2: Reading CODEOWNERS]
**Question**: A CODEOWNERS file contains the two lines `docs/ @docs-team` and `* @project-owner`. A pull request changes both `docs/guide.md` and `src/main.py`. Whose review will be requested?

**Steps**:

1. `docs/guide.md` matches the `docs/` rule, so @docs-team is requested.
2. `src/main.py` does not match the docs rule and falls under the `*` rule, so @project-owner is requested.
3. Both owners will automatically be requested to review.

**Answer**: Both @docs-team and @project-owner will receive a review request.
:::

:::quiz[🧠 Quiz 3-4]
**1. What is the basic principle of permission settings?**
- [x] Grant the minimum permission needed to do the work
- [ ] Giving everyone Admin is the most convenient
- [ ] Permissions do not need setting; anyone can change a public project

> Explanation: Minimum permission reduces the damage from mistaken operations and stolen accounts.

**2. In branch protection, what does "Require a pull request before merging" do?**
- [x] It prevents direct pushes to the protected branch; changes must go through a pull request
- [ ] It forbids anyone from viewing the branch
- [ ] It automatically deletes all branches

> Explanation: This rule ensures every change to main goes through the review process.

**3. What is the purpose of the CODEOWNERS file?**
- [x] It specifies the review owner for each path, and pull requests automatically request their review
- [ ] It records the list of code authors for display
- [ ] It sets the license terms of the repository

> Explanation: CODEOWNERS turns "who is responsible for which part of the code" into an automatic review-request process.

**4. Why is making every collaborator an Admin not recommended?**
- [x] An Admin can delete or transfer the repository, which is too risky
- [ ] An Admin cannot view the code
- [ ] GitHub limits each repository to one Admin

> Explanation: Admin permission covers deleting and transferring, so it should go only to people who truly need to manage the repository.
:::

:::exam[🏆 Final exam: Chapter 3]
**1. When creating a public project, which set of initialize options is most complete?**
- [x] README, .gitignore and a license template
- [ ] Create an empty repository and choose nothing
- [ ] Choose only the license and nothing else

> Explanation: The README explains the project, the .gitignore keeps it clean, and the license tells others the rules of use; each has its purpose.

**2. Which statement about a public repository is correct?**
- [x] Everyone can view and copy its contents
- [ ] Only signed-in users can view it
- [ ] Its contents are automatically encrypted

> Explanation: Public means anyone can see and copy it, so sensitive data must never go in.

**3. Which part of a README is most important?**
- [x] The opening sentence explaining what the project is and what problem it solves
- [ ] The list of acknowledgements at the end
- [ ] The complete version history

> Explanation: Visitors first judge whether the project is relevant to them before reading the installation and usage instructions.

**4. How should installation steps in a README be written?**
- [x] State the required environment and give a followable command for each step
- [ ] Write only "please search for the installation method yourself"
- [ ] List all advanced options at once

> Explanation: Specific steps let someone meeting the project for the first time get started successfully.

**5. What is the main purpose of topics?**
- [x] Marking the subject and purpose of the project so others can search for and discover it more easily
- [ ] Encrypting the repository
- [ ] Replacing the README

> Explanation: Topics are tags; clicking or searching a tag finds projects on the same subject.

**6. A project has ended maintenance but you want to keep its content. What should you do?**
- [x] Archive the repository
- [ ] Delete the repository
- [ ] Change its name to blank

> Explanation: Archiving makes the repository read-only and keeps the content; deleting is irreversible.

**7. Which statement about deleting a repository is correct?**
- [x] Deletion is irreversible, and issues and history disappear along with it
- [ ] Within 30 days after deletion, everything can be restored at any time
- [ ] Deletion affects only the local copy

> Explanation: Deletion is permanent removal, which is why GitHub asks you to type the name to confirm.

**8. Which role suits a member who only needs to help organize issues?**
- [x] Triage
- [ ] Admin
- [ ] Maintain

> Explanation: Triage can manage issues and PRs but cannot change code, in line with minimum permission.

**9. What does the branch protection rule "no force pushes" protect?**
- [x] It prevents the history of an important branch from being rewritten
- [ ] It prevents others from viewing the branch
- [ ] It prevents the repository from being searched

> Explanation: A force push rewrites history; forbidding it protects the complete record of main.

**10. When CODEOWNERS is used together with branch protection, what can be achieved?**
- [x] A PR changing a specific path must be reviewed by the owner of that path before it can be merged
- [ ] Code is automatically translated into other languages
- [ ] Unmaintained files are automatically deleted

> Explanation: With "Require review from Code Owners" turned on, the owner's approval becomes a condition for merging.
:::
