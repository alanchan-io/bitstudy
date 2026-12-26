---
title: 'Organization and Team Management'
order: 8
level: 3
minutes: 26
summary: 'Learn to manage multi-person collaboration with GitHub organizations: distinguish organizations from personal accounts, design team structures, assign repository permissions and custom roles, and build governance habits around policies, auditing and the member lifecycle.'
---

:::note[📌 Chapter overview]
When a project grows from one person to a group, permission management becomes the key question: who can see which repositories, who can merge, who can change settings, and how access is taken back when someone leaves. GitHub organizations and teams are designed for exactly this. This chapter starts with how organizations differ from personal accounts, then covers team structures and repository permission levels, and finishes with the governance practices that keep an organization healthy over the long term.
:::

## 8-1 How organizations differ from personal accounts

On GitHub there are two kinds of owner for a repository: a **user account** and an **organization**. A user account represents one person, who can sign in, write code and open PRs; an organization represents a group — a company, a club, an open-source project — and cannot sign in itself, but is managed collectively by its members, with repositories held under the organization's name.

The differences look like this:

| Aspect | User account | Organization |
| --- | --- | --- |
| Represents | One person | A group or project |
| Sign-in | Can sign in | Cannot sign in; managed by members |
| Members | None | Has owners and members |
| Teams | None | Can create multiple teams for grouped access |
| Repository access | Invite collaborators one by one | Grant access in bulk through teams |
| Policy settings | Personal settings | Can require 2FA for everyone, restrict forking, and so on |
| Suited to | Personal work, learning projects | Projects with long-term multi-person collaboration |

Why should a multi-person project use an organization? The most practical reason is that **ownership is not tied to one individual**. If a repository sits under one member's personal account and that person leaves or their account runs into trouble, the whole project may lose its administrator; under an organization, as long as other owners remain, the project can keep running. The other reason is efficient authorization: when a newcomer joins, adding them to the right team automatically gives them that team's permissions on all its repositories, with no need to invite them one by one.

An organization has two basic roles:

- **Owner**: has full administrative control of the organization, including member management, billing and deleting the organization. Give this only to a small number of trusted people, but keep at least two owners to avoid a single point of failure.
- **Member**: an ordinary member of the organization; what they can actually do depends on the team and repository permissions they are granted.

There is also a role called an **outside collaborator**: not a member of the organization, but granted access to one particular repository. This suits external people collaborating for a short time — give them only the one repository they need, without letting them into the rest of the organization.

Creating an organization is simple: "+" in the top-right corner → "New organization", then choose a plan and fill in a name and contact email. The free plan already includes unlimited public and private repositories, team management and other basic features; advanced governance features (such as SAML single sign-on, audit log export and custom roles) mostly belong to paid plans, so confirm your needs before choosing.

To move an existing repository into an organization, use "Settings → General → Transfer ownership" in the repository. The URL changes after the transfer; GitHub redirects the old URL automatically, but you should still update your local remote, CI configuration and links in documentation.

:::tip[💡 Tip]
The organization name becomes part of every repository URL (`github.com/<organization>/<repository>`), so think carefully about the spelling before creating it; renaming later is possible, but it affects every link and external reference.
:::

:::warning[⚠️ Common mistake]
Putting a team project under one member's personal account and inviting everyone else as collaborators one by one. It looks convenient in the short term, but ownership, permissions and policies cannot be managed centrally, and if that member leaves there may be nobody able to take over.
:::

:::example[📝 Example 1: Should the project live under a personal account or an organization?]
**Problem**: Three classmates are building an open-source project together for the long term, and expect to recruit more contributors in future. Where should the repository live?

**Steps**:

1. The project is owned by several people and maintained long-term, which fits what an organization is for.
2. Under an organization, changes in membership do not affect ownership, and permissions can be managed with teams.
3. A personal account suits personal work; putting a three-person project under one would leave the other two as permanent "guests".

**Answer**: Create an organization and put the repository under it, with the three of them as owners, or granted permissions according to their roles.
:::

:::example[📝 Example 2: An external designer needs access to one repository]
**Problem**: An external designer needs to view one of the organization's repositories and submit assets to it for one month. Should you add them as an organization member?

**Steps**:

1. They need only one repository, for a short collaboration, and do not need access to the rest of the organization.
2. Make them an outside collaborator on that repository, with only the permission they need (for example write or read).
3. When the collaboration ends, remove the collaborator role; the organization's membership structure is unaffected.

**Answer**: Use an outside collaborator to grant access to a single repository; do not add an external person as a full member just for convenience.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the most fundamental difference between an organization and a user account?**
- [x] An organization represents a group, cannot sign in, and is managed collectively by its members
- [ ] An organization's repositories are bigger
- [ ] A user account cannot create private repositories

> Explanation: An organization is the ownership entity for a group; members sign in with their personal accounts and operate on the organization's resources according to their permissions.

**2. What is the main benefit of putting a long-term multi-person project under an organization?**
- [x] Ownership is not tied to a single person, and permissions can be managed centrally
- [ ] The code automatically runs faster
- [ ] No README is needed

> Explanation: Changes in membership do not threaten the project's survival, and team-based access is more efficient than inviting people one by one.

**3. How should the owner role be assigned?**
- [x] Only to a small number of trusted people, but keep at least two
- [ ] Give owner to every member
- [ ] Give it to exactly one person and nobody else

> Explanation: Owner permissions are extremely broad, so the number should be small; but a single owner is a single point of failure, so at least two is safer.

**4. What situation is an outside collaborator suited to?**
- [x] An external person accessing a single repository for a short time
- [ ] The founder of the organization
- [ ] Someone who needs to manage billing

> Explanation: An outside collaborator receives only the repository permission they are granted, without entering the rest of the organization.
:::

## 8-2 Team structures and nested teams

A **team** is a grouping of members within an organization, used to grant access in bulk: grant repository permissions to a team, and every member of the team automatically receives them. When members join or leave a team, their permissions change accordingly, with no need to edit the settings of each repository one by one.

When designing a team structure, first think about what the grouping is based on. A common approach is to group by function or by project, for example:

```text
organization
├── maintainers      (project maintainers)
├── reviewers        (reviewers)
├── docs             (documentation team)
└── contributors     (general contributors)
```

Teams can also be **nested**: you can create child teams underneath a team. A child team inherits its parent team's repository permissions and can add its own on top. For example:

```text
engineering
├── frontend     inherits engineering's permissions, plus write on the website repository
└── backend      inherits engineering's permissions, plus write on the API repository
```

The benefit of nesting is that shared permissions are set only once: grant the repositories every engineer needs to `engineering`, and let the child teams add only their own specific parts. Note that inheritance is one-way — a child team receives its parent team's permissions, but members of the parent team do not thereby gain the child team's specific permissions; and permissions can only be added, never reduced below what was inherited in a child team.

Each team can be configured with:

- **Team maintainers**: people who can manage that team's membership without being organization owners, which suits letting each group's lead maintain their own roster.
- **Repository permissions**: which repositories the team can access, and at what level (covered in detail in the next section).
- **Code review assignment**: when a team is set as a CODEOWNERS entry or PR reviewer, reviews can be assigned automatically to members of the team in rotation, so every PR does not pile onto one person.
- **Visibility**: a team can be visible or secret; a secret team is seen only by its members and the owners, which suits small groups handling sensitive matters.

Practical advice:

1. **Start small**: two or three teams are enough at first; split them further only as membership grows and permission needs diverge. Teams that are too fine-grained make access relationships hard to understand.
2. **Name teams so the purpose is clear**: names like `docs` and `release-managers` make it obvious why their members are in them.
3. **Review membership regularly**: team membership should follow changes in people's roles; someone who has left the project but remains in a team still holds access they no longer need.
4. **Use teams for review assignment**: write `@organization/team` in CODEOWNERS rather than a personal account, so the file does not need editing when people change.

Large organizations can also synchronize teams with an identity provider (IdP) through team synchronization, an advanced-plan feature, so membership changes in the company directory are reflected in GitHub automatically, reducing manual upkeep.

:::tip[💡 Tip]
Specify a team rather than an individual in CODEOWNERS and PR review settings. When someone is on leave or leaves, other members of the team can take over automatically, and no PR is left waiting on a reviewer who is never there.
:::

:::warning[⚠️ Common mistake]
For convenience, putting everyone in one team that has admin access to every repository. That abandons permission levels entirely: if any member's account is compromised, the whole organization is affected, and there is no way to trace who should be able to do what.
:::

:::example[📝 Example 1: Designing nested teams]
**Problem**: An organization has frontend and backend engineering groups. Both groups need to read a shared `shared-lib`; the frontend group needs to write to `website`, and the backend group needs to write to `api`. Design the team structure.

**Steps**:

1. Create a parent team `engineering` and grant it read access to `shared-lib`.
2. Create a child team `frontend` under it and grant it write access to `website`.
3. Create a child team `backend` and grant it write access to `api`.
4. Frontend members automatically inherit read on `shared-lib` plus write on `website`; likewise for the backend.

**Answer**: The parent team manages shared permissions and the child teams manage their specific ones, so nesting avoids setting the same thing up repeatedly.
:::

:::example[📝 Example 2: How do you grant access to a newcomer?]
**Problem**: A newcomer joins the documentation group and needs access to five documentation-related repositories in the organization. What is the most efficient way to grant it?

**Steps**:

1. Confirm the documentation group already has a `docs` team, and that the team has been granted access to those five repositories.
2. Add the newcomer to the `docs` team, and they immediately gain access to all five repositories.
3. If they later change groups or leave, removing them from the team takes the access back in one step.

**Answer**: Joining the team is enough; there is no need to invite them as a collaborator on each of the five repositories.
:::

:::quiz[🧠 Quiz 8-2]
**1. What is the main purpose of a team?**
- [x] Grouping members and granting repository permissions in bulk
- [ ] Storing code backups
- [ ] Replacing branches

> Explanation: Once permissions are granted to a team, membership changes are reflected automatically, with no need to edit each repository.

**2. Which way does permission inheritance run in nested teams?**
- [x] A child team inherits its parent team's permissions and can add more
- [ ] A parent team inherits its child team's permissions
- [ ] The two do not affect each other

> Explanation: Inheritance is one-way: a child team gets its parent team's permissions plus its own specific ones, and cannot reduce what it inherited.

**3. What is the difference between a team maintainer and an organization owner?**
- [x] A team maintainer manages only that team's membership; an owner manages the whole organization
- [ ] Their permissions are identical
- [ ] A team maintainer has broader permissions than an owner

> Explanation: Delegating roster upkeep to group leads and leaving organization-level matters to owners makes the division of labour clearer.

**4. What is the benefit of specifying a team rather than an individual in CODEOWNERS?**
- [x] When people change, review assignment is taken over automatically by other team members
- [ ] PRs merge automatically
- [ ] No code needs to be written

> Explanation: Specifying a team makes review responsibility belong to the group, so it does not get stuck because one person is away.
:::

## 8-3 Repository permission levels and custom roles

An organization member's permission on each repository falls into five levels, listed here from lowest to highest:

| Level | What they can do | Suited to |
| --- | --- | --- |
| Read | View code, open issues, comment | People who need to understand the project |
| Triage | Everything in Read, plus managing issues and PRs (labels, assignment, closing) | People who help organise issues |
| Write | Everything in Triage, plus pushing branches and merging PRs | People actively taking part in development |
| Maintain | Everything in Write, plus managing some repository settings (excluding sensitive ones) | Project maintainers |
| Admin | Full control, including permissions, deleting the repository and sensitive settings | A small number of people in charge |

When assigning permissions, continue the principle of least privilege from the previous chapter: if Read is enough, do not grant Write; if Maintain is enough, do not grant Admin. Admin in particular can delete the repository and change permissions, so give it only to the people genuinely responsible.

A member's effective permission is the **highest** of several sources:

1. **Base permission**: an organization-level setting giving every member a default permission on every repository. Set it to "No permission" or "Read", then add permissions through teams item by item; if it is set to Write, everyone in the organization can change every repository.
2. **Team access**: the permissions of the teams they belong to, including nested inheritance.
3. **Direct access**: permission granted to an individual member directly on a repository. Avoid this where possible, because it bypasses the team structure and is hard to audit later; if it is a short-term exception, record an expiry date.

Public repositories need one more consideration: anyone can read and fork them, which is normal for open source; private repositories are visible only to those granted access. An organization can set policy to restrict members from forking private repositories, preventing code from leaking out.

When the five standard levels are not enough, advanced plans offer **custom roles**: pick and combine individual fine-grained permissions to build a role such as "can manage issues and publish releases, but cannot push code". Custom roles suit larger organizations with finely divided responsibilities; ordinary teams should first make good use of the standard levels.

Beyond permissions, **branch protection** and **rulesets** are another layer of control: even with Write access, you can require a PR to pass review and CI before merging into `main`, forbid force pushes, and so on. Permissions decide "who can get in", and protection rules decide "what they can do once inside"; the two should be designed together.

Make auditing permissions a habit: every quarter, check each repository's collaborators and team access and remove access that is no longer needed; when a new repository is created, decide which team is responsible first and then set permissions, rather than opening everything up and tightening it later.

:::tip[💡 Tip]
Set the organization's base permission to "No permission" and grant all access through teams. Then, when auditing, you only need to look at the team structure to understand where each person's permissions come from.
:::

:::warning[⚠️ Common mistake]
Setting the base permission to Write, or giving every member Admin, to "make things convenient first". When you later try to tighten things, you often dare not touch anything because you do not know who depends on which permissions, and the permissions stay too broad forever.
:::

:::example[📝 Example 1: Which permission level should each person get?]
**Problem**: Three members have these needs: A only needs to view code and open issues; B is responsible for organising issues, adding labels and assigning them, but does not write code; C is a project maintainer who needs to manage the repository's general settings, but does not need to delete the repository. Which level should each get?

**Steps**:

1. A needs to view and open issues → Read.
2. B needs to manage issues and PRs without pushing code → Triage.
3. C needs to manage settings without sensitive operations → Maintain; Admin is not necessary.

**Answer**: Give A Read, B Triage and C Maintain — exactly meeting each need without going broader.
:::

:::example[📝 Example 2: Why can he change this repository?]
**Problem**: An administrator discovers that a member can push to a repository they should not be touching. How should they trace where the permission came from?

**Steps**:

1. First check whether the organization's base permission is set too high (for example Write).
2. Check whether the teams he belongs to, including parent-team inheritance, have been granted access to that repository.
3. Check whether he was added directly as a collaborator on that repository.
4. Once the source is found, adjust the setting, and confirm nobody else is affected by the same problem.

**Answer**: Trace in the order base permission → team access → direct access; the effective permission is the highest of the three.
:::

:::quiz[🧠 Quiz 8-3]
**1. Which level can manage issues and PRs but cannot push code?**
- [x] Triage
- [ ] Read
- [ ] Admin

> Explanation: Triage sits between Read and Write, designed for people who help organise issues but do not take part in development.

**2. What is the main difference between Maintain and Admin?**
- [x] Maintain cannot handle sensitive settings, such as deleting the repository or changing permissions
- [ ] Maintain cannot merge PRs
- [ ] The two are exactly the same

> Explanation: Maintain can manage general settings, while sensitive operations are reserved for Admin, which suits project maintainers.

**3. What should the organization's base permission be set to?**
- [x] No permission or Read, with permissions added through teams
- [ ] Write, so everyone can change every repository
- [ ] Admin, to save granting access one by one

> Explanation: The lower the base permission, the more surely all access is granted through teams and can be audited.

**4. How do branch protection rules relate to permission levels?**
- [x] Permissions decide who can access; protection rules decide what they can do after accessing
- [ ] The two do the same thing, so choose one
- [ ] Branch protection can replace teams

> Explanation: Even with Write access, branch protection can still require review and passing CI before merging; the two complement each other.
:::

## 8-4 Organization governance: policies, audit logs and the member lifecycle

Once an organization has been running for a while, relying on "everyone behaving themselves" is not enough. It needs **governance**: policies set in advance, records that can be checked afterwards, and standard processes for members joining and leaving. The point of governance is not to add bureaucracy, but to make security and permissions independent of any one person's memory.

**Organization policies** are configured centrally in "Settings". Common items include:

- **Require two-factor authentication**: every member must enable 2FA, and those who have not are removed from the organization. This is one of the lowest-cost, highest-impact policies there is.
- **Repository creation and forking policies**: restrict who can create public or private repositories, and whether forking private repositories is allowed.
- **Actions policies**: restrict which actions workflows may use (for example, only official and verified publishers), and set the default permissions of `GITHUB_TOKEN`.
- **Third-party access policies**: GitHub Apps and OAuth apps need owner approval before accessing organization resources, so members cannot casually authorize external services to read the organization's code.
- **Member visibility and default permissions**: the base permission new members receive on joining, whether the member list is public, and so on.

The **audit log** records important events in the organization: members joining and being removed, permission changes, repositories being created and deleted, policy changes, and more, including who acted and when. Its purpose is tracing things afterwards: when something looks wrong, it can answer "who changed what, and when". Build the habit: after a permission or policy change, have another owner review the log; when a security incident happens, preserve the audit log before taking action.

The **member lifecycle** is where governance most easily goes wrong, so make it a standard process:

1. **Onboarding**: invite them to the organization → add them to the right team → confirm 2FA is enabled → explain the contribution rules and security requirements. Do not grant broad permissions first and "adjust them later".
2. **Role change**: when someone changes groups, remove them from the old team first and then add them to the new one, so permissions do not accumulate; temporary permission increases should have an expiry date and be recorded.
3. **Offboarding**: remove their organization membership the same day (their team permissions and direct access lapse with it), and check whether tokens, deploy keys and external service authorizations they created need rotating. If an owner is leaving, first confirm another owner has taken over.

Other governance tools include **verified domains**, which prove the organization owns a domain; **SAML SSO and SCIM** (advanced plans), which let sign-in and account provisioning be managed centrally by the company's identity system; and **IP allow lists**, which restrict access to specific networks. These features depend on your plan, so evaluate them as the organization grows.

Finally, document your governance: put a `profile/README.md` in the organization's `.github` repository introducing the organization, and write down in internal documentation how to request permissions, the review rules and the incident handling process. New members then have documentation to follow and administrators have a process to rely on, so the organization stays stable through changes in personnel.

:::tip[💡 Tip]
Write the three checklists for joining, changing roles and leaving down as documents, and follow them every time personnel change. Permission incidents are usually not technical problems, but a step that was forgotten.
:::

:::warning[⚠️ Common mistake]
Removing a departing member from the chat group but forgetting to remove their GitHub organization membership and the tokens they created. A former member's account still being able to access private repositories is one of the most common security holes in an organization.
:::

:::example[📝 Example 1: The standard process for a new member joining]
**Problem**: A new engineer joins the organization's backend group. List the steps to grant access.

**Steps**:

1. Invite him to the organization and confirm he has enabled two-factor authentication.
2. Add him to the `backend` team, which automatically inherits `engineering`'s shared permissions.
3. Do not grant access to individual repositories directly; everything goes through teams.
4. Explain the contribution rules, branch protection and security requirements to him.

**Answer**: Invite → confirm 2FA → add to the team → explain the rules, so permissions are in place in one go and their source is clear.
:::

:::example[📝 Example 2: What must be taken back when a member leaves?]
**Problem**: A maintainer is leaving the project. He was a member of several teams and created tokens for deployment. What should be handled on the day he leaves?

**Steps**:

1. Remove his membership from the organization, so team and direct access lapse with it.
2. Revoke or rotate the tokens and deploy keys he created, and have whoever takes over create new ones.
3. Check the CODEOWNERS entries, review assignments and documentation he was responsible for, and hand them over to other members.
4. Confirm in the audit log that the removal is complete and recorded.

**Answer**: Remove the member, rotate the credentials, hand over responsibilities and confirm the record — none of the four steps can be skipped.
:::

:::quiz[🧠 Quiz 8-4]
**1. What is the benefit of requiring members to enable two-factor authentication?**
- [x] It reduces the risk of one compromised account affecting the whole organization
- [ ] It makes code pass tests automatically
- [ ] It reduces the number of repositories

> Explanation: Any member's compromised account can endanger the organization's resources, and 2FA is the lowest-cost protection for the whole organization.

**2. What is the main purpose of the audit log?**
- [x] Tracing afterwards who made permission or policy changes, and when
- [ ] Recording lines of code
- [ ] Replacing commit history

> Explanation: The audit log preserves organization-level events, so when something looks wrong you can reconstruct what happened.

**3. When a member changes groups, what is the correct way to handle permissions?**
- [x] Remove them from the old team first, then add them to the new team, so permissions do not accumulate
- [ ] Just add them to the new team; leaving the old permissions does no harm
- [ ] Make them an owner

> Explanation: Permissions that only ever increase grow broader and broader; when roles change, access that is no longer needed should be taken back at the same time.

**4. On the day a member leaves the organization, what is the most important action?**
- [x] Remove their organization membership and rotate the credentials they created
- [ ] Delete all the code they wrote
- [ ] Rename the organization

> Explanation: Removing membership makes their access lapse, and rotating credentials deals with the tokens and keys they created; both must be done.
:::

:::try[🧪 Try it]
1. Create a practice organization, invite a partner (or use a second account) to join, and observe how the settings screens differ for a member and an owner.
2. Create `maintainers` and `docs` teams, grant one repository Write to the first and Read to the second, and confirm the permissions members see.
3. Create a parent team and a child team, and verify that child team members inherit the parent team's repository permissions.
4. Check the organization's base permission setting, and find where required 2FA and Actions policies live in "Settings".
5. Look at the organization's audit log and find the member and permission change events you just made.
:::

:::challenge[🔥 Challenge]
1. Design a team structure and permission table for an imaginary ten-person team, explaining each team's purpose, members and repository permissions, and marking which permissions are inherited.
2. Write joining and leaving checklists for an organization, covering 2FA, teams, token rotation and handing over responsibilities.
3. Think about it: if an organization has only one owner and his account is lost, what happens? What arrangements could prevent that?
:::

:::key[🔑 Key terms]
**Organization**: an ownership entity representing a group, managed collectively by its members. **Owner**: a full administrator of the organization. **Member**: an ordinary member of the organization. **Outside collaborator**: an external collaborator with access to a single repository. **Team**: a grouping of members used to grant access in bulk. **Nested team**: a child team that inherits its parent team's permissions. **Team maintainer**: someone who manages that team's membership. **Permission levels**: Read / Triage / Write / Maintain / Admin. **Base permission**: the default permission for all members. **Custom role**: a role built from individual fine-grained permissions (advanced plans). **Branch protection / rulesets**: rules restricting merging and pushing. **Audit log**: the traceable record of organization events. **Member lifecycle**: the standard processes for joining, changing roles and leaving.
:::

:::exam[🏆 Chapter 8 exam]
**1. Which of the following is a characteristic of an organization compared with a user account?**
- [x] It can create teams for grouped access and set policies centrally
- [ ] It can sign in and operate directly
- [ ] Its repositories do not need names

> Explanation: An organization cannot sign in, but it can manage multi-person collaboration centrally through teams and policies, which a user account cannot do.

**2. What is the recommendation for the number of organization owners?**
- [x] A small number of trusted people, and at least two
- [ ] Every member
- [ ] Exactly one

> Explanation: Owner permissions are extremely broad, so the number must be controlled; but a single owner is a single point of failure.

**3. How are a child team's permissions determined?**
- [x] It inherits the parent team's permissions, plus its own specific permissions
- [ ] Only the child team's own settings count
- [ ] The lower of the parent and child values applies

> Explanation: Inheritance in nested teams is additive: a child team's permissions equal the parent team's plus its specific part.

**4. A newcomer needs access to five repositories. What is the most efficient approach?**
- [x] Add them to a team that already has the access
- [ ] Invite them on each repository one by one
- [ ] Make them an owner

> Explanation: Team access is granted in one step, and can be taken back in one step when they leave.

**5. Which permission level can push branches and merge PRs, but cannot change repository settings?**
- [x] Write
- [ ] Read
- [ ] Triage

> Explanation: Write is the level for ordinary developers; managing settings requires Maintain or Admin.

**6. How is a member's effective repository permission calculated?**
- [x] The highest of base permission, team access and direct access
- [ ] The lowest of the three
- [ ] Only direct access counts

> Explanation: If any source grants a high permission, the effective permission becomes high, so every source has to be controlled.

**7. Why should granting repository access directly to individual members be avoided?**
- [x] It bypasses the team structure and is hard to audit later
- [ ] Direct access makes code run more slowly
- [ ] GitHub does not allow direct access

> Explanation: Direct access is scattered across repositories and easily missed in an audit; granting through teams keeps the source clear.

**8. Which of the following is an organization policy?**
- [x] Requiring every member to enable two-factor authentication
- [ ] Specifying the word count of commit messages
- [ ] Specifying computer brands

> Explanation: 2FA requirements, forking restrictions, Actions policies and the like can all be set centrally at the organization level.

**9. Which question is the audit log best suited to answering?**
- [x] Who changed members or permissions, and when?
- [ ] How many lines of code are there?
- [ ] When is the next release?

> Explanation: The audit log records the actor and time of organization-level events, for tracing afterwards.

**10. When a member leaves the organization, which of the following is not a necessary action?**
- [x] Deleting all of their past commits
- [ ] Removing their organization membership
- [ ] Rotating the tokens and deploy keys they created

> Explanation: Commits are part of the project's history and should be kept; what must be taken back is access and credentials, not the record of their contributions.
:::
