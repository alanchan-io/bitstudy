---
title: 'Versioning & Releases'
order: 5
level: 3
minutes: 20
summary: 'Learn to declare the impact of changes with Semantic Versioning, write CHANGELOGs and release notes that users can actually read, ship steadily with tags, pre-releases and announcements, and prepare complete migration guides for breaking changes.'
---

:::note[📌 Chapter Overview]
Every release of an open-source project is a promise to its users: will this change break my code? Starting from the number rules of SemVer, this chapter shows you how to write a useful CHANGELOG and release notes, how to ship new versions steadily with tags and pre-releases, and finally how to handle the hardest part — breaking changes and migration guides — so every release is clear, predictable and trustworthy.
:::

## 5-1 Semantic Versioning (SemVer)

**Semantic Versioning** (SemVer for short) is a public convention for version numbers that uses three numbers, `MAJOR.MINOR.PATCH`, to tell users how big a change is and whether it will affect them. Its point is not to make numbers look tidy; it lets downstream users decide whether they can upgrade safely without reading every single commit. The specification lives at semver.org and is widely adopted across ecosystems such as npm, PyPI, Crates.io and RubyGems.

Each of the three numbers has a clear job:

- **MAJOR**: an incompatible API or behaviour change, such as removing a function, changing a parameter type or altering a return format. Users may need to modify their code when upgrading.
- **MINOR**: new backwards-compatible functionality — existing code keeps working unchanged, for example a new function or option.
- **PATCH**: backwards-compatible bug fixes and documentation corrections only, with no new public features.

When you bump a version, always increment the relevant number by one and reset the ones after it to zero: the next feature after `1.4.2` is `1.5.0`, not `1.4.3`; the next breaking change is `2.0.0`, not `1.5.0`. That reset is itself a signal, letting anyone see the level of a change at a glance.

| Type of change | Number to bump | Example | What users must do |
| --- | --- | --- | --- |
| Remove or rename a public function | MAJOR | `1.4.2 → 2.0.0` | Update calling code |
| Add a backwards-compatible option or API | MINOR | `1.4.2 → 1.5.0` | Optional; no change needed |
| Fix a bug, performance issue or docs | PATCH | `1.4.2 → 1.4.3` | Upgrade directly |
| Internal refactoring with no public effect | No bump | Stay at `1.4.2` | Nothing |
| Experimental test build | Pre-release | `2.0.0-beta.1` | Decide whether to try it |

Beyond the three core numbers, SemVer allows two suffixes. A **pre-release** is appended with a hyphen, as in `2.0.0-alpha.1` or `2.0.0-rc.2`, marking a build that is not yet final and is meant for early testing. **Build metadata** is appended with a plus sign, as in `1.4.2+20260315`, carrying build time or commit information; it does not affect precedence and is ignored when versions are compared. Precedence is decided by comparing the core numbers first, then the pre-release: a version with a pre-release always ranks lower than the corresponding final release, so `2.0.0-rc.1 < 2.0.0`.

There is one special convention: **`0.y.z` is initial development**. Maintainers may change anything, and the community should not treat 0.x as a stability promise. Publish `1.0.0` only when the public API has taken shape and you are willing to take on compatibility responsibility. Conversely, once past 1.0.0, any change that forces existing users to edit code must bump MAJOR — it cannot be slipped into a PATCH just because it seems small.

In practice, let tools handle the bump so you do not make mistakes by editing numbers by hand:

```bash
# Check the current version and bump it semantically
npm version patch    # 1.2.3 -> 1.2.4 (bug fix)
npm version minor    # 1.2.3 -> 1.3.0 (backwards-compatible feature)
npm version major    # 1.2.3 -> 2.0.0 (breaking change)
npm version prerelease --preid=rc   # 1.2.3 -> 1.2.4-rc.0
```

:::tip[💡 Tip]
Keep the version number in a single source of truth (such as `package.json` or `Cargo.toml`) and let your release tooling sync docs and tags. Do not maintain separate copies in the README, the docs site and the source code — they will drift apart sooner or later.
:::

:::warning[⚠️ Common mistakes]
The most common misuse is treating version numbers as marketing or date labels (jumping straight to `3.0.0` to celebrate), or quietly changing default behaviour inside a PATCH like `1.4.3`. The first makes the numbers meaningless; the second breaks users who pinned `^1.4.0` the moment they auto-update.
:::

:::example[📝 Example 1: Deciding which number to bump]
**Task**: A project is at `1.4.2`. The maintainer ships three changes separately: (a) fixes an exception caused by a null value; (b) adds a `timeout` option without changing default behaviour; (c) changes the return type of `connect()` from string to object. Give the next version for each, and the version if all three were released together.

**Steps**:

1. (a) A backwards-compatible bug fix → bump PATCH → `1.4.3`.
2. (b) A backwards-compatible feature → bump MINOR and reset PATCH → `1.5.0`.
3. (c) Changing a public API's return type breaks existing callers → bump MAJOR and reset the last two numbers → `2.0.0`.
4. If released together, the most severe change wins → MAJOR → `2.0.0`, not `1.5.0`.

**Answer**: (a) `1.4.3`, (b) `1.5.0`, (c) `2.0.0`; together they require `2.0.0`. The version number is set by the change with the greatest impact, not by how many changes there are.
:::

:::example[📝 Example 2: Ordering versions by precedence]
**Task**: Sort `1.0.0`, `1.0.0-alpha`, `1.0.0-alpha.1`, `1.0.0-beta.2`, `1.0.0-rc.1` and `0.9.9` from lowest to highest, and explain where `1.0.0+build.7` belongs.

**Steps**:

1. Compare core numbers first: `0.9.9` is lowest because 0 < 1.
2. Among the `1.0.0` group, pre-releases rank below the final release; among pre-releases, compare labels and numbers: `alpha < alpha.1 < beta.2 < rc.1`.
3. The final `1.0.0` is highest in this group.
4. `+build.7` is build metadata and is ignored in comparison, so it does not change precedence.

**Answer**: `0.9.9 < 1.0.0-alpha < 1.0.0-alpha.1 < 1.0.0-beta.2 < 1.0.0-rc.1 < 1.0.0`. `1.0.0+build.7` has the same precedence as `1.0.0` (though they are distinct version strings and can both exist in a registry).
:::

:::quiz[🧠 Quiz 5-1]
**1. Which number should be bumped for a backwards-compatible new feature?**
- [x] MINOR
- [ ] MAJOR
- [ ] PATCH

> Explanation: A backwards-compatible feature bumps MINOR and resets PATCH; MAJOR is for breaking changes, PATCH for compatible fixes.

**2. Which statement about `0.y.z` is correct?**
- [x] It is initial development and makes no API stability promise
- [ ] It guarantees full backwards compatibility
- [ ] It may only contain security fixes

> Explanation: SemVer defines 0.y.z as initial development where maintainers may change freely; 1.0.0 is published once compatibility responsibility is accepted.

**3. What is the precedence relationship between `2.0.0-rc.1` and `2.0.0`?**
- [x] `2.0.0-rc.1` ranks lower than `2.0.0`
- [ ] `2.0.0-rc.1` ranks higher than `2.0.0`
- [ ] They have equal precedence

> Explanation: A version with a pre-release always ranks below its corresponding final release, so a candidate fits testing without being mistaken for a stable version.
:::

## 5-2 CHANGELOGs and Release Notes

A **CHANGELOG** is a reverse-chronological log recording every change in each version that matters to users. **Release notes** describe a single release, usually published alongside a GitHub Release. They overlap heavily but serve different purposes: the CHANGELOG is a lasting file in the repository for answering "which version added this feature or fixed that bug?", while release notes are the outward announcement for one release, including install commands, upgrade reminders and thanks.

The most widely used format is **Keep a Changelog**: a file at the repository root named `CHANGELOG.md`, with `[Unreleased]` at the top collecting not-yet-released entries, followed by one section per version and date, with entries grouped into six categories. The categories let users scan for what they care about instead of reading everything.

| Category | English label | What belongs here |
| --- | --- | --- |
| New features | Added | New features, APIs, options |
| Behaviour changes | Changed | Adjustments to existing behaviour (still backwards-compatible) |
| Deprecations | Deprecated | Features still working but slated for removal |
| Removals | Removed | Public features that were deleted |
| Fixes | Fixed | Bug fixes |
| Security | Security | Vulnerability fixes and security advisories |

Three practical rules make entries useful: **start with a verb, describe impact rather than implementation, and include a link**. Instead of "refactored the parser module", write "fixed the parser throwing on empty strings (#142)". Only maintainers understand the former; the latter tells users immediately that "this problem goes away after upgrading". Link each entry to its PR or Issue where possible so anyone can follow the context.

A CHANGELOG should not be written on release day from memory. The better habit is **updating `Unreleased` in every PR**: you know what changed at merge time and nothing small gets forgotten. On release day, relabel `Unreleased` with the version number and date, then open a fresh empty `Unreleased` section.

```md
# Changelog

All notable changes to this project will be documented in this file.
The format is based on [Keep a Changelog](https://keepachangelog.com/),
and this project adheres to [Semantic Versioning](https://semver.org/).

### [Unreleased]

#### Added
- Support for custom timeout configuration in the client

#### Fixed
- Prevent duplicate event listeners when reconnects happen

### [1.2.0] - 2026-03-15

#### Added
- New `retry` option for request handling

#### Security
- Patched dependency vulnerability in the HTTP parser
```

:::tip[💡 Tip]
Add a line to `CONTRIBUTING.md` and the PR template asking contributors to update the `Unreleased` section, and have CI check whether the file changed. Baking the discipline into the process is far more reliable than memory.
:::

:::warning[⚠️ Common mistakes]
Do not paste raw `git log --oneline` output into a CHANGELOG. Commit messages are written for fellow developers ("fix: typo", "refactor: extract helper") and are full of branch names and noise; users cannot understand them or find the changes relevant to them.
:::

:::example[📝 Example 1: Turning commits into user-facing entries]
**Task**: A release merged four commits: `fix: null check in parseConfig`, `feat: add retry option`, `chore: bump devDependencies` and `refactor: split http.ts`. Select the ones that belong in the CHANGELOG and rewrite them under the right categories.

**Steps**:

1. Decide which affect users: keep `fix` and `feat`; exclude `chore` (dev dependencies only) and `refactor` (internal, no behaviour change).
2. `feat: add retry option` adds backwards-compatible functionality → `Added`.
3. `fix: null check in parseConfig` is a bug fix → `Fixed`, phrased as a user-visible symptom rather than an implementation detail.
4. Add links if the corresponding PR or Issue has a number.

**Answer**:
- Added: added a `retry` option so failed requests are retried automatically.
- Fixed: fixed a crash when `parseConfig` receives a null value.
- Excluded: `chore` and `refactor` have no effect on public behaviour and belong only in git history.
:::

:::example[📝 Example 2: Writing release notes for 1.2.0]
**Task**: The project is about to ship `1.2.0` with a new `retry` option, a fix for a null config crash, and a fix for a vulnerability in an HTTP parser dependency. Write short but complete release notes with a version heading, categorised entries and an upgrade recommendation.

**Steps**:

1. Include the version number and date in the heading for quick identification.
2. List the three items by Keep a Changelog category, putting the security item last and stating its impact.
3. Add an upgrade note: the release is backwards-compatible, so all 1.x users should upgrade, especially those affected by the vulnerability.

**Answer**: `## 1.2.0 - 2026-03-15`; `Added`: new `retry` option that retries failed requests automatically; `Fixed`: fixed a crash when the config file is null; `Security`: updated the HTTP parser dependency to patch a vulnerability. Upgrade note: this is a backwards-compatible MINOR release; all 1.x users should upgrade, and anyone on the older parser dependency should prioritise it.
:::

:::quiz[🧠 Quiz 5-2]
**1. In Keep a Changelog, where do not-yet-released changes go?**
- [x] `[Unreleased]`
- [ ] `## [Next]`
- [ ] Directly under the latest version heading

> Explanation: The convention is to collect pending entries under `[Unreleased]`, then rename it with the version and date at release time and open a new empty section.

**2. Which commit best belongs in a CHANGELOG?**
- [x] `fix: prevent crash when config file is empty`
- [ ] `chore: update dev dependencies`
- [ ] `refactor: rename internal variables`

> Explanation: A CHANGELOG records user-visible impact; the other two do not change public behaviour and only belong in git history.

**3. What is the best way to write a CHANGELOG entry?**
- [x] Describe the impact on users and link the related PR or Issue
- [ ] Copy a list of commit hashes verbatim
- [ ] Just write "routine updates"

> Explanation: Good entries start with a verb, explain what changes after upgrading, and link for context; hashes and vague labels do not help users decide.
:::

## 5-3 Tags, Pre-releases and Announcements

Turning a version number into a downloadable, traceable artefact relies on **tags** and **releases**. A Git tag is a named pointer to a commit, marking the state of the code at that moment. A lightweight tag is just a pointer, whereas an **annotated tag** stores the tagger, timestamp and message and can be signed with GPG so downstream users can verify the version really came from the maintainer. For official releases, annotated tags are almost always the right choice.

Tag names should match package versions, most commonly with a `v` prefix such as `v1.4.3`. What matters is **using one rule across the whole project and documenting it**: if `package.json` says `1.4.3` but the tag is `release-1.4.3`, automation and contributors will be confused. Once a tag is pushed, treat it as immutable; to fix a mistake, publish a new version rather than moving or retagging the old one.

Not every version needs to reach everyone at once. **Pre-releases** let you gather feedback in stages and reduce risk gradually:

| Stage | Common name | Purpose | Main audience |
| --- | --- | --- | --- |
| Internal validation | `alpha` | Features unsettled; validate the core direction | Maintainers and a few testers |
| Public testing | `beta` | Feature-complete; find bugs in real scenarios | Community members willing to try early builds |
| Release candidate | `rc` (release candidate) | Bug fixes only; final gate | Users who want to upgrade early |
| Final release | No suffix | Stability promise, recommended for all | General users and production |

Announcements should say the right thing **in the right place with the right tone**. A GitHub Release is the hub, but different audiences receive news through different channels: release subscribers see notifications, enterprise users read mailing lists or RSS, chat communities use Discord or Slack, and the docs site carries version banners. A good announcement includes at least: the version number, three to five highlights, breaking changes and upgrade steps, known issues, and thanks.

```bash
# Tag a release and publish it
git tag -a v2.0.0-rc.1 -m "Release 2.0.0-rc.1"
git push origin v2.0.0-rc.1
gh release create v2.0.0-rc.1 --prerelease --title "2.0.0-rc.1" --notes-file RELEASE-NOTES.md
```

:::tip[💡 Tip]
Use `git tag -s` to sign tags with GPG, and pass `--prerelease` to `gh release create` so auto-updaters do not treat a test build as stable. Drop that flag for the final release.
:::

:::warning[⚠️ Common mistakes]
Two high-risk actions: moving or deleting an already-pushed tag, which makes people who downloaded it and CI caches point to different code; and labelling a `beta` as "recommended" or posting it to the default channel, causing production users to upgrade by mistake.
:::

:::example[📝 Example 1: Publishing 2.0.0-rc.1]
**Task**: The project is about to ship `2.0.0-rc.1` for community testing. List the correct steps from tagging to announcement, and explain the reasoning behind each.

**Steps**:

1. Confirm CI is green and that the `[2.0.0-rc.1]` CHANGELOG entries and upgrade reminders are ready.
2. Create annotated tag `v2.0.0-rc.1`, push it, and keep it immutable afterwards.
3. Create the GitHub Release with `--prerelease`, attach the release notes, and clearly state "do not use in production".
4. Send a testing invitation to discussions and the mailing list, with a bug-report link and a feedback deadline.
5. Collect feedback, fix bugs only, and ship `rc.2` in order without adding new features.

**Answer**: Follow the steps in order. The core principles are "tags are immutable" and "test builds are clearly separated from stable builds", plus giving testers clear instructions and a feedback channel so the candidate truly acts as the final gate.
:::

:::example[📝 Example 2: Writing a release announcement]
**Task**: The project just shipped `1.5.0` with CSV export, a timezone fix and roughly 20% better performance, and no breaking changes. Write a short announcement suitable for posting in Discussions.

**Steps**:

1. Open with the version number and a one-line summary ("no breaking changes, safe to upgrade").
2. List three to five highlights in user language rather than commit jargon.
3. Include the install or upgrade command and a CHANGELOG link.
4. Thank contributors and invite feedback.

**Answer**: "`1.5.0` is out! This is a backwards-compatible MINOR release, so every 1.x user can upgrade directly. Highlights: CSV export; fixed date offsets in certain timezones; about 20% faster data processing. Upgrade with `npm install your-package@^1.5.0`, and see the CHANGELOG for the full list. Thanks to everyone who reported issues and sent PRs — share your experience in Discussions."
:::

:::quiz[🧠 Quiz 5-3]
**1. Why are annotated tags preferred over lightweight tags for official releases?**
- [x] They record the tagger, timestamp and message, and can be signed for verification
- [ ] Lightweight tags cannot point to a commit
- [ ] Annotated tags can be edited freely without leaving a trace

> Explanation: Annotated tags store full metadata and support GPG signatures so downstream users can verify the source; lightweight tags also point to commits but carry less information.

**2. What is the role of `2.0.0-rc.1`?**
- [x] A release candidate that should only receive bug fixes before the final release
- [ ] An internal build whose features are still unfinished
- [ ] A stable version recommended for production

> Explanation: An rc means the feature set is frozen and only bug fixes are accepted, letting the community perform final validation before the stable release.

**3. You discover a typo in the version number of an already-pushed tag. What should you do?**
- [x] Publish a new version to correct it, leaving the old tag untouched
- [ ] Overwrite the tag with `git tag -f`
- [ ] Delete the remote tag and recreate one with the same name

> Explanation: Tags are immutable anchors referenced by downstream users and automation; changing one causes version-mapping chaos, so acknowledge the mistake and ship a new version.
:::

## 5-4 Breaking Changes and Migration Guides

A **breaking change** is any change that prevents existing users from upgrading without editing their code: a public function removed or renamed, parameter or return types altered, default behaviour flipped, minimum runtime raised, or a previously tolerated error now throwing an exception. The test is not "how many lines changed" but "would someone using the old version correctly according to the docs break after upgrading?" A three-hundred-line internal refactor with no public effect is not breaking; a one-line default change that turns silent failure into an exception is.

| Type of breaking change | Concrete example | Impact on users |
| --- | --- | --- |
| Remove or rename a public API | `parse()` renamed to `parseText()` | Calling code fails immediately |
| Change a parameter or return type | Return `string` changed to a `Result` object | Type-check failure or runtime error |
| Change a default value | Default `silent` from `true` to `false` | Unexpected output or exceptions |
| Raise minimum environment requirement | Drop Node 16 support | Old environments cannot install |
| Tighten error handling | Invalid input now throws instead of being ignored | Previously working code stops |

The mature way to handle breaking changes is **deprecate first, remove later**, rather than dropping the axe in a single MAJOR release. **Deprecation** warns users while the old behaviour still works, giving them a buffer: add a runtime warning or a type-level `@deprecated` annotation in a MINOR release, mark it in the CHANGELOG and docs as "will be removed in the next MAJOR", and keep it for at least one or two MINOR versions before removing it in the MAJOR. Users then have time to schedule the fix instead of being blindsided by an upgrade.

Even with deprecation, a **Migration Guide** is essential for a MAJOR release. A good guide answers four questions: who must upgrade, why the change happened, how to update step by step, and how to verify the result. Often the most valuable part is a **before/after table** mapping common calls from "old way → new way"; for large changes, a codemod script dramatically lowers the barrier. Do not forget to state minimum environment requirements, known incompatibilities, and where to get help.

:::tip[💡 Tip]
Open an RFC or Discussion before a major change to gather feedback, and keep links to older documentation on your docs site. Being able to consult the old version side by side greatly reduces migration anxiety.
:::

:::warning[⚠️ Common mistakes]
The most trust-damaging mistake is sneaking a breaking change into a PATCH or MINOR release so that an auto-update like `^1.4.0` breaks production. The opposite extreme is shipping `2.0.0` with nothing but "breaking update, adjust your code yourself", which pushes the entire cost onto users.
:::

:::example[📝 Example 1: Planning a deprecation timeline for an API rename]
**Task**: A project at `1.6.0` wants to rename `connect(url)` to `createClient(url)` and remove the old name in `2.0.0`. Design the full deprecation and removal timeline.

**Steps**:

1. `1.6.0` (MINOR): add `createClient`, keep `connect` as an alias that prints a deprecation warning, and list it under Deprecated in the CHANGELOG with a note that it will be removed in `2.0.0`.
2. `1.7.0` through later 1.x: keep the alias and warning, switch all documentation examples to the new name, and provide a codemod if helpful.
3. `2.0.0-rc.1`: remove `connect`, list the before/after mapping and instructions in the migration guide, and invite the community to test.
4. `2.0.0`: remove it officially, list it under Removed in the CHANGELOG, and repeat the upgrade steps in the release notes.

**Answer**: This timeline gives users at least one MINOR cycle to migrate calmly, with clear signals at every stage so old code never breaks without warning.
:::

:::example[📝 Example 2: Writing a 1.x to 2.0 migration guide]
**Task**: A project's `2.0.0` has two breaking changes: `connect(url)` is renamed `createClient(url)`, and the minimum Node version rises from 16 to 18. Write the skeleton and step-by-step instructions for a migration guide.

**Steps**:

1. State the audience: "for users upgrading from 1.x to 2.0.0".
2. List both changes with reasons and a before/after mapping.
3. Give ordered instructions: confirm Node ≥ 18 → search and replace `connect(` → run tests → use a codemod if there are many calls.
4. Add verification steps and where to seek help.

**Answer** (guide skeleton): Scope is 1.x → 2.0.0. Change 1 is `connect(url)` → `createClient(url)` (consistent naming); change 2 is the Node 18 minimum (uses newer built-in APIs). Steps: 1) check `node -v` is ≥ 18; 2) replace `connect(` with `createClient(`; 3) run `npm test` to verify; 4) convert bulk calls with a codemod. For help, post under the "2.0 migration" tag in Discussions.
:::

:::quiz[🧠 Quiz 5-4]
**1. Which of the following is a breaking change?**
- [x] Changing a public function's return type from `string` to an object
- [ ] Adding an optional parameter with unchanged default behaviour
- [ ] Fixing a typo in the documentation

> Explanation: Changing a public return type breaks existing callers' type checks or runtime behaviour; the other two are backwards-compatible.

**2. What is the recommended sequence for handling a breaking change?**
- [x] Deprecate and warn in a MINOR release, then remove in a MAJOR release
- [ ] Remove it directly in a PATCH release to reduce maintenance
- [ ] Ship a MAJOR release with no advance notice

> Explanation: Deprecation gives users a buffer and a clear signal, softening the upgrade; silent removal in PATCH or unannounced MAJOR releases destroys trust.

**3. Which part of a migration guide most reduces users' editing effort?**
- [x] A before/after mapping table and step-by-step instructions
- [ ] Writing only "breaking update, adjust it yourself"
- [ ] Pasting the full commit history

> Explanation: A mapping table and ordered steps turn an abstract impact into concrete actions; the other options simply push the cost onto users.
:::

:::try[🧪 Try it]
Pick a small project you know (or create a practice repo), add a `CHANGELOG.md` with an `[Unreleased]` section, and write the last three changes as categorised Keep a Changelog entries. Then create an annotated tag with `git tag -a v1.0.0 -m "First stable release"` and inspect what it recorded using `git tag -l` and `git show v1.0.0`.
:::

:::challenge[🔥 Challenge]
Suppose the library you maintain is moving from `1.x` to `2.0.0` and must remove a widely used old API. Design a complete plan: in which MINOR release to add the deprecation warning, how to announce it through the CHANGELOG and Discussions, how to write the before/after mapping and migration guide, how to organise pre-release testing and feedback, and finally a pre-release checklist (version number, CHANGELOG, tag, CI, announcement).
:::

:::key[🔑 Key terms]
**SemVer (Semantic Versioning)**: a versioning convention using `MAJOR.MINOR.PATCH` to convey the impact of changes. **MAJOR**: breaking changes. **MINOR**: backwards-compatible features. **PATCH**: backwards-compatible fixes. **Pre-release**: a test label such as `alpha`, `beta` or `rc` before the final release. **Build metadata**: information after `+` that does not affect precedence. **CHANGELOG**: a file logging user-visible changes by version. **Keep a Changelog**: a common CHANGELOG format convention. **Annotated tag**: a Git tag storing author, time and message, optionally signed. **Breaking change**: a change requiring existing users to modify code. **Deprecation**: warning and buffering before removal. **Migration Guide**: step-by-step instructions for upgrading from an old version to a new one.
:::

:::exam[🏆 Chapter 5 exam]
**1. In SemVer's `MAJOR.MINOR.PATCH`, which number is bumped for a backwards-compatible new feature?**
- [x] MINOR
- [ ] MAJOR
- [ ] PATCH

> Explanation: A backwards-compatible feature bumps MINOR and resets PATCH; MAJOR is for breaking changes and PATCH for compatible fixes.

**2. After `1.3.0`, a backwards-compatible bug fix is released. What is the new version?**
- [x] `1.3.1`
- [ ] `1.4.0`
- [ ] `2.0.0`

> Explanation: A bug fix bumps only PATCH, giving `1.3.1`; `1.4.0` signals a new feature and `2.0.0` a breaking change.

**3. Which statement about `0.y.z` is correct?**
- [x] It is initial development and makes no API stability promise
- [ ] It guarantees full backwards compatibility
- [ ] It may only contain security fixes

> Explanation: 0.y.z is initial development where free changes are allowed; 1.0.0 comes once the public API is stable and compatibility responsibility is accepted.

**4. Which version precedence relationship is correct?**
- [x] `2.0.0-rc.1 < 2.0.0`
- [ ] `2.0.0-rc.1 > 2.0.0`
- [ ] `2.0.0-alpha.1 > 2.0.0-beta.1`

> Explanation: A pre-release ranks below its corresponding final release, and `alpha < beta < rc`.

**5. In Keep a Changelog, where are not-yet-released changes collected?**
- [x] `[Unreleased]`
- [ ] `## [Pending]`
- [ ] `## [Draft]`

> Explanation: The convention is to gather pending entries under `[Unreleased]` at the top of the file and rename it at release time.

**6. Which item best belongs in a CHANGELOG?**
- [x] Fixed a crash users hit when loading a config file
- [ ] Updated the CI TypeScript version
- [ ] Renamed an internal function

> Explanation: A CHANGELOG records user-visible impact; the other two are internal maintenance with no public effect.

**7. Why are annotated tags recommended for official releases?**
- [x] They record the tagger, timestamp and message, and can be signed for verification
- [ ] Because they are smaller and push faster
- [ ] Because they can be edited freely without leaving a trace

> Explanation: Annotated tags provide full metadata and signing, letting downstream users trace and verify the version's origin.

**8. What is the main purpose of the `beta` stage?**
- [x] Let the real community find bugs in realistic usage through public testing
- [ ] Finish developing the main features
- [ ] Announce that the project is being archived

> Explanation: By beta, features are mostly complete and the focus is broad testing; alpha validates direction internally, and rc only fixes bugs.

**9. A pushed tag has a typo in its version number. What is the safest response?**
- [x] Publish a new version to correct it and leave the old tag unchanged
- [ ] Overwrite the tag with `git tag -f`
- [ ] Delete the remote tag and recreate it

> Explanation: Tags are immutable external anchors; changing one makes downstream users and caches inconsistent, so ship a new version and explain why.

**10. What is the best-practice sequence for handling a breaking change?**
- [x] Deprecate and warn in a MINOR release, then remove in a MAJOR release with a migration guide
- [ ] Remove it directly in a PATCH release so users adapt sooner
- [ ] Ship a MAJOR release with no notice and tell users to troubleshoot themselves

> Explanation: Deprecation plus a migration guide gives users a buffer and a clear path, balancing innovation with compatibility and building maintainer trust.
:::
