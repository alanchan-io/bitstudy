---
title: 'Tags, version numbers and hunting bugs: tag, blame and bisect'
order: 8
level: 3
minutes: 25
summary: 'Mark releases with git tag and semantic versioning, trace where every change came from with git log and git blame, and use git bisect to binary-search for the commit that broke the program.'
---

:::note[📌 Chapter focus]
Version control is not only about "saving" — it is also a set of search tools. In this chapter you will learn three things: **how to remember important versions with tags** (such as v1.0.0), **how to trace where each change came from** (log, blame), and **how to quickly find the commit that broke the program** when something suddenly stops working (bisect).
:::

## 8-1 Version tags: git tag and semantic versioning

A **tag** is a name pinned to a specific commit, usually used to mark a release. It differs from a branch: a branch moves forward as new commits arrive, while a tag always points to the same commit.

There are two ways to create a tag:

```bash
git tag v1.0.0
```

This is a **lightweight tag** — just a name. The other kind is an **annotated tag**:

```bash
git tag -a v1.0.0 -m "First stable release"
```

It stores the tagger, the date and a message inside Git (like a commit). **Use annotated tags for real releases**: they carry more complete information.

Common operations:

| Command | What it does |
| --- | --- |
| `git tag` | List all tags |
| `git tag -l "v1.*"` | List tags matching a pattern |
| `git show v1.0.0` | Show the tag's information and the commit it points to |
| `git tag -d v1.0.0` | Delete a tag on your local machine |
| `git push origin v1.0.0` | Push only this tag to the remote |
| `git push --tags` | Push all tags |
| `git switch --detach v1.0.0` | Temporarily check out the files at that version (detached HEAD) |

Note: **`git push` does not push tags automatically** — you have to run the commands above separately. And `git switch --detach v1.0.0` puts you in "detached HEAD" state (HEAD points directly to the commit rather than to a branch); when you are done looking, use `git switch main` to return to the branch. If you want to start a branch from that version, use `git switch -c hotfix v1.0.0`.

**Semantic Versioning (SemVer)** is the conventional way to write version numbers: `MAJOR.MINOR.PATCH`.

| Part | When it increases | Example |
| --- | --- | --- |
| MAJOR | Incompatible changes | `1.4.2` → `2.0.0` |
| MINOR | New features, backward compatible | `1.4.2` → `1.5.0` |
| PATCH | Bug fixes, backward compatible | `1.4.2` → `1.4.3` |

You can also add a pre-release suffix, such as `v2.0.0-beta.1`. If your project does releases, record them in `CHANGELOG.md` as well.

:::tip[💡 Tip]
The usual tag name is `v1.0.0` (with a leading v). Once a version has been tagged and published, never move that tag to a different commit; when you need to fix a bug, publishing a new version number (for example v1.0.1) is clearer.
:::

:::warning[⚠️ Common mistakes]
Ran `git push` but no tag appears on GitHub? Tags have to be pushed separately: `git push origin v1.0.0` or `git push --tags`. Also, deleting a tag only deletes the local one by default; on the remote use `git push origin --delete v1.0.0`.
:::

:::example[📝 Example 1: Which version number should we use?]
**Problem**: The current version is `1.4.2`. The software gained a backward-compatible feature. Which version should it become?

**Steps**:

1. A new backward-compatible feature → increment MINOR.
2. Keep MAJOR the same and reset PATCH to zero.
3. So the answer is `1.5.0`.

**Answer**: `1.5.0`.
:::

:::example[📝 Example 2: Lightweight or annotated?]
**Problem**: Xiaomei wants to publish her first official release, v1.0.0, on GitHub and wants the tag to contain a release note, the tagger and the date. Which kind of tag should she use?

**Steps**:

1. A lightweight tag is only a name — it carries no extra information.
2. An annotated tag stores the tagger, the date and a message.
3. For a real release, use `git tag -a v1.0.0 -m "..."` and then push it with `git push origin v1.0.0`.

**Answer**: Use an annotated tag: `git tag -a v1.0.0 -m "First stable release"`, then push it.
:::

:::quiz[🧠 Quiz 8-1]
**1. Which command creates an annotated tag v1.0.0?**
- [x] `git tag -a v1.0.0 -m "Release notes"`
- [ ] `git branch v1.0.0`
- [ ] `git push v1.0.0`

> Explanation: `-a` creates an annotated tag and `-m` attaches a message. A branch is different from a tag: a branch moves.

**2. Will `git push` push tags to the remote automatically?**
- [x] No — use `git push origin <tag>` or `--tags`
- [ ] Yes, every tag is pushed automatically
- [ ] Only annotated tags are pushed automatically

> Explanation: Tags must be pushed separately; `git push --tags` pushes all tags at once.

**3. Under semantic versioning, which number should increase when you add a backward-compatible feature?**
- [x] MINOR
- [ ] MAJOR
- [ ] PATCH

> Explanation: MINOR is for backward-compatible features; MAJOR is for incompatible changes; PATCH is for bug fixes.

**4. What is the main difference between a tag and a branch?**
- [x] A tag stays fixed at one commit; a branch moves as new commits are made
- [ ] A tag can only be used locally
- [ ] A branch cannot be deleted

> Explanation: A branch is a movable pointer, while a tag always points to the commit it was created on.
:::

## 8-2 Digging through history: filtering with git log

Once a project has hundreds of commits, you need to *query* the history rather than just browse it. `git log` has a series of filters:

```bash
git log --oneline -5                # show only the latest 5 commits
git log --oneline --since="2 weeks ago"
git log --oneline --author="Alan"
git log --oneline --grep="login"    # commits whose message contains login
git log --oneline -- docs/          # only commits touching the docs folder
git log --oneline --all --graph --decorate
```

Some especially useful combinations:

- **View the history of one file**:

```bash
git log --oneline -- hello.txt
git log -p -- hello.txt      # show the diff of every change too
```

If the file was renamed, add `--follow` to trace its history before the rename.

- **Find when a line of text was added or removed** (pickaxe):

```bash
git log -S "old function name" --oneline
```

`-S` lists commits where the number of occurrences of that string changed. This is great for questions like "when was this feature removed?". `-G` uses a regular expression to match the diff content instead.

- **View the history of a range of lines**:

```bash
git log -L 10,20:hello.txt
```

`-L` traces the story of lines 10 to 20 of `hello.txt`.

- **Range queries**:

```bash
git log --oneline v1.0.0..main          # commits after v1.0.0 up to main
git log --oneline main..origin/main     # commits on the remote that you don't have yet
```

:::tip[💡 Tip]
`git log --oneline --decorate --graph --all` is the classic overview. Add it to your notes or create a git alias (`git config --global alias.lg "log --oneline --graph --decorate --all"`) and then you only need to type `git lg`.
:::

:::warning[⚠️ Common mistakes]
`--grep` searches **commit messages**, not file contents. To search file contents use `git grep "string"` or the `-S` option above. Also, the `--` in `git log -- file` is required: it separates the options from the file path.
:::

:::example[📝 Example 1: Who changed the login feature?]
**Problem**: The project has many commits about "fix login problem", and Xiaohua only wants the commits whose message contains "login". Which command should he use?

**Steps**:

1. Searching commit messages for a keyword → `--grep`.
2. Add `--oneline` to keep the output compact.
3. Command: `git log --oneline --grep="login"`.

**Answer**: `git log --oneline --grep="login"`.
:::

:::example[📝 Example 2: When was this feature deleted?]
**Problem**: Xiaomei noticed that a function called `oldPayment` is gone and wants to know which commit deleted it. What should she use?

**Steps**:

1. She needs commits where the number of occurrences of a string changed → `-S`.
2. Command: `git log -S "oldPayment" --oneline`.
3. Once she finds the commit, `git show <hash>` shows the detailed diff.

**Answer**: `git log -S "oldPayment" --oneline`.
:::

:::quiz[🧠 Quiz 8-2]
**1. To list only the last 5 commits, use?**
- [x] `git log --oneline -5`
- [ ] `git log --all`
- [ ] `git show -5`

> Explanation: `-5` limits the number of entries; `--oneline` prints one line per commit.

**2. To search commit messages for commits containing "fix", which option do you add?**
- [x] `--grep="fix"`
- [ ] `--author="fix"`
- [ ] `-p fix`

> Explanation: `--grep` matches the commit message; `--author` matches the author.

**3. What is `git log -S "oldFunction"` used for?**
- [x] Finding commits where the number of occurrences of that string changed
- [ ] Deleting files that contain the string
- [ ] Counting lines of code in the project

> Explanation: `-S` (pickaxe) is the tool for finding when a piece of text was added or removed.

**4. What does `git log --oneline v1.0.0..main` show?**
- [x] Commits after v1.0.0 that are reachable from main
- [ ] The file contents of v1.0.0 and main
- [ ] Every commit on every branch

> Explanation: The range form `A..B` means the commits in B that are not in A.
:::

## 8-3 git blame: where did this line come from?

`git blame` annotates a file line by line with "which commit, who and when changed this line". It is not for assigning blame (the name is only a metaphor); it is for **understanding why a line of code is written the way it is**.

```bash
git blame hello.txt
```

The output looks roughly like this:

```text
8f3c2a1 (Alan Chen 2026-12-16 10:12:03 +0800 1) Hello, Git!
1a2b3c4 (Mei Chen  2026-12-16 11:03:45 +0800 2) This is my second change.
1a2b3c4 (Mei Chen  2026-12-16 11:03:45 +0800 3) Line three.
```

The fields are, in order: the short hash, the author, the date, the line number and the content.

Useful options:

```bash
git blame -L 5,10 hello.txt     # only lines 5 to 10
git blame -w hello.txt          # ignore whitespace changes
git log -p -L 5,10:hello.txt    # the full history of those lines
```

When a problematic line shows up, the next step is usually:

```bash
git show 1a2b3c4
```

Reading that commit's full message and diff often reveals the reason or a link to an Issue. `git blame` is a starting point, not the destination.

:::tip[💡 Tip]
Use `git blame` when you see a line of code and can't tell why it is written that way; it often leads you to the original commit message or Issue discussion. Keep the focus on the code, not on blaming a colleague.
:::

:::warning[⚠️ Common mistakes]
By default `git blame` treats formatting and whitespace tweaks as the last change to a line, hiding the real edits. Adding `-w` ignores whitespace so you can focus on content changes.
:::

:::example[📝 Example 1: Reading blame output]
**Problem**: `git blame` shows:

```text
9d8e7f6 (Hua Wang 2026-12-15 09:00:00 +0800 12) retry_count = 3
```

Which commit, who, and when changed this line?

**Steps**:

1. `9d8e7f6` is the short hash of the commit.
2. `Hua Wang` is the author, and the time is 2026-12-15 09:00.
3. The line number is 12 and the content is `retry_count = 3`.

**Answer**: Commit `9d8e7f6`, author Hua Wang, changed on 2026-12-15 09:00; line 12 of the file.
:::

:::example[📝 Example 2: What should I look up next?]
**Problem**: Xiaomei used `git blame` and found a strange line coming from commit `abc1234`. She wants to understand why it was written that way. What should she enter next?

**Steps**:

1. Use `git show abc1234` to read that commit's message and diff.
2. If the message contains `Closes #12`, go to GitHub and read the discussion on Issue #12.
3. You can also run `git log -p -L line,line:file` to see the line's whole evolution.

**Answer**: Run `git show abc1234` and follow the Issue number in the message to read the discussion.
:::

:::quiz[🧠 Quiz 8-3]
**1. What does `git blame hello.txt` show?**
- [x] Which commit, who, and when changed each line of the file
- [ ] Every content difference in the file
- [ ] The date the file was created

> Explanation: blame annotates each line with the commit and author of its most recent change.

**2. To see blame for only lines 5 to 10 of a file, use?**
- [x] `git blame -L 5,10 hello.txt`
- [ ] `git blame -5 hello.txt`
- [ ] `git blame hello.txt --all`

> Explanation: `-L` specifies a line range in the form `start,end`.

**3. What is `git blame -w` for?**
- [x] Ignoring whitespace changes
- [ ] Showing warnings only
- [ ] Writing without saving

> Explanation: `-w` ignores differences caused by whitespace alone (indentation, spaces), keeping blame focused on real content changes.

**4. You found a problematic line. What is the best next step?**
- [x] Use `git show <hash>` to read that commit's message and diff
- [ ] Delete the whole project immediately
- [ ] Change your colleague's password

> Explanation: `git show` reveals what was changed and why, a great way to understand the line.
:::

## 8-4 git bisect: binary search for the broken commit

The program worked fine yesterday and is broken today, with possibly dozens of commits in between. Testing them one by one is too slow — **git bisect** uses binary search: check the commit in the middle and cut the range in half.

The basic flow:

```bash
git bisect start
git bisect bad                 # the current commit is broken
git bisect good v1.0.0         # this tag (or hash) is good
```

Git checks out a commit in the middle and asks you to test it. After testing, tell Git:

```bash
git bisect good   # this commit is good
# or
git bisect bad    # this commit is bad
```

Keep going, and Git will eventually print:

```text
abc1234 is the first bad commit
```

That is the first commit that introduced the problem. Finally, remember to leave bisect mode:

```bash
git bisect reset
```

If you can write a command that tests automatically (exit code 0 means pass, non-zero means fail), you can let bisect run by itself:

```bash
git bisect run python3 test_all.py
```

Git then repeats "check out, run the test, narrow the range" for you until it finds the offending commit.

A little arithmetic: with 64 candidate commits, bisect needs at most about 6 checks (2⁶ = 64); with 1000 commits, about 10.

:::tip[💡 Tip]
Before starting a bisect, confirm that the broken state is stable and reproducible. If the problem only happens occasionally, the bisect result is not trustworthy.
:::

:::warning[⚠️ Common mistakes]
During bisect Git checks out different commits (detached HEAD), so the files in your working tree change — remember to `git stash` uncommitted changes first, or work in a clean repository. And don't forget `git bisect reset` to return to your original branch when you are done.
:::

:::example[📝 Example 1: How many checks?]
**Problem**: You binary-search for a broken commit among 100 commits. What is the worst-case number of checks?

**Steps**:

1. Binary search halves the range each time.
2. 100 → 50 → 25 → 12 → 6 → 3 → 1.
3. About 7 checks.

**Answer**: About 7 checks (each time halving the range).
:::

:::example[📝 Example 2: The order of bisect commands]
**Problem**: Xiaohua knows that the current `main` is broken while the tag `v1.0.0` from three months ago is good. Write the start and end commands for the bisect.

**Steps**:

1. Start: `git bisect start`.
2. Mark the current commit as bad: `git bisect bad`.
3. Mark the good version: `git bisect good v1.0.0`.
4. Follow Git's prompts, test and report good/bad, then quit with `git bisect reset`.

**Answer**:

```bash
git bisect start
git bisect bad
git bisect good v1.0.0
# test as prompted and report good / bad
git bisect reset
```
:::

:::quiz[🧠 Quiz 8-4]
**1. What method does `git bisect` use to find the problematic commit?**
- [x] Binary search, halving the range each time
- [ ] Picking a commit at random
- [ ] Checking every commit at once

> Explanation: bisect is binary search: it checks the middle commit each time and narrows down to the first bad commit.

**2. When starting bisect, how do you mark the current commit as bad?**
- [x] `git bisect bad`
- [ ] `git bisect reset`
- [ ] `git bisect good`

> Explanation: `git bisect bad` marks the current commit as broken; `good` marks a commit as working.

**3. After finding the first bad commit, how do you exit bisect mode?**
- [x] `git bisect reset`
- [ ] `git bisect start`
- [ ] `git rebase --abort`

> Explanation: `git bisect reset` ends the bisect and moves HEAD back to your original branch.

**4. What does `git bisect run ./test.sh` do?**
- [x] Runs the test script automatically and decides good/bad from its result until the bad commit is found
- [ ] Runs the test once and stops
- [ ] Deletes the test script

> Explanation: `bisect run` makes Git repeatedly check out commits and run the script; exit code 0 means good, non-zero means bad.
:::

:::try[🧪 Try it]
1. In `git-practice` create a tag: `git tag -a v0.1.0 -m "first tag"`, then run `git tag` to confirm.
2. Use `git log --oneline --grep="..."` to search the commit messages you wrote earlier.
3. Run `git blame hello.txt` and find out which commits wrote each line.
4. Try a practice project: write a small program (for example a function that sums 1 to 10), then break it on purpose in one of several commits and use `git bisect` to find that commit (or automate with `git bisect run`).
5. Finally run `git bisect reset` to leave bisect.
:::

:::challenge[🔥 Challenge]
1. Create a `calc.py`, write a working addition function first, commit it and tag it `v1.0.0`; then make 5 small edits, deliberately breaking it in the 3rd one. Find that commit with `git bisect`.
2. Use `git log -S "some string" --oneline` to see which commit deleted which line in your practice project.
3. Create `v1.0.0` with `git tag`, push it to GitHub with `git push origin v1.0.0`, and look at it on GitHub's "Releases" page.
:::

:::key[🔑 Key terms]
**tag**: a name fixed to a commit, used to mark versions. **lightweight tag**: a tag that is only a name. **annotated tag**: a tag carrying an author, date and message (`git tag -a`). **Semantic Versioning (SemVer)**: the `MAJOR.MINOR.PATCH` convention for version numbers. **`git push origin v1.0.0`**: push a single tag. **`git log --grep`**: search by commit message. **`git log -S`**: pickaxe — find commits where the count of a string changed. **`git log -L`**: trace the history of specific lines. **`git blame`**: show the last commit and author for each line. **`git bisect`**: binary-search for the broken commit. **`git bisect run`**: automate bisect. **`git bisect reset`**: leave bisect mode.
:::

:::exam[🏆 Exam: Chapter 8]
**1. Which command creates a tag that includes a message, an author and a date?**
- [x] `git tag -a v1.0.0 -m "Release"`
- [ ] `git tag v1.0.0`
- [ ] `git branch v1.0.0`

> Explanation: `-a` makes an annotated tag that stores the author, date and message; without `-a` you get only a lightweight tag.

**2. What is the command to push a single tag to GitHub?**
- [x] `git push origin v1.0.0`
- [ ] `git push` (pushes all tags automatically)
- [ ] `git tag push v1.0.0`

> Explanation: Tags are pushed separately; `git push --tags` pushes all tags.

**3. A version goes from 1.2.3 to 2.0.0. What happened?**
- [x] There was a major, backward-incompatible change
- [ ] Only a typo was fixed
- [ ] A small feature was added

> Explanation: A MAJOR bump signals an incompatible change; a small feature is MINOR and a bug fix is PATCH.

**4. What does `git log --author="Alan"` do?**
- [x] Shows only commits whose author is Alan
- [ ] Changes the commit author to Alan
- [ ] Searches files for the string Alan

> Explanation: `--author` filters the commit log by author name.

**5. Which is the most direct tool to find the commit that deleted a piece of text?**
- [x] `git log -S "that text" --oneline`
- [ ] `git status`
- [ ] `git branch -d`

> Explanation: `-S` (pickaxe) lists commits where the number of occurrences of the string changed, great for tracking additions and deletions.

**6. What information does each line of `git blame` output contain?**
- [x] Commit hash, author, date, line number and content
- [ ] Only the content
- [ ] Only the file name

> Explanation: blame prefixes each line with the commit, author and time of its last change.

**7. Why is `git blame -w` useful?**
- [x] It ignores whitespace changes so formatting edits don't hide the real work
- [ ] It converts the file to Word format
- [ ] It only shows warning messages

> Explanation: Whitespace tweaks often produce "changes" that are not real; `-w` ignores them.

**8. What is the efficiency advantage of `git bisect`?**
- [x] It halves the candidate range each time
- [ ] It lists all commit contents at once
- [ ] It compresses the repository to half its size

> Explanation: bisect is binary search: 100 commits need only about 7 checks.

**9. When starting bisect, which command marks a "good" version?**
- [x] `git bisect good <hash or tag>`
- [ ] `git bisect bad`
- [ ] `git bisect reset`

> Explanation: `git bisect good` marks a commit known to work; `bad` marks the current broken commit.

**10. Which command is normally used to automate bisect?**
- [x] `git bisect run <command>`
- [ ] `git bisect start --auto`
- [ ] `git bisect reset --all`

> Explanation: `git bisect run` automatically runs the test command and decides good or bad from its exit code.

**11. Why is it recommended to stash your changes before running bisect?**
- [x] bisect checks out other commits, which can affect uncommitted changes
- [ ] bisect deletes uncommitted files
- [ ] stash makes the binary search faster

> Explanation: bisect switches between different commits, so stash protects your unfinished work.
:::
