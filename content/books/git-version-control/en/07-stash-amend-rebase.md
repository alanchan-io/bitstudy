---
title: 'Tidying Up and Rescuing History: stash, amend, rebase and reflog'
order: 7
level: 3
minutes: 26
summary: 'Learn to park work in progress with stash, fix your most recent commit with amend, tidy history into a straight line with rebase, and recover commits you thought were gone with reflog.'
---

:::note[📌 Chapter overview]
By now you can handle day-to-day work. This chapter moves on to more advanced but very practical techniques: **stash** solves the problem of switching branches halfway through a task; **amend** lets you fix a small slip in the commit you just made; **rebase** turns history into a single straight line; and **reflog** is Git’s black box — it can rescue commits that seemed to vanish after a reset.
:::

## 7-1 Shelving work in progress: git stash

The situation: you are halfway through changes on the `feature/login` branch when a colleague says there is an urgent bug on `main` that needs you right now. You do not want to commit the half-finished code (that would clutter history), and you do not want to throw it away with `git restore` — that is exactly when `git stash` comes in.

**stash** means “put the current changes in the working directory and staging area away for now, so the working directory is clean again.” Think of it as putting the papers on your desk into a drawer and taking them out again when you come back.

```bash
git stash
```

The basic commands:

| Command | What it does |
| --- | --- |
| `git stash` | Puts the changes away (same as `git stash push`) |
| `git stash push -m "message"` | Puts them away with a note, easier to recognise later |
| `git stash push -u` | Also stashes new **untracked** files |
| `git stash list` | Lists all stash entries |
| `git stash show -p` | Shows the contents of the most recent stash |
| `git stash pop` | Restores the most recent stash and removes it from the list (default) |
| `git stash apply` | Restores it but keeps it, so it can be applied to several branches |
| `git stash drop stash@{0}` | Deletes the given stash entry |

The output of `git stash list` looks like this:

```text
stash@{0}: WIP on feature/login: 8f3c2a1 Add login form
stash@{1}: On feature/login: 修正按鈕樣式
```

`stash@{0}` is the newest entry; the larger the number, the older it is.

Here is the complete emergency procedure:

```bash
git stash push -m "login form in progress"
git switch main
git pull
# 修正緊急錯誤、commit、push
git switch feature/login
git stash pop
```

:::tip[💡 Tip]
By default `git stash` does **not** include untracked new files. If you have created several files that you have not `git add`-ed yet, use `git stash push -u` (`-u` stands for untracked); otherwise they will stay in the working directory and follow you when you switch branches.
:::

:::warning[⚠️ Common mistake]
`stash` is not permanent storage. `git stash pop` removes the entry from the list; if you later run `git reset --hard`, the contents may be gone for good. Commit important work early — stash is only a temporary drawer.
:::

:::example[📝 Example 1: Should you use stash here?]
**Question**: Xiaohua is halfway through changes on the `feature/a` branch but needs to switch to `main` immediately for an urgent issue. He has two options: commit “work in progress”, or stash first. Which is more suitable, and why?

**Steps**:

1. The work is not finished; committing would add a meaningless commit to history.
2. Switching branches directly may be blocked by Git (uncommitted changes would be overwritten).
3. `git stash push -m "..."` puts the changes away, he switches to main, handles the issue, then switches back to the feature branch and runs pop.

**Answer**: Using stash is more suitable; he can pick up the work again once the urgent issue is done.
:::

:::example[📝 Example 2: Reading stash list]
**Question**: `git stash list` shows:

```text
stash@{0}: On main: 修正說明文字
stash@{1}: WIP on feature/login: Add login form
```

Which command retrieves the “Add login form” entry? After retrieving it, is it still in the list?

**Steps**:

1. `stash@{1}` is the older entry, and its message contains Add login form.
2. To restore it, use `git stash pop stash@{1}` or `git stash apply stash@{1}`.
3. `pop` also removes it from the list, while `apply` keeps it.

**Answer**: Run `git stash pop stash@{1}` (or `git stash apply stash@{1}`); with `pop` it disappears from the list once restored.
:::

:::quiz[🧠 Quiz 7-1]
**1. What does `git stash` do?**
- [x] Temporarily shelves uncommitted changes in the working directory, leaving it clean
- [ ] Uploads the commits to GitHub
- [ ] Permanently deletes a branch

> Explanation: stash puts uncommitted changes into a temporary list, which is handy when you need to switch branches in a hurry.

**2. Which option also stashes newly created, untracked files?**
- [x] `-u`
- [ ] `-m`
- [ ] `--oneline`

> Explanation: `-u` (untracked) includes new untracked files; `-m` adds a description message.

**3. What is the difference between `git stash pop` and `git stash apply`?**
- [x] `pop` removes the entry from the list after restoring; `apply` does not
- [ ] `pop` deletes the whole project
- [ ] They are exactly the same

> Explanation: `apply` restores the changes but keeps the stash entry; `pop` restores them and removes the entry.

**4. What does `stash@{0}` mean?**
- [x] The newest stash entry
- [ ] The oldest stash entry
- [ ] The first branch

> Explanation: Number 0 is the most recent; larger numbers are older.

:::

## 7-2 Editing the last commit: git commit --amend

The situation: you have just committed and notice straight away that the commit message has a typo, or that you forgot to include a file. You do not need to add another “fix the previous commit” commit — `git commit --amend` lets you **rewrite the most recent commit** directly.

**Changing only the message:**

```bash
git commit --amend -m "Fix typo in chapter 1 title"
```

**Adding the file you forgot:**

```bash
git add forgotten.txt
git commit --amend --no-edit
```

`--no-edit` means “keep the existing message; do not open the editor.”

**How it works**: amend does not really “edit” the old commit; it **creates a brand-new commit** (with a new hash) to replace the last one. The old commit stays in the reflog (section 7-4 covers this), but it has been removed from the current branch.

**Important limitation**: because it rewrites history,

- **Commits that have not been pushed yet**: go ahead and amend.
- **Commits already pushed that others may have pulled**: do not amend, unless you are sure only you use this branch. If you really must update the remote, the only option is `git push --force-with-lease` (a safer kind of force push), and on a shared main branch this is almost always forbidden.

If the last commit has already been pushed, the safer route is to `git revert` it, or to add another corrective commit.

:::tip[💡 Tip]
`git commit --amend` can also change the commit author information, though usually you will not need to. Also, run `git show` before `--amend` to check what you are about to change so you do not fix the wrong thing.
:::

:::warning[⚠️ Common mistake]
Amending on a shared branch that has already been pushed makes the remote and local history differ, and other people get puzzling conflicts when they pull. The rule is simple: **use amend only on commits that have not been pushed yet**.
:::

:::example[📝 Example 1: A forgotten file]
**Question**: Xiaomei commits and then realises she forgot to include `style.css`; she has not pushed yet. What should she do?

**Steps**:

1. Run `git add style.css` to put the file in the staging area.
2. Run `git commit --amend --no-edit` to fold the file into the previous commit while keeping its message.
3. That saves a redundant “add the missing file” commit.

**Answer**: `git add style.css`, then `git commit --amend --no-edit`.
:::

:::example[📝 Example 2: Is it OK to amend here?]
**Question**: Xiaohua pushed a commit to the shared main branch yesterday. Today he wants to amend its message. What problem would that cause?

**Steps**:

1. main is a shared branch, and others may already have pulled the version containing that commit.
2. Amending creates a new commit and rewrites history, so the local and remote main will diverge.
3. He would have to force push to get it up, which disrupts everyone else.

**Answer**: Not recommended. Never amend shared commits that have been pushed; if a fix is needed, make another commit or use revert.
:::

:::quiz[🧠 Quiz 7-2]
**1. Which command changes the message of the most recent commit?**
- [x] `git commit --amend -m "new message"`
- [ ] `git commit --help`
- [ ] `git log -m`

> Explanation: `--amend` redoes the last commit; adding `-m` supplies a new message directly.

**2. You forgot to include a file in the last commit (not pushed yet). What is the right approach?**
- [x] `git add <file>` then `git commit --amend --no-edit`
- [ ] Run `git init` again
- [ ] Delete the whole repository

> Explanation: `--amend` adds whatever is currently in the staging area to the previous commit.

**3. What is `git commit --amend` really doing?**
- [x] Creating a new commit that replaces the last one (the hash changes)
- [ ] Editing the old commit in place without changing its hash
- [ ] Deleting all earlier commits at once

> Explanation: amend actually swaps in a new commit, so its hash differs and history has been rewritten.

**4. Which situation is least suitable for amend?**
- [x] The commit has been pushed and other members have already pulled it
- [ ] The commit is still local and has not been pushed
- [ ] You only want to change the commit message and have not pushed yet

> Explanation: Amending a pushed, shared commit makes the team’s history diverge and requires a force push.
:::

## 7-3 Rebase: turning history into a straight line

`git merge` keeps the history of a branch splitting off and joining back; `git rebase` (re-basing) instead **replays your commits one by one on top of the latest position of the target branch**, so history becomes a single straight line.

```text
合併前：

  main:    A ── B ── C
                  └── D ── E (feature)

執行 rebase 後：

  main:    A ── B ── C
                    └── D' ── E' (feature)
```

Note that `D'` and `E'` are new commits (same content, different hash), so rebase also rewrites history.

**Basic usage**: on the branch you want to update, put it on top of the latest main:

```bash
git switch feature/x
git fetch origin
git rebase origin/main
```

If there is a conflict: open the file and resolve it → `git add <file>` → `git rebase --continue`. To give up: `git rebase --abort`. To skip the current commit: `git rebase --skip`.

**Interactive rebase: tidying up commits** (the most used trick)

```bash
git rebase -i HEAD~3
```

This opens the editor (vim by default, or whatever core.editor you set) and lists the last three commits, each preceded by an action:

```text
pick 8f3c2a1 Add login form
pick 1a2b3c4 fix form
pick 9d8e7f6 update form again

# 指令：
# pick   保留這個提交
# reword 保留但修改訊息
# edit   暫停下來修改提交內容
# squash 併入上一個提交並合併訊息
# fixup  併入上一個提交，但不保留訊息
# drop   刪除這個提交
```

To merge them into one commit, change the later `pick` lines to `squash` or `fixup`:

```text
pick 8f3c2a1 Add login form
squash 1a2b3c4 fix form
fixup 9d8e7f6 update form again
```

After you save and close the editor, Git replays the commits in order and asks you to confirm the merged message. That is how a string of small commits becomes one clean commit.

**The golden rule**: **only rebase your own commits that nobody else is using yet (not pushed).** If you rebase a shared branch, other people’s history no longer matches yours. If a pushed branch really has to be rebased, it requires `git push --force-with-lease` (which rewrites the remote history), and you should do that only on your own branch when you are sure nobody else is using it.

When should you use merge, and when rebase?

| Situation | Recommendation |
| --- | --- |
| Merging a feature branch back into main (via a PR) | merge or squash |
| Bringing the latest main changes into your feature branch | either rebase or merge |
| Tidying your own unpushed commits | interactive rebase |
| A shared branch that has already been pushed | do not rebase |

:::tip[💡 Tip]
`git config --global pull.rebase true` makes `git pull` update your branch by rebasing by default, which gives a straight history. Many teams prefer this setting; some prefer merge. Go with your team’s habit.
:::

:::warning[⚠️ Common mistake]
When a conflict comes up in the middle of a rebase, do not just run `git push` and do not create a new branch. Follow the instructions: resolve the conflict → `git add` → `git rebase --continue`. If you do not want to continue at all, `git rebase --abort` takes you back to the state before the rebase.
:::

:::example[📝 Example 1: Why did the hash change after rebase?]
**Question**: After running `git rebase origin/main` on his branch, Xiaohua finds that his original commit `D` now has a new hash `D'`. Why?

**Steps**:

1. Rebase “re-applies” the commits on a new base.
2. Each new commit has the same content but a different parent (it now follows the latest commit on origin/main).
3. A commit’s hash is computed from its content, its parent and similar information, so the hash must change.

**Answer**: Because the commit was re-applied on a new base, its parent changed, so the hash changed too.
:::

:::example[📝 Example 2: Merge three commits into one]
**Question**: Xiaomei has three commits: `Add form`, `fix`, and `再修改`, and wants them to become a single commit. After running `git rebase -i HEAD~3`, how should she edit the file?

**Steps**:

1. All three lines in the editor start as `pick`.
2. Change `pick` on the second and third lines to `squash` (keep the messages) or `fixup` (discard the messages).
3. Save and close; Git asks her to confirm the merged message.

**Answer**:

```text
pick 8f3c2a1 Add form
squash 1a2b3c4 fix
squash 9d8e7f6 再修改
```

Then save and follow the prompts to write the final message.
:::

:::quiz[🧠 Quiz 7-3]
**1. What does `git rebase origin/main` do?**
- [x] Re-applies your branch’s commits on top of the latest position of origin/main
- [ ] Deletes origin/main
- [ ] Uploads the whole project

> Explanation: Rebase means “re-base”: it makes your branch look as though it started from the latest main.

**2. When a conflict happens during a rebase, what do you run after resolving it?**
- [x] `git rebase --continue`
- [ ] `git init`
- [ ] `git push --force`

> Explanation: After resolving the conflict and running `git add`, `git rebase --continue` carries on; `--abort` gives up.

**3. What is `git rebase -i HEAD~3` for?**
- [x] Interactively tidying the last three commits (merging, changing messages, dropping, and so on)
- [ ] Creating three new branches
- [ ] Deleting the last three commits

> Explanation: `-i` is interactive mode, where you choose actions such as pick, squash and reword in the editor.

**4. In which situation should you **not** use rebase?**
- [x] The branch has already been pushed and other team members are using it
- [ ] Tidying your own commits that have not been pushed
- [ ] Bringing the latest main changes into your feature branch

> Explanation: Rebase rewrites history; once a shared branch is rebased, everyone else’s history no longer matches yours.
:::

## 7-4 Rescuing missing commits: git reflog

**reflog (reference log)** is Git’s black box: it records every move of HEAD and the branch pointers. Even if you `git reset --hard` a commit away, the commit itself usually still sits in Git’s database — reflog helps you find it.

```bash
git reflog
```

```text
8f3c2a1 (HEAD -> main) HEAD@{0}: commit: Add chapter notes
b2c3d4e HEAD@{1}: reset: moving to HEAD~1
7a8b9c0 HEAD@{2}: commit: Add chapter draft
```

Each line is one operation; `HEAD@{0}` is the most recent, and larger numbers are earlier. Suppose you accidentally ran `git reset --hard HEAD~1` and lost a commit — you can recover it like this:

```bash
git reflog
git switch -c rescue b2c3d4e   # 用 reflog 看到的 hash 開一條新分支
```

Or directly:

```bash
git reset --hard b2c3d4e       # 把目前分支拉回那個提交
```

While we are here, a quick recap of **the three git reset modes** (all move the branch pointer, but they affect different areas):

| Mode | Branch pointer | Staging area | Working directory | Use |
| --- | --- | --- | --- | --- |
| `--soft` | Moves back | Kept | Kept | Undo a commit but keep the content, ready to commit again |
| `--mixed` (default) | Moves back | Cleared | Kept | Undo the commit and the staging, content stays in the working directory |
| `--hard` | Moves back | Cleared | Cleared | Return completely to that commit’s state (the most dangerous) |

For example, to undo the last commit but keep the changes for a new commit:

```bash
git reset --soft HEAD~1
```

To get back to the state before some `reset --hard`, use reflog to find that hash and reset back to it. For this to work, the commit must still be within reflog’s retention window (90 days by default, and not cleaned up by `git gc`).

:::tip[💡 Tip]
When you have made a mess, **do not panic and do not type more random commands**. The first step is always `git reflog`: it tells you what just happened and where you can go back to.
:::

:::warning[⚠️ Common mistake]
reflog records only “moves of HEAD and branch pointers”. It cannot bring back file contents you never committed or stashed (or changes an editor overwrote). Also, after you push to a remote, remember that the records after the push exist only on your machine — reflog is local too.
:::

:::example[📝 Example 1: Finding a reset-away commit]
**Question**: Xiaomei accidentally types `git reset --hard HEAD~1` and loses a rather good commit. `git reflog` shows:

```text
a1a1a1a (HEAD -> main) HEAD@{0}: reset: moving to HEAD~1
b2b2b2b HEAD@{1}: commit: Add helpful notes
```

What should she do next?

**Steps**:

1. The commit `b2b2b2b` at `HEAD@{1}` is the one that the reset removed.
2. To pull main back to it: `git reset --hard b2b2b2b`.
3. Or keep it on a new branch: `git switch -c recover b2b2b2b`.

**Answer**: Run `git reset --hard b2b2b2b` (or `git switch -c recover b2b2b2b`) to recover that commit.
:::

:::example[📝 Example 2: soft or hard?]
**Question**: Xiaohua accidentally committed two extra files, but wants to keep those changes and simply reorganise them before committing again. Should he use `git reset --soft HEAD~1`, `--mixed`, or `--hard`?

**Steps**:

1. He does not want to lose any changes → `--hard` is out.
2. He wants the content back in the staging area (or working directory) so he can commit again.
3. `--soft` undoes the commit while leaving the content in the staging area, so it fits best.

**Answer**: `git reset --soft HEAD~1`, then reorganise the staging area and commit again.
:::

:::quiz[🧠 Quiz 7-4]
**1. What does `git reflog` record?**
- [x] The history of moves of HEAD and branch pointers
- [ ] All contents of every file
- [ ] The remote server’s password

> Explanation: reflog records every move of HEAD, including commits, resets and checkouts.

**2. You accidentally ran `git reset --hard HEAD~1`. What is the first step to recover the removed commit?**
- [x] Run `git reflog` to find the hash of the commit from before the reset
- [ ] Reboot the computer
- [ ] Run `git init` again

> Explanation: reflog shows the position before the reset (for example `HEAD@{1}`); reset back to that hash.

**3. What does `git reset --soft HEAD~1` do?**
- [x] Undoes the last commit and leaves the content in the staging area
- [ ] Also deletes changes in the working directory
- [ ] Rewrites the history of every branch

> Explanation: `--soft` moves only the branch pointer; the staging area and working directory are kept, which suits re-committing.

**4. Which kind of file can reflog **not** rescue?**
- [x] File contents you changed but never committed or stashed
- [ ] Committed content you removed with `git reset --hard`
- [ ] A commit from before you rebased

> Explanation: reflog can only recover commits that once existed in Git’s history; uncommitted content was never recorded in Git.
:::

:::try[🧪 Try it]
Practise in the `git-practice` folder:

1. Edit `hello.txt` (do not commit yet), run `git stash -m "experiment"`, and check that `git status` is clean.
2. Run `git stash list`, then `git stash pop` to get the changes back.
3. Make a small commit, then run `git commit --amend -m "修正後的訊息"` and check with `git log --oneline` that the message changed.
4. Make three small commits, run `git rebase -i HEAD~3`, and change the last two to `squash` so they become one.
5. Note the current hash, deliberately run `git reset --hard HEAD~1`, then use `git reflog` to find it again and `git reset --hard <hash>`.
:::

:::challenge[🔥 Challenge]
1. Make three commits on a branch, then use `git rebase -i HEAD~3` to practise `reword` (change a message), `squash` (merge) and `drop` (delete).
2. Deliberately cause a rebase conflict (both branches change the same line) and see the difference between `git rebase --continue` and `git rebase --abort`.
3. Compare the output of `git reflog` and `git log -g`, and explain what the number in `HEAD@{}` means.
:::

:::key[🔑 Key terms]
**stash**: Shelves uncommitted changes temporarily. **`git stash push -m`**: Shelves them with a note. **`git stash pop` / `apply`**: Restores the changes (pop removes the entry, apply keeps it). **`git commit --amend`**: Rewrites the most recent commit. **`--no-edit`**: Keep the existing message when amending. **rebase**: Re-applies commits on a new base. **`git rebase -i`**: Interactively tidy commits (pick / reword / squash / fixup / drop). **`git rebase --continue` / `--abort`**: Continue or abandon a rebase after a conflict. **`--force-with-lease`**: A safer forced push. **reflog**: The record of HEAD moves, used to rescue commits. **`git reset --soft` / `--mixed` / `--hard`**: The three reset modes. **`HEAD@{n}`**: The nth entry in reflog.
:::

:::exam[🏆 Chapter 7 test]
**1. To temporarily put aside uncommitted changes so you can switch branches, which command do you use?**
- [x] `git stash`
- [ ] `git commit --amend`
- [ ] `git rebase -i`

> Explanation: `git stash` shelves the changes in the working directory and staging area, leaving the working directory clean.

**2. What is the difference between `git stash push -u` and `git stash`?**
- [x] `-u` also stashes new untracked files
- [ ] `-u` uploads the stash to GitHub
- [ ] There is no difference

> Explanation: By default stash only handles changes to tracked files; `-u` includes untracked files as well.

**3. Which command restores a stash and removes that entry?**
- [x] `git stash pop`
- [ ] `git stash apply`
- [ ] `git stash list`

> Explanation: `pop` restores and removes; `apply` restores but keeps the entry.

**4. To change the message of the last commit before it has been pushed, which command do you run?**
- [x] `git commit --amend -m "new message"`
- [ ] `git revert HEAD`
- [ ] `git stash pop`

> Explanation: `--amend` can rewrite the last commit’s message; it is safest before pushing.

**5. After an amend, what happens to that commit’s hash?**
- [x] It becomes a new hash
- [ ] It stays exactly the same
- [ ] It becomes 0

> Explanation: An amend creates a new commit to replace the old one, so the hash always changes.

**6. Which command puts a feature branch on top of the latest origin/main, giving a straight history?**
- [x] `git rebase origin/main`
- [ ] `git init`
- [ ] `git push --tags`

> Explanation: Rebase re-applies the branch’s commits on top of the latest position of origin/main.

**7. After resolving a rebase conflict, which command continues the rebase?**
- [x] `git rebase --continue`
- [ ] `git rebase --abort`
- [ ] `git merge --continue`

> Explanation: Resolve the conflict, run `git add`, then `git rebase --continue` carries on; `--abort` gives up.

**8. In the `git rebase -i HEAD~3` editor, which keyword merges a commit into the previous one while keeping all the messages?**
- [x] `squash`
- [ ] `pick`
- [ ] `drop`

> Explanation: `squash` folds a commit into the previous one and combines the messages; `fixup` discards the message.

**9. On a branch that has been pushed and is used by several people, which of these should you never do?**
- [x] Rebase or amend shared commits
- [ ] Create a new branch for your work
- [ ] Pull first, then create a branch

> Explanation: Rewriting shared history makes everyone else’s history diverge — a big no-no in team collaboration.

**10. What is `git reflog` best used for?**
- [x] Viewing the record of HEAD moves and recovering commits removed by a reset
- [ ] Deleting a remote branch
- [ ] Compressing images

> Explanation: reflog records every move of HEAD and is an important tool for rescuing accidental operations.

**11. After `git reset --soft HEAD~1`, where are the changes from the original commit?**
- [x] They stay in the staging area (ready to be committed again)
- [ ] They disappear completely
- [ ] They are pushed to GitHub automatically

> Explanation: `--soft` moves only the branch pointer back; the changes remain in the staging area.
:::
