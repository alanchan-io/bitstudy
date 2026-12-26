---
title: 'Releases and Packages'
order: 5
level: 3
minutes: 26
summary: 'Learn to manage versions with semantic versioning and tags, create a GitHub Release with notes and assets, publish and install packages through GitHub Packages, and automate the release process with a rollback plan ready.'
---

:::note[📌 Chapter overview]
Writing the code is only the first step; getting it into users' hands is what a release is about. This chapter covers four things: using semantic version numbers so people can tell at a glance how big a change is, marking each version with a tag, creating a GitHub Release with notes and assets, publishing a library to GitHub Packages, and finally automating the whole process so you can roll back safely when something goes wrong.
:::

## 5-1 Semantic versioning and tagging strategy

**Semantic Versioning (SemVer)** is a widely adopted version-numbering scheme made up of three numbers:

```text
主版本號 . 次版本號 . 修訂號
   MAJOR  .  MINOR  .  PATCH
   例如：  2     .   4    .    1    →  v2.4.1
```

Each of the three numbers has a clear meaning, and which one you bump depends on the nature of the change:

| Number | When to increase it | Example |
| --- | --- | --- |
| Major version (MAJOR) | Incompatible, breaking changes; old ways of using it may stop working | Removing an old API or changing the config file format: `1.9.0` → `2.0.0` |
| Minor version (MINOR) | New features that are backward compatible; old usage keeps working | Adding an export button: `2.4.1` → `2.5.0` |
| Patch version (PATCH) | Bug fixes only, no new features | Fixing a typo and a crash on the login page: `2.4.1` → `2.4.2` |

When you increase a larger number, the smaller ones reset to zero: after bumping the minor version the patch version goes back to 0, and after bumping the major version both the minor and patch versions go back to 0.

A suffix can also be added after the version number to mark a test build:

- `v2.5.0-alpha.1`: an early test build; features may be incomplete.
- `v2.5.0-beta.2`: features are mostly complete; users are invited to try it and find problems.
- `v2.5.0-rc.1`: a release candidate; if no major problems turn up, it becomes the official release.

In Git, a **tag** is a fixed name given to a particular commit, and its most common use is marking a version. There are two kinds of tags:

- **Lightweight tag**: just a name pointing at a commit.
- **Annotated tag**: in addition to the name, it stores the tagger, the date and a message; this is the recommended kind for releases.

```bash
# 在目前的 commit 上建立附註標籤
git tag -a v2.4.1 -m "Release v2.4.1"

# 把標籤推上 GitHub（一般 push 不會自動推送標籤）
git push origin v2.4.1

# 查看所有標籤
git tag --list

# 查看某個標籤的說明
git show v2.4.1
```

A clear tagging strategy usually includes three conventions:

1. **Consistent format**: always use `v` followed by a semantic version number, such as `v1.0.0` — not `1.0` one time and `release-2026` the next.
2. **Tags never move**: once a tag is published, never point it at a different commit, or what users download will not match the version number; if you find a problem, publish a new version instead.
3. **Tag only on main or a release branch**: make sure the tag points at code that has passed checks and is ready to ship.

While a project is still in early development and its interface may change at any time, the version often stays at `0.x.y`, such as `v0.3.0`. Under the SemVer convention, a leading `0` means "stability is not yet guaranteed"; once the features and interface settle down, you release `v1.0.0`.

:::tip[💡 Tip]
When deciding which number to bump, ask yourself one question: "After upgrading, will existing users' current way of doing things still work?" If not, bump the major version; if it works and there are new features, bump the minor version; if it is only a bug fix, bump the patch version.
:::

:::warning[⚠️ Common mistake]
`git push` does not push tags by default, so many people create a tag and forget to run `git push origin v2.4.1` (or `git push --tags`), and the version cannot be found on GitHub. After pushing, check the repository's Tags page to confirm.
:::

:::example[📝 Example 1: What is the next version number?]
**Problem**: A tool is currently at version `v3.2.5`. This update adds a "batch import" feature, and all existing features keep working as before. What should the next version number be?

**Steps**:

1. New feature, backward compatible → increase the minor version.
2. The minor version goes from 2 to 3, and the patch version resets to zero.
3. The major version stays the same.

**Answer**: `v3.3.0`.
:::

:::example[📝 Example 2: Creating and pushing a version tag]
**Problem**: The project has been merged into main and has passed its checks, and you are ready to release `v1.0.0`. Write the commands to create an annotated tag and push it to GitHub.

**Steps**:

1. First switch back to main and pull the latest code: `git switch main`, `git pull`.
2. Create the annotated tag: `git tag -a v1.0.0 -m "Release v1.0.0"`.
3. Push the tag: `git push origin v1.0.0`.

**Answer**: Run the three steps in order, and `v1.0.0` will appear on GitHub's Tags page.
:::

:::quiz[🧠 Quiz 5-1]
**1. In the semantic version `v2.4.1`, what do the three numbers represent, in order?**
- [x] Major version, minor version, patch version
- [ ] Year, month, day
- [ ] Patch version, minor version, major version

> Explanation: The SemVer format is MAJOR.MINOR.PATCH — major version, minor version, patch version.

**2. Which kind of change should increase the major version?**
- [x] Removing an old API, an incompatible change that breaks existing usage
- [ ] Adding a small backward-compatible feature
- [ ] Fixing a typo

> Explanation: Incompatible, breaking changes bump the major version; new features bump the minor version; bug fixes bump the patch version.

**3. The current version is `v1.9.3` and you only fixed one bug. What is the next version?**
- [x] `v1.9.4`
- [ ] `v1.10.0`
- [ ] `v2.0.0`

> Explanation: For a bug fix only, increase just the patch version and leave the other numbers unchanged.

**4. You created a tag locally, so why can you not see it on GitHub?**
- [x] `git push` does not push tags by default; you need to run `git push origin <tag-name>` separately
- [ ] Tags can only exist on your local machine
- [ ] GitHub does not support tags

> Explanation: Tags must be pushed explicitly, for example with `git push origin v1.0.0` or `git push --tags`.
:::

## 5-2 Creating a Release: notes, assets and generated notes

A **Release** is a "delivery page" that GitHub layers on top of a tag: it packages the source code for that tag into archives and provides a page where you can write update notes and attach compiled programs or installers, so users can download and use the software without knowing Git.

The steps to create a Release on GitHub:

1. On the right side of the repository (or in the "Releases" tab), click "Draft a new release".
2. Choose an existing tag, or enter a new tag name (such as `v1.0.0`) so GitHub creates the tag at the same time, and confirm the target branch is main.
3. Fill in the title, for example `v1.0.0 — Stable release`.
4. Write the release notes.
5. Drag in assets as needed, such as `app-windows.zip` or `app-macos.dmg`.
6. If it is a test build, tick "Set as a pre-release"; once everything looks right, click "Publish release".

**How do you write release notes?** Good notes let users quickly judge "should I upgrade, and will upgrading cause problems?" A common structure:

```markdown
### 新增功能
- 支援批次匯入 CSV（#128）

### 修正
- 修復登入頁在小螢幕上按鈕被遮住的問題（#131）

### 注意事項
- 設定檔格式已更新，升級前請先備份 config.json
```

**Generate release notes**: When creating a Release, clicking the "Generate release notes" button makes GitHub automatically list the changes and contributors based on the pull requests merged since the previous tag. To keep the generated content tidy, you can add a `.github/release.yml` file to the repository to define categorisation rules — for example, putting pull requests labelled `enhancement` under "New features", those labelled `bug` under "Fixes", and excluding pull requests labelled `ignore-for-release`.

Things to note about **assets**:

- Every Release automatically includes source code archives (`.zip` and `.tar.gz`) for that tag, so you do not need to upload the source yourself.
- Assets you upload yourself should be finished products users can use directly: installers, executables, or a PDF manual.
- Asset file names should include the version or platform, such as `tool-v1.0.0-windows-x64.zip`, so users do not download the wrong version.
- You can include a checksum file (such as `SHA256SUMS.txt`) so users can verify the downloaded file is not corrupted or tampered with.

If you find a mistake in the notes after publishing, you can edit the Release page directly to fix the text or replace assets; but if the program itself has a problem, the right approach is to fix it and publish a new patch version (such as `v1.0.1`) rather than quietly swapping the `v1.0.0` assets — otherwise the same version number would correspond to different content and cause confusion.

You can also create a Release from the terminal with the GitHub CLI:

```bash
gh release create v1.0.0 ./dist/tool-v1.0.0-windows-x64.zip \
  --title "v1.0.0 — 正式版" \
  --notes-file RELEASE_NOTES.md
```

:::tip[💡 Tip]
If you write clear pull request titles and apply the right labels as you merge, the list produced by "Generate release notes" at release time will need almost no editing, saving you the tidying-up time.
:::

:::warning[⚠️ Common mistake]
Never upload passwords, keys or config files containing personal data as assets. Release assets are publicly downloadable (in a public repository), so check the contents of your archives before uploading.
:::

:::example[📝 Example 1: What should this Release include?]
**Problem**: A small desktop tool is about to release `v2.0.0`, with Windows and macOS builds. Plan the list of assets.

**Steps**:

1. GitHub attaches the source code archives automatically, so you do not need to upload them yourself.
2. Upload the finished builds for both platforms, with the version and platform in the file names: `tool-v2.0.0-windows-x64.zip` and `tool-v2.0.0-macos-arm64.dmg`.
3. Also attach a `SHA256SUMS.txt` checksum file so users can verify the files' integrity.

**Answer**: The two platform installers plus the checksum file; the source code is provided by GitHub automatically.
:::

:::example[📝 Example 2: Categorising the generated notes]
**Problem**: The team wants the automatically generated release notes to sort pull requests into two categories, "New features" and "Fixes". How should they do this?

**Steps**:

1. Create `.github/release.yml` in the repository.
2. Define the categories: the `enhancement` label goes under "New features", and the `bug` label goes under "Fixes".
3. Make sure labels are correct before merging pull requests day to day; at release time, click "Generate release notes".

**Answer**: Use `.github/release.yml` to categorise by pull request label, so tidy notes are generated automatically at release time.
:::

:::quiz[🧠 Quiz 5-2]
**1. What is the relationship between a GitHub Release and a tag?**
- [x] A Release is built on top of a tag, adding a notes page and assets
- [ ] A Release replaces the tag; the two cannot coexist
- [ ] A tag is an asset of a Release

> Explanation: Every Release corresponds to a tag, and GitHub provides notes, assets and source archives on top of it.

**2. Where does the content produced by "Generate release notes" mainly come from?**
- [x] The pull requests merged since the previous tag
- [ ] The repository's README
- [ ] User comments

> Explanation: GitHub builds the list of changes and contributors from the pull requests merged between the two tags.

**3. After publishing, you discover a serious bug in the program. What is the correct way to handle it?**
- [x] Fix it and publish a new patch version, such as `v1.0.1`
- [ ] Quietly replace the `v1.0.0` assets without changing the version number
- [ ] Delete the whole repository

> Explanation: The same version number should always correspond to fixed content; fix the bug in a new version and tell users in the notes to upgrade.

**4. Which of the following should not be uploaded as a Release asset?**
- [x] A config file containing passwords and keys
- [ ] A Windows installer
- [ ] A SHA256 checksum file

> Explanation: In a public repository anyone can download the assets, so secret data must never go in them.
:::

## 5-3 GitHub Packages: publishing and installing packages

A Release is for delivering "a finished product for people", while a **package** is "a library for other programs": another project writes one dependency declaration in its config file, and the tooling automatically downloads the correct version. **GitHub Packages** is GitHub's package registry, supporting formats such as npm (JavaScript), NuGet (.NET), Maven/Gradle (Java), RubyGems and Docker container images, so packages and source code can be managed on the same platform.

Taking an npm package as an example, the publishing process is as follows:

**Step 1: Set the package name and publishing location in `package.json`.** For GitHub Packages, an npm package name must be scoped to its owner, in the format `@owner/package-name`:

```json
{
  "name": "@my-org/my-tool",
  "version": "1.0.0",
  "publishConfig": {
    "registry": "https://npm.pkg.github.com"
  }
}
```

**Step 2: Log in and publish.** You need a token with the `write:packages` permission; in GitHub Actions you can use the built-in `GITHUB_TOKEN` directly.

```bash
npm login --registry=https://npm.pkg.github.com
npm publish
```

Once publishing succeeds, the package appears in the "Packages" section on the right side of the repository page; clicking into it shows each version, how to download it, and the projects that depend on it.

On the **installing side**, you need an `.npmrc` file in the project root telling npm to fetch packages under this scope from GitHub Packages:

```text
@my-org:registry=https://npm.pkg.github.com
```

After that, install as usual:

```bash
npm install @my-org/my-tool
```

If the package is private, the installer also needs a token with the `read:packages` permission, referenced in `.npmrc` through an environment variable — never write the token in plain text into the repository:

```text
//npm.pkg.github.com/:_authToken=${NODE_AUTH_TOKEN}
```

Other formats work the same way, just with different tools: Docker images are pushed to `ghcr.io/owner/image-name:tag`, NuGet packages use `dotnet nuget push`, and Maven packages set the repository URL in `pom.xml`. Three principles apply across all of them:

1. **Package version matches the tag**: the package's `version` should be the same as the Git tag and the Release version, avoiding confusion like "the program is 1.0 but the package is 0.9".
2. **A published version cannot be overwritten**: once a version number has been published, it cannot be uploaded again (most formats simply reject it); if the content is wrong, publish a new version.
3. **Least privilege**: use `write:packages` for publishing and `read:packages` for installing; do not run around with a token that has every permission.

GitHub Packages does not conflict with public registries (such as the official npm registry): publish to a public registry when you want maximum exposure and installation without logging in; GitHub Packages is the better fit when the package is only for people inside your organisation or specific users, or when you want it tied to repository permissions.

:::tip[💡 Tip]
Once a package is linked to a repository, the package page shows the README and version history. Put the installation commands in the README so users can follow them as soon as they land on the page.
:::

:::warning[⚠️ Common mistake]
If an npm package name has no `@owner/` prefix, or the prefix does not match the repository owner, publishing to GitHub Packages will fail. Before publishing, check the `name` and `publishConfig.registry` in `package.json`.
:::

:::example[📝 Example 1: Checking a package name]
**Problem**: The organisation `study-team` wants to publish the library `date-helper` to GitHub Packages (npm). What should the `name` in `package.json` be?

**Steps**:

1. npm packages on GitHub Packages must be scoped to the owner.
2. The owner is the organisation `study-team`, and the package name is `date-helper`.
3. Put together, that gives `@study-team/date-helper`.

**Answer**: `"name": "@study-team/date-helper"`, with the registry set to `https://npm.pkg.github.com`.
:::

:::example[📝 Example 2: Installing a private package]
**Problem**: A colleague tries to install the organisation's private package `@study-team/date-helper`, but `npm install` returns a 404 error. What setting might be missing?

**Steps**:

1. Without an `.npmrc`, npm looks in the official registry, where the private package naturally cannot be found.
2. The `.npmrc` needs to specify `@study-team:registry=https://npm.pkg.github.com`.
3. A private package also needs a `read:packages` token, provided through the `NODE_AUTH_TOKEN` environment variable.

**Answer**: Add the registry setting and the read token to `.npmrc`, then install again.
:::

:::quiz[🧠 Quiz 5-3]
**1. What is GitHub Packages mainly for?**
- [x] Hosting and distributing packages for other programs to use, such as npm, NuGet and Docker images
- [ ] Backing up the whole repository
- [ ] Sending email to users

> Explanation: Packages is a package registry that lets other projects automatically download libraries through dependency declarations.

**2. When publishing an npm package to GitHub Packages, what format must the name take?**
- [x] `@owner/package-name`
- [ ] Any name is fine
- [ ] It must start with `github-`

> Explanation: The scope must be the repository owner, for example `@my-org/my-tool`.

**3. Which file tells npm, on the installing side, to fetch packages from GitHub Packages?**
- [x] The `.npmrc` file in the project root
- [ ] `README.md`
- [ ] `.gitignore`

> Explanation: Writing `@owner:registry=https://npm.pkg.github.com` in `.npmrc` is all it takes.

**4. After package `1.0.0` is published, you find an error in its contents. What should you do?**
- [x] Fix it and publish a new version, such as `1.0.1`
- [ ] Re-upload with the same version number to overwrite it
- [ ] Change the version number to `0.9.9`

> Explanation: A published version cannot be overwritten; fix the error by bumping the patch version and publishing a new release.
:::

## 5-4 Automating releases and rolling back

Manual releases are error-prone: forgetting to update the version number, uploading the wrong asset, leaving the notes unwritten. Use **GitHub Actions** to automate releasing; a common design is "pushing a version tag triggers the release workflow":

```yaml
name: Release
on:
  push:
    tags:
      - 'v*.*.*'
permissions:
  contents: write
jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Build
        run: ./build.sh
      - name: Create release
        uses: softprops/action-gh-release@v2
        with:
          generate_release_notes: true
          files: dist/*
```

This workflow means: as soon as a tag matching `v*.*.*` is pushed, GitHub automatically builds the project, creates a Release, generates the notes and uploads the assets in `dist/`. All the maintainer has to do is create the tag:

```bash
git tag -a v1.1.0 -m "Release v1.1.0"
git push origin v1.1.0
```

A few practical points for automated releases:

- **Run the tests before releasing**: run the test step first in the workflow, and stop the release if the tests fail, so a broken version never gets out.
- **Be explicit about permissions**: creating a Release needs `contents: write`; publishing a package needs `packages: write`. Give the workflow only the permissions it needs.
- **One source for the version number**: let the tag decide the version, and have the build script read the version from the tag and stamp it into the product, rather than writing it separately in several files.
- **Validate with a pre-release first**: for a major update, first publish `v2.0.0-rc.1` with pre-release ticked, and only publish the stable release once everything checks out.

A **rollback** means quickly returning to the previous working version when a new release causes problems. Decide how you will roll back in advance, so you do not panic when an incident happens:

1. **Finished programs**: pin an announcement about the problem at the top of the Release notes and advise users to download the previous version; at the same time, mark the faulty Release as a pre-release or note it in the title, so fewer people download it.
2. **Packages**: do not delete the published version (other people's projects may already have locked onto it, and deleting it would break their builds); publish a fixed version as soon as possible, and state in the notes which versions are affected.
3. **Deployed services**: keep the previous version's build artefacts and deployment records, and redeploy the version corresponding to the old tag if needed.
4. **Data format changes**: if the new version changed the data format, check before rolling back whether the old version can read the new format; this is also why major format changes should bump the major version and carry a warning in the notes.

Rolling back is not failure — it is part of the release process. A pre-release checklist might include: tests passing, version number correct, notes written, assets complete, and the previous version still downloadable. The more fixed the checklist, the calmer the release.

:::tip[💡 Tip]
Try the release workflow first in a test repository, or with a tag like `v0.0.1-test`, and confirm the assets and notes are correct before using it for a real release.
:::

:::warning[⚠️ Common mistake]
Deleting a faulty package version or Release outright may look tidy, but it breaks the builds of users who already depend on that version. Keeping the version, announcing the problem and publishing a fix is the responsible approach.
:::

:::example[📝 Example 1: Designing the automatic release trigger]
**Problem**: The team wants "pushing a tag that starts with `v` automatically creates a Release", while everyday pushes to main should not release anything. How should the workflow trigger be written?

**Steps**:

1. The trigger event is push, but limited to tags.
2. Use `tags: ['v*.*.*']` to filter, accepting only version-format tags.
3. Ordinary branch pushes do not match the condition, so they do not trigger it.

**Answer**: Set `tags: ['v*.*.*']` under `on.push`, so only pushing a version tag triggers a release.
:::

:::example[📝 Example 2: The new version broke]
**Problem**: An hour after `v2.1.0` is published, users report that the program crashes as soon as it opens. List the steps to handle this.

**Steps**:

1. First pin an announcement about the problem at the top of the `v2.1.0` Release notes, advising users to switch back to `v2.0.0`.
2. Mark `v2.1.0` as a pre-release to reduce further downloads, but do not delete it.
3. Find the cause, fix it, test it, then publish `v2.1.1`, noting in the release notes that the crash is fixed.

**Answer**: Announce the problem and guide users back to the old version → mark the faulty version → publish a fixed version, rather than deleting the version or quietly swapping the assets.
:::

:::quiz[🧠 Quiz 5-4]
**1. What is the common way to trigger an automated release with GitHub Actions?**
- [x] Pushing a tag that matches the version format, such as `v*.*.*`
- [ ] Releasing every time someone leaves a comment
- [ ] Automatically releasing the latest code every night

> Explanation: Triggering on a version tag ensures what gets released is a clearly marked version that has passed checks.

**2. Which permission does an automated release workflow need to create a Release?**
- [x] `contents: write`
- [ ] `issues: write`
- [ ] No permission at all

> Explanation: Creating a Release writes to the repository contents, so it needs `contents: write`; publishing a package needs `packages: write`.

**3. A new package version has a serious bug. Why is deleting that version not recommended?**
- [x] Users who already depend on that version would have their builds break
- [ ] GitHub does not allow deleting anything
- [ ] Deleting it would make the repository disappear

> Explanation: Deleting a version breaks other people's dependency locks; announce the problem and publish a fixed version instead.

**4. What does "rollback" mean?**
- [x] Quickly returning to the previous working version when a new release causes problems
- [ ] Rewriting all the code from scratch
- [ ] Deleting all tags and starting over

> Explanation: A rollback is a prepared escape route: get users back onto a stable version first, then deal with the fix.
:::

:::try[🧪 Try it]
1. In a practice repository, finish a small feature and decide the version number using semantic versioning (for example `v0.1.0`).
2. Create an annotated tag and push it: `git tag -a v0.1.0 -m "Release v0.1.0"`, `git push origin v0.1.0`.
3. On GitHub, create a Release from that tag, click "Generate release notes" to produce the notes, then add "New features / Fixes" categories by hand.
4. Upload an asset (for example, zip up the project), publish, then download it from the Release page to confirm the contents are correct.
5. Fix a small bug and publish `v0.1.1`, and watch how the Releases page lists the two versions.
:::

:::challenge[🔥 Challenge]
1. Add a `.github/release.yml` to the repository that sorts pull requests by label into "New features", "Fixes" and "Documentation", and excludes pull requests labelled `ignore-for-release`; at the next release, verify that the generated notes are categorised correctly.
2. Write a GitHub Actions workflow that, when a `v*.*.*` tag is pushed, runs the tests first and, on success, creates a Release and uploads the build artefacts; verify the whole pipeline with a test tag.
3. Think it through: if your tool changed its config file format so old config files can no longer be read, how should the version number be bumped? What should the release notes warn users about? And what do you need to watch out for when rolling back?
:::

:::key[🔑 Key terms]
**Semantic Versioning (SemVer)**: the `major.minor.patch` versioning scheme — incompatible changes bump the major version, new features bump the minor version, and bug fixes bump the patch version. **Tag**: a fixed name pointing at a particular commit, commonly used to mark a version. **Annotated tag**: a tag that carries the tagger and a message; recommended for releases. **Release**: the delivery page GitHub provides on top of a tag, with notes, assets and source archives. **Release notes**: the text that tells users what changed in this version. **Generated release notes**: the feature that builds a change list automatically from merged pull requests, categorisable via `.github/release.yml`. **Pre-release**: a Release marked as a test build. **GitHub Packages**: GitHub's package registry, supporting formats such as npm, NuGet and Docker images. **Scope**: the `@owner/` prefix in an npm package name. **Rollback**: returning to the previous working version when a new release causes problems.
:::

:::exam[🏆 Chapter 5 test]
**1. The current version is `v2.3.4`. This update removes an old API and existing usage breaks. What should the next version be?**
- [x] `v3.0.0`
- [ ] `v2.4.0`
- [ ] `v2.3.5`

> Explanation: An incompatible change bumps the major version, and the minor and patch versions reset to zero.

**2. What does `v1.5.0-beta.1` mean?**
- [x] A test build of `1.5.0` that has not been officially released yet
- [ ] A stable release newer than `1.5.0`
- [ ] An invalid version format

> Explanation: The suffixes alpha, beta and rc mark pre-release test builds.

**3. Which kind of tag is recommended when publishing a version?**
- [x] An annotated tag, carrying a message
- [ ] A lightweight tag, because it is faster
- [ ] No tag is needed

> Explanation: An annotated tag stores the tagger, date and message, which suits an official release.

**4. When you create a Release, what does GitHub attach automatically?**
- [x] Source code archives for that tag (zip and tar.gz)
- [ ] Users' personal data
- [ ] The repository password

> Explanation: The source archives are provided automatically; assets you upload yourself should be finished products such as installers.

**5. What is `.github/release.yml` for?**
- [x] Defining the pull request categorisation rules for generated release notes
- [ ] Setting the repository password
- [ ] Deleting old Releases

> Explanation: It sorts changes into categories by pull request label, keeping the generated notes tidy.

**6. When is it appropriate to tick "Set as a pre-release"?**
- [x] Publishing a beta or rc test build for users to try
- [ ] Publishing a stable release
- [ ] Before deleting a Release

> Explanation: A pre-release marks a test build that has not been officially released yet.

**7. When publishing an npm package to GitHub Packages, what should the registry be set to?**
- [x] `https://npm.pkg.github.com`
- [ ] `https://registry.npmjs.org`
- [ ] The repository URL is enough

> Explanation: The npm registry for GitHub Packages is npm.pkg.github.com; registry.npmjs.org is the official public registry.

**8. How should the token be provided when installing a private package?**
- [x] Referenced through an environment variable, never written in plain text into the repository
- [ ] Written directly in the README
- [ ] Emailed to all your colleagues

> Explanation: `.npmrc` references `${NODE_AUTH_TOKEN}` so the token does not leak.

**9. In an automated release workflow, what is the most important step before releasing?**
- [x] Run the tests first, and stop the release if they fail
- [ ] Delete the old versions first
- [ ] Notify all users first

> Explanation: Only release once the tests pass, so a broken version never reaches users.

**10. A new version causes crashes. What is the correct rollback handling?**
- [x] Announce the problem, guide users back to the old version, and publish a fixed version
- [ ] Delete the Release and tag and pretend it never happened
- [ ] Quietly swap the asset contents

> Explanation: Keeping the version history, announcing transparently and publishing a fix preserves both user trust and dependency stability.
:::
