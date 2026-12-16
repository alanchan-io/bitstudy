---
title: 'Seeing Differences, Undoing Changes and Ignoring Files: diff, restore and .gitignore'
order: 3
level: 2
minutes: 24
summary: 'Learn to compare changes with git diff, undo changes and unstage files with git restore, keep untracked junk out of Git with .gitignore, and go back to an older version or revert a commit.'
---

:::note[📌 Chapter overview]
This chapter practises three skills you will use every day: **seeing differences** (what exactly changed?), **undoing changes** (what if I break something?) and **ignoring files** (what should never go into a repository?). You will also learn to go back to an older version and revert a commit. These skills are what let you experiment boldly in Git, because you can always come back.
:::

## 3-1 Comparing changes: git diff and git diff --staged

You last week and you today may not think alike — that is why Git compares versions for you. Continue with the `git-practice` folder from chapter 2 (which contains `hello.txt`) and change its contents to these three lines:

```text
Hello, Git!
This is my second change.
Line three.
```

Save the file, then run:

```bash
git diff
```

You will see something like:

```diff
diff --git a/hello.txt b/hello.txt
index e69de29..2b1f5c7 100644
--- a/hello.txt
+++ b/hello.txt
@@ -1 +1,3 @@
 Hello, Git!
+This is my second change.
+Line three.
```

How to read this diff:

| Symbol | Meaning |
| --- | --- |
| `--- a/hello.txt` | The version before the change |
| `+++ b/hello.txt` | The version after the change |
| `@@ -1 +1,3 @@` | Starting at line 1 (1 line) before; starting at line 1 (3 lines) after |
| Leading space | Content that is the same on both sides (context) |
| Starts with `-` | A line that was removed |
| Starts with `+` | A line that was added |

**By default, `git diff` shows only changes that have not yet been staged.** If you first run `git add hello.txt` and then `git diff`, you will see nothing — the change has already gone into the staging area. In that case use:

```bash
git diff --staged
```

(You can also write `git diff --cached`; the two are the same.) It shows the difference between the staging area and the latest commit — that is, what your next commit will contain.

Three more handy forms:

- `git diff --stat`: lists only how many `+`／`-` lines changed in each file, without the content. Great for a quick overview.
- `git diff HEAD`: compares the working directory plus the staging area against the latest commit, showing every uncommitted change at once.
- `git diff <commit1> <commit2>`: compares two versions, for example `git diff HEAD~1 HEAD`.

:::tip[💡 Tip]
Before you commit, run `git diff --staged` once to check. It is a habit many experienced developers have: confirm the staging area holds nothing that should not be committed, then commit.
:::

:::warning[⚠️ Common mistake]
If `git diff` shows nothing, that does not mean there are no changes — you may have already run `git add`. Check with `git diff --staged`. Only when both are empty is there truly nothing uncommitted.
:::

:::example[📝 Example 1: Reading a diff]
**Problem**: `git diff` shows:

```diff
-price: 100
+price: 120
+note: on sale
```

Which line did this change remove, and what was added?

**Steps**:

1. The line starting with `-`, `price: 100`, is a removed line.
2. The two lines starting with `+` are added lines.
3. Compare the two sides: the price went from 100 to 120, and a note was added.

**Answer**: It removed `price: 100` and added `price: 120` and `note: on sale`.
:::

:::example[📝 Example 2: Which command do I need?]
**Problem**: Mei edited `notes.txt` and has already run `git add notes.txt`. Now she wants to check what her next commit will include. What should she type?

**Steps**:

1. The change is already staged, and `git diff` only shows unstaged changes, so it would be empty.
2. To see the difference between the staging area and the latest commit, add `--staged`.
3. Type `git diff --staged`.

**Answer**: `git diff --staged` (or `git diff --cached`).
:::

:::quiz[🧠 Quiz 3-1]
**1. What does `git diff` show by default?**
- [x] Changes in the working directory that have not yet been staged
- [ ] The complete history of every branch
- [ ] The contents of the remote repository

> Explanation: By default, `git diff` compares the working directory with the staging area, showing only changes not yet added with `git add`.

**2. You want to see the changes that are already `git add`ed. Which command do you use?**
- [x] `git diff --staged`
- [ ] `git diff`
- [ ] `git show`

> Explanation: `git diff --staged` (equivalently `--cached`) shows the difference between the staging area and the latest commit.

**3. In a diff, what does a line beginning with `+` represent?**
- [x] An added line
- [ ] A removed line
- [ ] An unchanged context line

> Explanation: `+` means added, `-` means removed, and a leading space marks unchanged context.

**4. What does `git diff --stat` do?**
- [x] Lists only the number of lines added and removed per file, without the line-by-line content
- [ ] Automatically commits every change
- [ ] Makes files read-only

> Explanation: `--stat` gives a compact summary — handy for a quick check of which files changed before committing.

:::

## 3-2 Undoing changes: git restore and unstaging

What do you do when you have broken something? Git gives you `git restore`. It has two opposite uses, so let us separate them first:

**Use 1: discard changes in the working directory and return to the latest commit** (use with care — the changes will be gone)

```bash
git restore hello.txt
```

Suppose you just changed `hello.txt` into three lines but have not committed. After running this command the file goes back to the last commit's contents (just `Hello, Git!`). **This cannot be undone**, because you never stored those changes in the version history.

**Use 2: take a file out of the staging area but keep the changes**

```bash
git restore --staged hello.txt
```

| What you want to do | Command | Do the changes disappear? |
| --- | --- | --- |
| Throw away working directory changes | `git restore <file>` | Yes, they disappear |
| Unstage (keep the changes) | `git restore --staged <file>` | No — they stay in the working directory |
| Stop tracking a committed file | `git rm --cached <file>` | The file stays, but it is removed from Git |

`git rm --cached hello.txt` takes a tracked file out of Git's control (the file itself stays in the folder). This is often used when you accidentally committed a file that should not be committed.

The old command `git reset HEAD <file>` also means "unstage", but today `git restore --staged <file>` is recommended because its meaning is clearer.

:::tip[💡 Tip]
Before throwing away working directory changes, look at `git diff` first. If you are not sure whether to keep them, put them away with `git stash` (chapter 7) instead of running `git restore` right away.
:::

:::warning[⚠️ Common mistake]
`git reset --hard` is not the same as `git restore`: `git reset --hard` forces both the working directory and the staging area back to a given commit, and **changes that were never committed are gone for good**. Until you know it thoroughly, do not type this command from memory.
:::

:::example[📝 Example 1: Which restore should I use?]
**Problem**: Hua staged his changes with `git add report.md`, then decided he wants to keep editing. He does not want to lose the changes — he only wants the file out of the staging area. What should he type?

**Steps**:

1. He does not want to lose the changes → not `git restore report.md`.
2. The changes are already staged → he needs to "unstage".
3. The command is `git restore --staged report.md`.

**Answer**: `git restore --staged report.md`. After running it the changes stay in the working directory, just no longer in the staging area.
:::

:::example[📝 Example 2: Can I get it back after breaking it?]
**Problem**: Mei turned `hello.txt` into a long essay, decided it was a mess, and ran `git restore hello.txt`. Can she get the essay back?

**Steps**:

1. Her latest commit of `hello.txt` has only one line.
2. She never committed or stashed the essay.
3. `git restore` restores the file to the latest commit's content, overwriting the working directory.

**Answer**: No — unless the editor itself has an undo history (such as VS Code's "Local History"). This is exactly why "commit often in small steps" matters.
:::

:::quiz[🧠 Quiz 3-2]
**1. To discard your working-directory changes to `notes.txt` and go back to the latest commit's version, what do you type?**
- [x] `git restore notes.txt`
- [ ] `git restore --staged notes.txt`
- [ ] `git rm notes.txt`

> Explanation: `git restore <file>` restores the working file to the latest commit's version; `--staged` only unstages.

**2. What is the correct command to undo `git add` while keeping your changes?**
- [x] `git restore --staged <file>`
- [ ] `git restore <file>`
- [ ] `git commit <file>`

> Explanation: Adding `--staged` only moves the file out of the staging area; the changes in the working directory are kept.

**3. What does `git rm --cached secret.txt` do?**
- [x] Stops Git from tracking the file while the file stays in the folder
- [ ] Permanently deletes the file from the computer's hard drive
- [ ] Uploads the file to GitHub

> Explanation: `--cached` means "remove from version control only"; the file itself is not deleted.

**4. Which command WILL make uncommitted changes disappear?**
- [x] `git restore <file>`
- [ ] `git restore --staged <file>`
- [ ] `git status`

> Explanation: `git restore <file>` overwrites the working directory with the latest commit's content, so uncommitted changes are lost; `--staged` only unstages.

:::

## 3-3 Ignoring files: .gitignore

Some files should never go into version control. They usually fall into three groups:

| Type | Examples | Why |
| --- | --- | --- |
| Private data and keys | `.env`, `*.key`, `passwords.txt` | They become public the moment you push |
| Files made by the OS or editor | `.DS_Store`, `Thumbs.db`, `.vscode/` | They differ per computer and are not part of the project |
| Generated files | `dist/`, `build/`, `node_modules/`, `*.log` | They can be rebuilt at any time and do not belong in history |

The way to do it is to create a text file named `.gitignore` **at the top level of the project** (note the leading dot) and list the names you do not want tracked, one per line:

```gitignore
# Files generated by the operating system
.DS_Store
Thumbs.db

# Editor settings
.vscode/
.idea/

# Log files
*.log

# Generated folders
node_modules/
dist/

# Environment variables and keys (never commit these)
.env
*.key
```

A few common `.gitignore` rules:

- A line starting with `#` is a comment.
- `*.log` ignores every `.log` file anywhere in the project, whatever its name.
- A trailing slash, as in `folder-name/`, ignores the whole folder.
- A leading exclamation mark, as in `!important.log`, means "do not ignore" — it makes an exception to the rules above.
- A pattern with a slash, such as `doc/doc1.md`, means a relative path.

Two common traps to watch for:

1. **`.gitignore` only works on files that are not yet tracked.** If a file has already been committed, adding it to `.gitignore` later will not make Git stop tracking it. The fix is to run `git rm --cached <file>` to remove it from version control, then commit.
2. **`.gitignore` itself should be committed.** It is part of the project too, so that people who clone it get the same ignore rules.

You can use `git status --ignored` to see which files are being ignored, and `git check-ignore -v <file>` to find out which rule ignores a file. If you want certain files (such as `.DS_Store`) ignored in *every* project, set a global ignore file:

```bash
git config --global core.excludesfile ~/.gitignore_global
```

Then write `.DS_Store` into `~/.gitignore_global`.

:::tip[💡 Tip]
When creating a new repository on GitHub, you can tick the "Add a .gitignore" template (for example Node or Python). It prepares the usual ignore entries for that language, which you can adjust later.
:::

:::warning[⚠️ Common mistake]
**Never commit `.env`, key files or database passwords.** Once pushed to GitHub, they remain visible in the history even if you delete them later. The right response to a leaked key is to replace it immediately (chapter 9 explains this in detail).
:::

:::example[📝 Example 1: Which files will be ignored?]
**Problem**: A project's `.gitignore` contains:

```gitignore
*.log
temp/
!final.log
```

Which of these files will be ignored? `app.log`, `final.log`, `temp/data.txt`, `data.txt`

**Steps**:

1. `app.log` matches `*.log` and has no exception → ignored.
2. `final.log` matches `*.log`, but `!final.log` makes an exception → not ignored.
3. `temp/data.txt` is inside the `temp/` folder → ignored.
4. `data.txt` matches no rule → not ignored.

**Answer**: `app.log` and `temp/data.txt` are ignored; `final.log` and `data.txt` are not.
:::

:::example[📝 Example 2: Why is it still showing up?]
**Problem**: Mei committed `debug.log` last week. Today she added `*.log` to `.gitignore`, but `git status` still shows changes to `debug.log`. Why?

**Steps**:

1. `.gitignore` only hides files that are untracked.
2. `debug.log` is already tracked, so the rule does not apply.
3. Fix: run `git rm --cached debug.log` to stop tracking it, then `git commit`.

**Answer**: Because `debug.log` is already tracked. Run `git rm --cached debug.log` to remove it from version control; only then will `.gitignore` take effect.
:::

:::quiz[🧠 Quiz 3-3]
**1. Where should the `.gitignore` file be placed?**
- [x] In the top-level folder of the project
- [ ] Inside the `.git` folder
- [ ] On the desktop, unrelated to the project

> Explanation: `.gitignore` goes in the project root; its rules apply to the whole project, including subfolders.

**2. To ignore every `.log` file in the project, what do you write in `.gitignore`?**
- [x] `*.log`
- [ ] `log`
- [ ] `gitignore .log`

> Explanation: `*` is a wildcard, so `*.log` matches every file whose name ends in `.log`.

**3. Which of these files most deserves a place in `.gitignore`?**
- [x] `.env` (a file holding API keys)
- [ ] The project's `README.md`
- [ ] The main program's `.py` source code

> Explanation: `.env` often contains passwords and keys and should never be in version control; the README and source code are project content and should be tracked.

**4. Will a file that has already been committed still be tracked after you add it to `.gitignore`?**
- [x] Yes — you must first stop tracking it with `git rm --cached`
- [ ] No — `.gitignore` automatically erases its record
- [ ] It automatically becomes read-only

> Explanation: `.gitignore` only affects files that are not yet tracked; a tracked file must first be removed with `git rm --cached` and committed.

:::

## 3-4 Going back in time: viewing old versions and reverting commits

Git's history lets you "time travel". Here are three of the most common and safest operations.

**1. View the contents of a commit**

```bash
git log --oneline
git show 8f3c2a1
```

`git show` displays that commit's message, author, date and line-by-line diff. To see what a single file looked like back then:

```bash
git show 8f3c2a1:hello.txt
```

**2. Restore a file to an older version's content**

```bash
git restore --source=8f3c2a1 -- hello.txt
git status
git commit -m "Restore hello.txt to earlier version"
```

The value after `--source=` is the hash of the commit you want to take from; the file after `--` is the target. This changes only that file in the working directory and leaves the other files alone — and remember to commit again so the change is stored in history.

**3. Revert a commit: git revert**

```bash
git revert 8f3c2a1
```

`git revert` creates a **new commit** whose content is "the exact opposite of the specified commit's changes". For example, if you committed a wrong setting, after `git revert` there is an extra "undo that setting" commit. Git opens an editor for you to confirm the message; save and exit when you are happy (or add `--no-edit` to keep the default message).

Why not simply delete that commit? Because if it has already been pushed to GitHub and others have pulled it, rewriting history would scramble everyone's versions. The advantage of `git revert` is that it **does not rewrite history** — it just adds one more new change, which is very safe. If the commit has not been pushed and you are sure nobody else has it, you can use `git reset --soft HEAD~1` to put the last commit back into the staging area and do it again (chapter 7 covers this in more detail).

:::tip[💡 Tip]
Read `HEAD~1` carefully: `HEAD` is where you are now, and `~1` means "one commit back". So `HEAD~2` is two commits back. Anywhere you see `<hash>`, you can substitute `HEAD` or `HEAD~1` — no need to memorise long hashes.
:::

:::warning[⚠️ Common mistake]
`git revert` is a "reverse commit", not deleting a file. And it reverts one specific commit's changes at a time. If what you want is "what a certain file looked like long ago", use `git restore --source=<hash> -- <file>` rather than revert.
:::

:::example[📝 Example 1: Viewing an old version]
**Problem**: Hua wants to see what `hello.txt` said two days ago. He knows the hash of that commit was `a1b2c3d`. What command should he type?

**Steps**:

1. Can he just run `git show a1b2c3d:hello.txt`? Yes — it prints the file as it was then.
2. He only wants to look, not change the file → `git show a1b2c3d:hello.txt`.
3. Only if he really wants to bring the old version back does he use `git restore --source=a1b2c3d -- hello.txt`.

**Answer**: `git show a1b2c3d:hello.txt`.
:::

:::example[📝 Example 2: Reverting a commit]
**Problem**: Mei has already pushed a commit called "add debug print" to GitHub, and now wants to remove that debug output. Should she use `git reset` or `git revert`?

**Steps**:

1. The commit is already on the remote; others may have pulled it.
2. `git reset` rewrites history and would confuse the other collaborators.
3. `git revert` creates a new commit that cancels the change without rewriting history.

**Answer**: Use `git revert <that commit's hash>`.
:::

:::quiz[🧠 Quiz 3-4]
**1. To see what `hello.txt` contained at commit `a1b2c3d`, which command is correct?**
- [x] `git show a1b2c3d:hello.txt`
- [ ] `git diff hello.txt`
- [ ] `git log hello.txt`

> Explanation: `git show <hash>:<file>` prints how the file looked at that commit.

**2. What does `git revert` actually do?**
- [x] Creates a new commit that reverses the specified commit's changes
- [ ] Deletes all later commits
- [ ] Deletes the file from the computer

> Explanation: Revert means "commit the opposite direction again"; it does not rewrite history that already exists.

**3. What does `HEAD~1` mean?**
- [x] One commit before the current position
- [ ] The next branch
- [ ] The remote repository

> Explanation: `HEAD` is where you are; `~1` means one commit back (the parent commit).

**4. To restore `hello.txt` to its content two commits ago, which command is correct?**
- [x] `git restore --source=HEAD~2 -- hello.txt`
- [ ] `git revert hello.txt`
- [ ] `git commit --source=HEAD~2`

> Explanation: `git restore --source=<commit> -- <file>` takes the file's content from the given commit; you still need to commit for it to enter history.

:::

:::try[🧪 Try it yourself]
Practise in the `git-practice` folder:

1. Edit `hello.txt` and save it, then run `git diff` and look at the difference.
2. Run `git add hello.txt`, then `git diff` again (it will be empty), then `git diff --staged` to see the difference.
3. Run `git restore --staged hello.txt` to unstage, then `git status` to confirm.
4. Create `.gitignore` containing `*.log` and create `debug.log`; check with `git status` that `debug.log` does not appear.
5. Run `git log --oneline`, pick an older commit, and use `git show <hash>:hello.txt` to see what it contained then.
:::

:::challenge[🔥 Challenge]
1. In `git-practice`, deliberately change `hello.txt` to `Hello, Mars!`, commit once, then undo it with `git revert`; finally run `git log --oneline` and count how many commits there are now.
2. Create a `notes/` folder containing `a.txt` and make `.gitignore` ignore `notes/`. Confirm with `git status`, then use `git status --ignored` to see where it is listed.
3. Think: if your `.gitignore` contains `*.log` but you want to track a file named `keep.log`, which line should you add? (Hint: an exclamation mark.)
:::

:::key[🔑 Key terms]
**`git diff`**: shows the difference between the working directory and the staging area. **`git diff --staged`**: shows the difference between the staging area and the latest commit. **`git diff --stat`**: shows only the line-change statistics per file. **`git restore`**: restores a working file to the latest commit's content. **`git restore --staged`**: unstages (keeps the changes). **`git rm --cached`**: stops tracking a file (the file stays in the working directory). **`.gitignore`**: a list of filename patterns Git should not track. **`git status --ignored`**: shows ignored files. **`git check-ignore -v`**: tells you which rule ignores a file. **`git show <hash>`**: shows the contents of a commit. **`git revert`**: creates a new commit that reverses a specific commit's changes. **`HEAD~1`**: the commit one step before the current position.
:::

:::exam[🏆 Chapter 3 exam]
**1. You changed a file but have not `git add`ed it yet. To see what changed, you type:**
- [x] `git diff`
- [ ] `git log`
- [ ] `git init`

> Explanation: `git diff` shows changes in the working directory that have not been staged.

**2. After you run `git add`, why might `git diff` be empty?**
- [x] Because `git diff` by default shows only unstaged changes
- [ ] Because the changes were permanently deleted
- [ ] Because the computer is broken

> Explanation: The changes are now staged; use `git diff --staged` to see them.

**3. To "discard" your working-directory changes to `a.txt`, you use:**
- [x] `git restore a.txt`
- [ ] `git restore --staged a.txt`
- [ ] `git status a.txt`

> Explanation: `git restore` without `--staged` overwrites the working file with the latest commit's content.

**4. What is the correct way to take `a.txt` out of the staging area while keeping the changes?**
- [x] `git restore --staged a.txt`
- [ ] `git restore a.txt`
- [ ] `git rm a.txt`

> Explanation: `--staged` only unstages, so the changes return to the working directory; `git rm a.txt` deletes the file and stages that deletion.

**5. Which of the following belongs in `.gitignore`?**
- [x] `*.log` and `.env`
- [ ] `README.md`
- [ ] The project's source code

> Explanation: Log files can be regenerated and `.env` holds secrets, so neither should be committed; the README and source code are part of the project.

**6. What does `!important.log` in `.gitignore` mean?**
- [x] Do not ignore `important.log`
- [ ] Ignore only `important.log`
- [ ] Delete `important.log`

> Explanation: The exclamation mark is an exception rule that excludes a file from earlier ignore patterns.

**7. A file has already been committed. What must you do first for `.gitignore` to take effect?**
- [x] `git rm --cached <file>` to stop tracking it
- [ ] Restart the computer
- [ ] Make the file read-only

> Explanation: `.gitignore` only handles untracked files, so first use `git rm --cached` to make it untracked again.

**8. What is the correct command to see a file's content at a particular commit?**
- [x] `git show <hash>:<file>`
- [ ] `git log <file>`
- [ ] `git status <file>`

> Explanation: `git show <hash>:<file>` prints that file's content in that version.

**9. What is the safest way to undo a commit that has already been pushed to the remote?**
- [x] `git revert <hash>`
- [ ] Delete the `.git` folder
- [ ] Force-push an empty commit

> Explanation: `git revert` cancels the old change with a new commit without rewriting published history, which suits commits already pushed.

**10. What is the biggest risk of `git reset --hard`?**
- [x] Uncommitted changes are forcibly discarded and cannot be recovered from history
- [ ] It uploads the project to the internet
- [ ] It installs Git automatically

> Explanation: `--hard` resets both the staging area and the working directory at once, so changes without a commit are lost.

**11. How do you compare the difference between two commits?**
- [x] `git diff <first hash> <second hash>`
- [ ] `git diff --staged`
- [ ] `git show --stat`

> Explanation: `git diff A B` lists the differences between version A and version B.
:::
