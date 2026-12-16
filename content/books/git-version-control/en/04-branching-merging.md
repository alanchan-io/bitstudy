---
title: 'Branches and Merging: Parallel Work and Resolving Conflicts'
order: 4
level: 2
minutes: 25
summary: 'Meet branches and HEAD, learn to create, switch and delete branches with git switch, understand fast-forward and three-way merges, and resolve a merge conflict step by step.'
---

:::note[📌 Chapter focus]
Branches are one of Git's most powerful features: you can open a new line of work to try an idea, merge it back into the main line when it works out, or throw it away when it does not — without ever breaking the code that already works. This chapter starts from “a branch is really just a pointer”, then shows you how to create branches, merge them, and resolve a conflict one step at a time.
:::

## 4-1 What a branch is: HEAD and pointers

Here is an analogy: **a branch is like a bookmark in a book**. It is just a slip of paper that remembers the position of a commit. When you commit on a branch, the bookmark moves forward one place. That is why creating a branch is fast and cheap — it does not copy all the files in the project.

```text
提交歷史（每個圈圈是一個 commit）：

    A ─── B ─── C ─── D
                  ▲
                  │
              main 的分支指標

HEAD ──▶ main
```

- **Branch**: a “movable pointer” to a commit. The default branch is called `main`.
- **HEAD**: the pointer to “the branch you are currently on”. When HEAD points to `main`, you are committing on the main branch.
- Every time you commit, the pointer of the current branch moves forward to the new commit, while HEAD keeps pointing at that branch.

When you switch branches, Git swaps the files in your working directory for the contents of that branch's latest commit, so your files feel like “a different notebook”. This is also why you should make sure your working directory is clean (no uncommitted changes) before you switch — otherwise Git will warn you.

Useful commands for inspecting branches:

```bash
git branch
git branch -v
git log --oneline --graph --decorate --all
```

`git branch` lists your local branches, and the `*` marks the one you are on (the branch HEAD points to). `git log --graph --oneline --decorate --all` draws a branch graph in text. It is a very handy command; if you cannot remember it, write it down in your notes.

:::tip[💡 Practice tip]
Before you commit, run `git status` first. Its first line says `On branch main` (or your branch name), which is the quickest way to confirm “which branch am I on?”.
:::

:::warning[⚠️ Common mistake]
A branch is not a “copy of the folder”. When you switch branches, **the file contents change along with you**, because Git puts that branch's version into the working directory. When you are just starting out, it is easy to think your files have disappeared after a switch; check with `git status` and `git branch`, then switch back to your original branch and they will be there again.
:::

:::example[📝 Example 1: Reading a branch diagram]
**Problem**: Look at the diagram below:

```text
A ─── B ─── C
            ▲
            │
           main
```

HEAD currently points to `main`. If you make one more commit called D, what will the diagram look like?

**Steps**:

1. HEAD points to main, so the new commit will come after C, which main currently points to.
2. The new commit is called D, and its parent commit is C.
3. The main pointer moves forward to D.

**Answer**:

```text
A ─── B ─── C ─── D
                  ▲
                  │
                 main
```
:::

:::example[📝 Example 2: Whom does HEAD point to?]
**Problem**: Xiaohua runs `git status` and sees the first line `On branch feature/login`. Which branch does HEAD point to?

**Steps**:

1. The first line of `git status` shows the branch you are currently on.
2. HEAD points to “the branch you are currently on”.
3. So HEAD → `feature/login`.

**Answer**: HEAD points to the `feature/login` branch.
:::

:::quiz[🧠 Quiz 4-1]
**1. A Git branch is essentially a pointer. What does it point to?**
- [x] A commit
- [ ] A web page URL
- [ ] A hard disk partition

> Explanation: A branch is a movable pointer that remembers the position of a commit.

**2. Which command lists all of your local branches?**
- [x] `git branch`
- [ ] `git add`
- [ ] `git push`

> Explanation: `git branch` lists branches and marks the current one with `*`.

**3. What does “HEAD” mean in Git?**
- [x] The pointer to the branch you are currently on
- [ ] The last line of a file
- [ ] The owner of the project

> Explanation: HEAD points to the current branch; when you switch branches, HEAD changes too.

**4. What happens every time you commit on a branch?**
- [x] A new commit is created and the branch's pointer moves forward
- [ ] The branch's pointer stays put and HEAD is deleted
- [ ] All branches merge into one

> Explanation: The new commit is attached after the current commit, and the current branch's pointer automatically moves forward with it.

:::

## 4-2 Creating and switching branches: git switch and git branch

Try this in your `git-practice` folder (you should currently be on the `main` branch):

```bash
git switch -c feature/greeting
```

`switch` means “switch”; `-c` is short for “create”, so this line means “create the `feature/greeting` branch and switch to it right away”. The terminal will show:

```text
Switched to a new branch 'feature/greeting'
```

Next, edit `hello.txt`, add a line, and commit:

```bash
git add hello.txt
git commit -m "Add greeting line on feature branch"
```

Now switch back to main:

```bash
git switch main
```

You will find that `hello.txt` is back to its original content (because main does not have that change yet). Switch back to the branch:

```bash
git switch feature/greeting
```

The new line is there again.

Here is a summary of common branch commands:

| Command | What it does |
| --- | --- |
| `git branch 名稱` | Create a branch, but do **not** switch to it |
| `git switch -c 名稱` | Create a branch and switch to it immediately |
| `git switch 名稱` | Switch to an existing branch |
| `git switch -` | Switch back to the previous branch (like cd -) |
| `git branch -m 新名稱` | Rename the current branch |
| `git branch -d 名稱` | Delete a branch that has already been merged |
| `git branch -D 名稱` | Force-delete a branch that has not been merged |

In older tutorials or on the web you will often see `git checkout -b 新分支` and `git checkout 分支`. Before Git 2.23, `checkout` did both “switch branch” and “restore file”, which was confusing, so the newer versions split this into `switch` (switch branches) and `restore` (restore files). When you see the old form, just remember it means the same thing.

**Branch naming conventions**: use lowercase English letters separated by hyphens and add a type prefix, for example `feature/login-page` or `fix/typo-in-readme`. Avoid spaces and Chinese characters, and do not use very long names.

:::tip[💡 Practice tip]
`git switch -c feature/x main` creates a new branch from `main`, no matter where you currently are. You can also write `git switch -c feature/x 某個hash` to start a branch from an earlier commit.
:::

:::warning[⚠️ Common mistake]
If switching branches shows:

```text
error: Your local changes to the following files would be overwritten by checkout
```

it means you have uncommitted changes that switching to the other branch would overwrite. Commit them first, or use `git stash` to set them aside (Chapter 7), and then switch branches.
:::

:::example[📝 Example 1: Does the file change after creating a branch?]
**Problem**: Xiaomei runs `git branch experiment` while on `main` (without `-c`, using `git branch` directly). Which branch is she on? What is on the `experiment` branch?

**Steps**:

1. `git branch experiment` only creates a branch; it does not switch.
2. So she is still on `main`.
3. At the start, the new branch points to the same commit as `main`, so the contents are identical.

**Answer**: She is still on `main`; the `experiment` branch points to the same commit as `main`, with the same contents.
:::

:::example[📝 Example 2: Which command should I type?]
**Problem**: Dahua wants to branch off the current `main` with a branch called `fix/typo` and start editing right away. Write the command.

**Steps**:

1. “Create and switch” → use `switch -c`.
2. The name is `fix/typo`.
3. Command: `git switch -c fix/typo`.

**Answer**: `git switch -c fix/typo`.
:::

:::quiz[🧠 Quiz 4-2]
**1. Which command creates a new branch `feature/a` and switches to it right away?**
- [x] `git switch -c feature/a`
- [ ] `git switch feature/a`
- [ ] `git branch feature/a`

> Explanation: `-c` stands for create; `git branch feature/a` without `-c` only creates the branch and does not switch.

**2. What does `git switch main` do?**
- [x] Switch to the main branch
- [ ] Delete the main branch
- [ ] Create a new main branch

> Explanation: `git switch` without `-c` switches to a branch that already exists.

**3. Which branch name best follows the conventions recommended in this book?**
- [x] `feature/login-page`
- [ ] `我的分支 1`
- [ ] `a very long branch name with spaces`

> Explanation: The convention is lowercase English, hyphens, and a type prefix (feature, fix, etc.).

**4. What is the difference between `git branch -d old-feature` and `git branch -D old-feature`?**
- [x] `-d` deletes only a merged branch; `-D` force-deletes an unmerged branch
- [ ] They are exactly the same
- [ ] `-d` deletes a remote branch

> Explanation: Lowercase `-d` is the safe delete (Git checks whether the branch is merged); uppercase `-D` deletes it by force.

:::

## 4-3 Merging branches: fast-forward and three-way merge

Sooner or later, a branch has to come back to the main line. To merge, first stand on “the branch that will receive the changes” (usually `main`), then run `git merge`:

```bash
git switch main
git merge feature/greeting
```

Depending on the history of the two branches, a merge has two possible outcomes.

**Case 1: fast-forward merge**

If `main` has no new commits since the split, Git only has to “fast-forward” the pointer of `main` to where `feature/greeting` is; no new commit is created:

```text
合併前：  A ── B ── C (main)
                     └── D ── E (feature/greeting)

合併後：  A ── B ── C ── D ── E (main, feature/greeting)
```

The output says `Fast-forward`.

**Case 2: three-way merge**

If both sides have new commits, Git creates a **merge commit** that has two parent commits:

```text
合併前：  A ── B ── C (main)
                     └── D ── E (feature/greeting)

合併後：  A ── B ── C ─── M (main)
                     └── D ── E ─┘
```

`M` is the merge commit; its default message is `Merge branch 'feature/greeting'`. `git log --graph` lets you see the branch fork and then come back together.

If you want a merge commit even in a fast-forward case, add `--no-ff`:

```bash
git merge --no-ff feature/greeting
```

Other useful options and ways to check:

- `git merge --abort`: give up a conflicting merge and return to the state before the merge.
- `git branch --merged`: list branches already merged into the current branch (they can be deleted with `-d`).
- `git branch --no-merged`: list branches that have not been merged yet.

:::tip[💡 Practice tip]
After a merge is done, if the branch is no longer needed, delete it with `git branch -d feature/greeting`. A branch is just a pointer, so deleting it does not delete the commits — the history is all still there.
:::

:::warning[⚠️ Common mistake]
**Make sure the merge goes in the right direction**: first `git switch main` (the branch you want the changes to go into), then `git merge feature/greeting`. If you do it the other way around and run `git merge main` while on feature, you only bring main's content into feature — you do not merge feature into main.
:::

:::example[📝 Example 1: Which kind of merge will it be?]
**Problem**: Xiaohua started `feature/x` from `main` (commit A) and made two commits on feature, B and C. During this time, `main` had no new commits. He switches back to `main` and runs `git merge feature/x`. What happens?

**Steps**:

1. main is still at A, while feature has moved forward to C.
2. main has no new commits branching off, so a “fast-forward” is possible.
3. Git moves main's pointer to C; no merge commit is needed.

**Answer**: A fast-forward merge; the `main` pointer moves straight to C.
:::

:::example[📝 Example 2: Why is there an extra merge commit?]
**Problem**: Xiaomei committed F on main, while feature also has two commits, D and E. After she runs `git merge feature`, `git log --graph` shows two lines that come together. Why?

**Steps**:

1. Both sides have new commits (F on main, and D and E on feature).
2. Git cannot simply move the pointer (that would drop the commits from the other side).
3. So Git performs a three-way merge and creates a merge commit with two parents.

**Answer**: This is a three-way merge; the histories of the two branches join at the merge commit.
:::

:::quiz[🧠 Quiz 4-3]
**1. To merge `feature/greeting` back into `main`, what is the correct order of commands?**
- [x] `git switch main` → `git merge feature/greeting`
- [ ] `git switch feature/greeting` → `git merge main`
- [ ] `git merge main` → `git switch main`

> Explanation: First stand on the branch receiving the changes (main), then run `git merge <the branch to be merged in>`.

**2. Under what conditions does a fast-forward merge happen?**
- [x] The target branch has no new commits since the split
- [ ] Both sides have new commits of their own
- [ ] When the branch names are the same

> Explanation: If main has no new commits, Git only needs to move the pointer forward; there is no need to create a merge commit.

**3. What does a three-way merge produce?**
- [x] A merge commit with two parent commits
- [ ] Both branches are deleted
- [ ] A new repository

> Explanation: A three-way merge creates a merge commit whose two parents come from the two branches.

**4. When a merge has a conflict, what should you type to abandon the merge and go back to before it?**
- [x] `git merge --abort`
- [ ] `git branch -d`
- [ ] `git commit --amend`

> Explanation: `git merge --abort` cancels the merge and restores the working directory to its state before the merge.

:::

## 4-4 Resolving merge conflicts

A **conflict** happens when two branches “changed the same place in the same file”. Git does not know which version to keep, so it stops and asks you to decide.

Let's create a conflict on purpose. First make sure you are on `main`, then:

1. On `main`, open `hello.txt`, change the first line to `Hello from main!`, save, then `git add hello.txt` and `git commit -m "Change greeting on main"`.
2. Use `git switch feature/greeting` to go back to the branch, change **the same line** to `Hello from feature!`, save, then `git add hello.txt` and `git commit -m "Change greeting on feature"`.
3. Switch back to `main` and merge:

```bash
git switch main
git merge feature/greeting
```

You will see:

```text
Auto-merging hello.txt
CONFLICT (content): Merge conflict in hello.txt
Automatic merge failed; fix conflicts and then commit the result.
```

Open `hello.txt` and you will see the conflict markers Git inserted:

```text
<<<<<<< HEAD
Hello from main!
=======
Hello from feature!
>>>>>>> feature/greeting
```

- Between `<<<<<<< HEAD` and `=======`: the contents of the current branch (main).
- Between `=======` and `>>>>>>> feature/greeting`: the contents of the branch being merged in (feature).

The standard steps to resolve it:

1. **Edit the file**: decide what to keep (keep both, choose one, or rewrite it as a new sentence), and **delete the conflict markers**.
2. `git add hello.txt`: tell Git the file is resolved.
3. `git commit`: complete the merge (adding `-m "Resolve conflict in hello.txt"` is fine too).

For example, change the file to:

```text
Hello from main and feature!
```

The complete sequence:

```bash
git add hello.txt
git commit -m "Resolve conflict in hello.txt"
```

If you are halfway through and unsure, you can always run `git merge --abort` to go back to before the merge. During a conflict, `git status` also reminds you which files still have conflicts (listed under `Unmerged paths`).

:::tip[💡 Practice tip]
A conflict is not an error — it is Git asking you to decide “how should the changes from both sides be combined”. **Do not panic when a conflict shows up**: check `git status` first, open the conflicted file in your editor, and delete the markers and the parts you do not want.
:::

:::warning[⚠️ Common mistake]
If you resolve a conflict but forget to delete the `<<<<<<<`, `=======` and `>>>>>>>` symbols before committing, strange text will be left behind in your program or document. Search the file for `<<<<<<<` to check once, then commit.
:::

:::example[📝 Example 1: Which line should be kept?]
**Problem**: During a merge, `hello.txt` shows:

```text
<<<<<<< HEAD
Hello, world!
=======
Hello, Git!
>>>>>>> feature/greeting
```

Xiaomei wants to use the version from the feature branch. What should she change the file to?

**Steps**:

1. Keep `Hello, Git!`, which is between `=======` and `>>>>>>> feature/greeting`.
2. Delete `Hello, world!` and the three marker lines.
3. Save, then `git add hello.txt` and `git commit`.

**Answer**: Leave only the line `Hello, Git!` in the file, then `git add hello.txt` and `git commit`.
:::

:::example[📝 Example 2: What to do during a conflict?]
**Problem**: During a merge you see `CONFLICT (content): Merge conflict in app.py`. Xiaohua no longer wants to merge. What should he type to return everything to before the merge?

**Steps**:

1. The merge is still paused at the conflict (no merge commit exists yet).
2. To cancel the whole merge → `git merge --abort`.

**Answer**: `git merge --abort`, which restores the working directory and branch pointer to their state before the merge.
:::

:::quiz[🧠 Quiz 4-4]
**1. In a conflicted file, the content between `<<<<<<< HEAD` and `=======` belongs to which branch?**
- [x] The current branch (HEAD)
- [ ] The branch being merged in
- [ ] Content from the internet

> Explanation: Between `<<<<<<<` and `=======` is the version from HEAD (the current branch); below `=======` is the version from the branch being merged.

**2. After you resolve the conflict and edit the file by hand, what is the next step?**
- [x] `git add` the file, then `git commit`
- [ ] Run `git switch` directly
- [ ] Type `git init`

> Explanation: Once the edits are done, `git add` marks the conflict as resolved, and `git commit` completes the merge.

**3. What does Git do when a conflict occurs?**
- [x] It stops, puts both sides' content and markers into the file, and waits for you to decide
- [ ] It automatically picks the latest side without telling you
- [ ] It deletes the whole project

> Explanation: Git does not guess your intent; it puts conflict markers into the file and lets you decide what to keep.

**4. Which of the following is *not* a correct way to resolve a conflict?**
- [x] Commit the file with the `<<<<<<<`, `=======` and `>>>>>>>` markers still in it
- [ ] Edit the file to leave the right content, then `git add`
- [ ] Give up the merge with `git merge --abort`

> Explanation: The conflict markers must be deleted or they will remain in the file; the other two options are both correct ways to handle a conflict.

:::

:::try[🧪 Try it]
In your `git-practice` folder, complete a full “branch → merge” round:

1. Run `git switch -c feature/poem` to create a branch, add a line of poetry to `hello.txt`, and commit.
2. Run `git switch main` and confirm that `hello.txt` does not have that line of poetry.
3. Run `git merge feature/poem` and observe whether it is a fast-forward or a merge commit (look with `git log --oneline --graph`).
4. Follow the steps in 4-4 to create a conflict on purpose, resolve it yourself, and finish the merge.
5. Delete the merged branch with `git branch -d feature/poem`.
:::

:::challenge[🔥 Challenge]
1. Create two branches `feature/a` and `feature/b` and change **different lines** of `hello.txt` on each. Merge both back into `main` and see whether a conflict occurs (hint: Git can merge different lines automatically).
2. Deliberately change **the same line** on both branches, merge again, and experience the conflict; cancel it with `git merge --abort`.
3. Use `git log --oneline --graph --decorate --all` to draw the text history graph after the merge, and try explaining to a classmate what each dot and line in the graph means.
:::

:::key[🔑 Key terms]
**Branch**: a movable pointer to a commit. **HEAD**: the pointer to the branch you are currently on. **`git branch`**: list, create, or delete branches. **`git switch`**: switch branches; `-c` also creates a new branch. **`git checkout`**: the older command that could switch branches or restore files. **fast-forward**: a merge where the pointer is simply moved forward because the target branch has no new commits. **Three-way merge**: a merge commit created when both sides have new commits. **Merge commit**: a commit with two parents. **`git merge`**: merge the given branch into the current branch. **`git merge --abort`**: cancel a merge that is stuck in conflict. **Conflict**: both sides changed the same spot and a human must decide. **Conflict markers**: `<<<<<<<`, `=======`, `>>>>>>>`.
:::

:::exam[🏆 Final exam: Chapter 4]
**1. Which command creates the `feature/x` branch and switches to it?**
- [x] `git switch -c feature/x`
- [ ] `git branch feature/x`
- [ ] `git merge feature/x`

> Explanation: `git branch` only creates a branch; `-c` creates it and switches immediately.

**2. In the output of `git branch`, what does a branch with `*` in front mean?**
- [x] The branch you are currently on
- [ ] A branch that has been merged
- [ ] A remote branch

> Explanation: The asterisk marks the branch HEAD is currently on.

**3. You just created a new branch with `git switch -c demo`. How does it differ from the original `main`?**
- [x] It starts out exactly the same, pointing to the same commit
- [ ] It has half as many files
- [ ] It cannot accept commits

> Explanation: The new branch's pointer starts from the original branch's current commit, so the contents are identical at first and only diverge later.

**4. When merging two branches, if the target branch has no new commits, what kind of merge do you get?**
- [x] fast-forward
- [ ] Three-way merge
- [ ] Conflict

> Explanation: When the target branch has no new commits, Git simply moves the pointer forward — that is a fast-forward.

**5. To merge branch `feature/a` into `main`, what is usually the first step?**
- [x] First `git switch main`
- [ ] First `git branch -d feature/a`
- [ ] First `git init`

> Explanation: First stand on the branch receiving the changes, then run `git merge feature/a`.

**6. What is a characteristic of a merge commit?**
- [x] It has two parent commits
- [ ] It has no message
- [ ] It can only exist on the remote

> Explanation: A merge commit joins the histories of two branches, so it has two parent commits.

**7. What does `CONFLICT (content)` mean when you see it during a merge?**
- [x] The two branches changed the same spot and a human must decide
- [ ] The file was attacked by a virus
- [ ] The repository must be rebuilt from scratch

> Explanation: A conflict occurs because Git cannot automatically decide which side's change to keep.

**8. In a conflict marker, what does `=======` do?**
- [x] It separates the content of the current branch from the branch being merged
- [ ] It marks the end of the file
- [ ] It deletes everything after it

> Explanation: From `<<<<<<< HEAD` to `=======` is the current branch's version; from `=======` to `>>>>>>>` is the version of the branch being merged.

**9. After resolving a conflict, what is the correct order to finish?**
- [x] Edit the file → `git add` → `git commit`
- [ ] `git commit` → edit the file → `git add`
- [ ] `git push` directly

> Explanation: After editing and removing the markers, `git add` marks the conflict as resolved, and `git commit` completes the merge.

**10. You are halfway through a conflicting merge and want to give up. Which command should you use?**
- [x] `git merge --abort`
- [ ] `git branch -D`
- [ ] `git revert --hard`

> Explanation: `git merge --abort` cancels the merge and restores the state before it.

**11. Which command is best for viewing a graphical history of branches?**
- [x] `git log --oneline --graph --all`
- [ ] `git status`
- [ ] `git add --graph`

> Explanation: `--graph` draws the history as a text graph, `--all` shows all branches, and `--oneline` keeps the output compact.
:::
