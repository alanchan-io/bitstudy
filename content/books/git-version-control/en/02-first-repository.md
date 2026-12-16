---
title: 'Your First Git Project: init, status, add and commit'
order: 2
level: 2
minutes: 24
summary: 'Create a practice folder in the terminal, get to know the working directory, staging area and repository, then run git init, git status, git add and git commit, and review your first commit with git log.'
---

:::note[📌 Chapter overview]
The previous chapter got the tools ready. In this chapter you will create a practice folder in the terminal and build your first Git repository for real: `git init` first, then `git add`, and finally `git commit`. Once you finish this chapter, you can use version control to save changes to any text file.
:::

## 2-1 Preparing a project folder: moving around and creating folders in the terminal

Before using Git, you need to be able to move between folders in the terminal. You only need four commands:

| Purpose | macOS / Linux | Windows (PowerShell) |
| --- | --- | --- |
| Show the current location | `pwd` | `pwd` |
| List the contents of the current folder | `ls` | `ls` (or `dir`) |
| Enter a folder | `cd folder-name` | `cd folder-name` |
| Go up one level | `cd ..` | `cd ..` |

A few more commands you will use often: `cd ~` returns to your home folder; `cd -` goes back to the folder you were just in (this works in PowerShell too); `mkdir name` creates a new folder.

Now follow along and create a folder just for practice:

```bash
cd ~
mkdir git-practice
cd git-practice
pwd
```

The first `cd ~` takes you to your home folder; then you create `git-practice` and enter it. The output of `pwd` should look like this:

```text
C:\Users\alan\git-practice
```

(On macOS it would be `/Users/alan/git-practice`, and on Linux `/home/alan/git-practice`.)

A **path** is the location of a file or folder. There are two ways to write one:

- **Absolute path**: starts from the top of the disk, such as `C:\Users\alan\git-practice` or `/Users/alan/git-practice`.
- **Relative path**: starts from your current location, such as `..` for the parent folder, `.` for the current folder, or `docs/report.md` for a file inside the `docs` folder at your current location.

If a path or file name contains **spaces**, wrap it in quotes, for example `cd "My Documents"`. This is a very common source of mistakes: without quotes, the terminal treats the space as the start of the "next argument".

Next, create a text file called `hello.txt` in this folder. The simplest way is to use an editor you know: on Windows, Notepad; on macOS, TextEdit; or install VS Code and type `code .` to create files in a graphical interface. Start with this line of content:

```text
Hello, Git!
```

If the editor lets you choose an encoding when saving, pick **UTF-8** so non-English characters do not turn into garbage.

:::tip[💡 Tip]
Typing `code .` in the terminal (with VS Code installed first) opens the current folder in VS Code. The "Source Control" icon in the VS Code sidebar shows Git status, and later chapters will explain which commands it corresponds to.
:::

:::warning[⚠️ Common mistake]
There must be a space between `mkdir` and `cd`. Typing `cdgit-practice` is treated as one command that does not exist. Also, file and folder names are usually case-insensitive on macOS and Windows but case-sensitive on Linux, so stick to lowercase English and hyphens (for example `my-notes`).
:::

:::example[📝 Example 1: Where am I now?]
**Question**: Xiaoming types the following commands in the terminal in order. What will the final `pwd` display?

```bash
cd ~
mkdir practice
cd practice
mkdir notes
cd notes
cd ..
pwd
```

**Steps**:

1. `cd ~` → go to the home folder (assume `/Users/ming`).
2. `mkdir practice`, `cd practice` → move into `/Users/ming/practice`.
3. `mkdir notes`, `cd notes` → now at `/Users/ming/practice/notes`.
4. `cd ..` → go up one level, to `/Users/ming/practice`.
5. So `pwd` shows the `practice` level.

**Answer**: `/Users/ming/practice` (on Windows: `C:\Users\ming\practice`).
:::

:::example[📝 Example 2: The trouble with spaces in paths]
**Question**: Xiaomei wants to move a file from `C:\Users\mei\My Notes` into her project, but typing `cd C:\Users\mei\My Notes` gives an error. Why?

**Steps**:

1. The path contains a space, so the terminal treats `Notes` as a separate argument.
2. To make the terminal understand that the whole thing is one path, wrap it in quotes.
3. Change the command to `cd "C:\Users\mei\My Notes"`.

**Answer**: The path contains a space, so it must be wrapped in double quotes. When creating practice folders later, avoid spaces in their names.
:::

:::quiz[🧠 Quiz 2-1]
**1. Which command creates a new folder named `git-practice` in the current location?**
- [x] `mkdir git-practice`
- [ ] `cd git-practice`
- [ ] `pwd git-practice`

> Explanation: `mkdir` is short for make directory and creates a folder; `cd` enters a folder, and `pwd` shows the location.

**2. What does `cd ..` do?**
- [x] Go back to the parent folder
- [ ] Go to the home folder
- [ ] Delete the current folder

> Explanation: `..` means the parent folder, so `cd ..` moves up one level; the shorthand for the home folder is `~`.

**3. If a folder is named `My Documents`, how do you enter it?**
- [x] `cd "My Documents"`
- [ ] `cd My Documents`
- [ ] `cd My( Documents )`

> Explanation: When a name contains a space, wrap it in quotes; otherwise the terminal splits it into two arguments.

**4. Which command shows your current location?**
- [x] `pwd`
- [ ] `ls`
- [ ] `mkdir`

> Explanation: `pwd` prints the full path of the current location; `ls` only lists the folder's contents.

:::

## 2-2 The three areas of Git: working directory, staging area and repository

Everything Git does revolves around three places:

```text
   ┌──────────┐  git add   ┌──────────┐  git commit  ┌──────────┐
   │ Working  │ ─────────▶ │ Staging  │ ───────────▶ │Repository│
   │ directory│            │ area     │              │ history  │
   │ (changes)│ ◀───────── │ (index)  │              │ in .git  │
   └──────────┘ git restore └──────────┘              └──────────┘
```

- **Working directory**: the files you see and edit in the folder.
- **Staging area (also called the index)**: the content you have decided to put into the next commit — a "list ready to send".
- **Repository**: the saved history, stored inside the hidden `.git` folder.

Why is there a "staging area"? Because real work usually involves more than one thing at a time. Suppose you have rewritten a third of a report and want to commit only the "title change" first while keeping the rest of your edits: `git add` only the file or change you want into the staging area, leave the rest in the working directory, and you can compose a clean, well-explained commit.

Git sees files in four states:

| State | Meaning | How to tell |
| --- | --- | --- |
| untracked | A new file Git is not managing yet | `git status` shows `Untracked files` |
| modified | A tracked file has changed but is not staged | `git status` shows `Changes not staged` |
| staged | The change is in the staging area, ready to commit | `git status` shows `Changes to be committed` |
| unmodified | Identical to the latest commit | `git status` says `working tree clean` |

A handy way to remember them: **new, changed, staged, clean** — a new file is untracked; a changed file is modified; once it is in the staging area it is staged; when it matches the latest version it is clean.

:::tip[💡 Tip]
`git status` is Git's dashboard. When you are unsure what to do next, type `git status` first — it often tells you directly, for example by suggesting `git add` or `git restore`.
:::

:::warning[⚠️ Common mistake]
Many people edit a file and run `git commit` straight away, only to see "nothing to commit" or to find that what was committed is not what they expected. **commit only sends what is in the staging area**, so make "edit the file → `git add` → `git commit`" a habit.
:::

:::example[📝 Example 1: Which state is this?]
**Question**: Xiaohua adds a new `todo.txt` to the project and has not typed any Git command yet. Which state is it in?

**Steps**:

1. The file was created from scratch, and Git has never recorded it.
2. It has not been `git add`-ed, so it is not in the staging area.
3. `git status` will list it under `Untracked files`.

**Answer**: untracked.
:::

:::example[📝 Example 2: Commit only part of the changes?]
**Question**: Xiaomei changed both `index.html` and `notes.txt` today, but she wants to commit only the change to `index.html` for now and leave `notes.txt` until tomorrow. What should she do?

**Steps**:

1. Use `git add index.html` to put only index.html into the staging area.
2. `notes.txt` stays in the working directory (modified) and will not be included in this commit.
3. Run `git commit -m "..."`, and only `index.html` is recorded.

**Answer**: Run only `git add index.html`, then `git commit`; do not use `git add .`, or both files would be staged.
:::

:::quiz[🧠 Quiz 2-2]
**1. In the diagram, which command must changes pass through before they enter the staging area?**
- [x] `git add`
- [ ] `git commit`
- [ ] `git init`

> Explanation: `git add` moves changes from the working directory into the staging area; `git commit` saves the contents of the staging area into the repository.

**2. What is the main purpose of the staging area?**
- [x] Choosing which changes go together into the next commit
- [ ] Permanently backing up every file on the computer
- [ ] Uploading files to the internet

> Explanation: The staging area lets you decide which changes this commit includes, so you can commit just part of your work.

**3. Where does `git status` list changes that have been `git add`-ed but not yet committed?**
- [x] Changes to be committed
- [ ] Untracked files
- [ ] Nothing to commit

> Explanation: Staged changes appear under `Changes to be committed`; changes still only in the working directory appear under `Changes not staged`.

**4. A tracked file has been changed but not yet added to the staging area. Which state is it in?**
- [x] modified
- [ ] untracked
- [ ] unmodified

> Explanation: This is the `modified` state: Git knows the file, but the change has not been staged yet.

:::

## 2-3 git init and git status

Confirm that you are inside the practice folder (`pwd` should end with `git-practice`), then type:

```bash
git init
```

The terminal will show something like:

```text
Initialized empty Git repository in /Users/alan/git-practice/.git/
```

This line means Git has created a **repository** in the current folder. All it really did was add a hidden `.git` folder containing the entire version history. You can see the `.git` name with `ls -a` (macOS / Linux) or `dir /a` (Windows Command Prompt).

**Note: do not edit anything inside the `.git` folder by hand.** That is Git's "heart"; delete it and you lose the entire version history of this project.

Now check the status:

```bash
git status
```

Because we just created `hello.txt`, the output will look something like:

```text
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        hello.txt

nothing added to commit but untracked files present
```

Reading it line by line:

- `On branch main`: you are currently on the `main` branch.
- `No commits yet`: this repository has no commits so far.
- `Untracked files`: `hello.txt` is not tracked by Git yet.
- The last line: the staging area is empty, but there are untracked files.

What if you ran `git init` in the wrong place (for example, accidentally in your home folder)? Just delete the `.git` folder in that folder (use `dir /a` on Windows and `ls -a` on macOS / Linux to see it). However, the delete command `rm -rf .git` is dangerous — always use `pwd` first to confirm you are inside that folder.

:::tip[💡 Tip]
`git init` is needed only once per project. If you want to put an existing folder's files under Git (for example, a report folder you have already written), simply run `git init` in that folder, `git add` all the files, and commit once.
:::

:::warning[⚠️ Common mistake]
**Do not run `git init` on your desktop, in your home folder, or at the root of a disk (`C:\`, `/`).** That would put every file in your home folder under a single Git repository — slow and messy. Get into the habit of "`pwd` or `cd` to the project folder first, then `git init`".
:::

:::example[📝 Example 1: Reading the output of git status]
**Question**: Dahua runs `git status` and sees:

```text
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
        modified:   report.md
```

What does this mean?

**Steps**:

1. `On branch main` → currently on the main branch.
2. `Changes to be committed` → there are changes already in the staging area.
3. `modified: report.md` → the staged file is `report.md`, and its state is "modified".

**Answer**: The change to `report.md` has been put into the staging area by `git add` and is ready to go into the next commit.
:::

:::example[📝 Example 2: Is this a repository?]
**Question**: Xiaomei types `git status` in some folder and sees "fatal: not a git repository (or any of the parent directories): .git". What could be the cause?

**Steps**:

1. The error message says "not a Git repository".
2. Common causes: `git init` has never been run in this folder, or you are currently in a parent folder above the repository or somewhere outside it.
3. Fix: use `pwd` to confirm where you are and `cd` into the project folder; for a new project, run `git init` first.

**Answer**: Neither the current folder nor its parents contain a `.git` repository. `cd` into the project folder, or run `git init` first.
:::

:::quiz[🧠 Quiz 2-3]
**1. What does `git init` actually do?**
- [x] Creates a hidden `.git` folder in the current folder and starts managing version history
- [ ] Uploads all files to GitHub
- [ ] Deletes every file in the folder

> Explanation: `git init` only creates the repository's data structures (the `.git` folder) in the current folder; it neither uploads nor deletes files.

**2. After running `git init`, what is the state of `hello.txt`?**
- [x] Untracked
- [ ] staged
- [ ] clean (committed)

> Explanation: A newly created file has not been `git add`-ed, so it is untracked and will appear under `Untracked files`.

**3. When you see "fatal: not a git repository", what is the most common cause?**
- [x] The current location is not inside any Git repository
- [ ] The computer does not have a terminal installed
- [ ] The network is down

> Explanation: This means neither the current folder nor its parent contains `.git`; check your location or run `git init`.

**4. Which of the following practices is *not* recommended?**
- [x] Running `git init` in your home folder (`~`)
- [ ] Running `git init` in a project folder
- [ ] Running `git init` after confirming the location with `pwd`

> Explanation: Initializing in your home folder puts your entire home directory under version control — messy and slow. Only run it inside the project folder.

:::

## 2-4 git add and your first commit

Now let Git start tracking `hello.txt` and make the first commit:

```bash
git add hello.txt
git status
```

`git status` will show:

```text
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
        new file:   hello.txt
```

`hello.txt` is now in the staging area. Next:

```bash
git commit -m "Add first hello file"
```

You will see output like the following:

```text
[main (root-commit) 8f3c2a1] Add first hello file
 1 file changed, 1 insertion(+)
 create mode 100644 hello.txt
```

Breaking it down:

- `[main (root-commit) 8f3c2a1]`: the branch is `main`, this is the first commit (`root-commit`), and its short hash is `8f3c2a1`.
- `Add first hello file`: the message we wrote after `-m`.
- `1 file changed, 1 insertion(+)`: this commit includes 1 file with 1 line added.
- `create mode 100644 hello.txt`: a file was created.

**How should a commit message be written?** It is for your future self and your teammates, so use three rules of thumb:

1. **Use the imperative mood**: say what was added or changed, for example `Add README file` or `Fix login bug`.
2. **Say it in one line**: keep it under 50 characters, starting with a verb.
3. **Add the reason when it helps**: leave a blank line below the title and explain "why", for example:

```text
Fix typo in chapter title

The title said “Git 入門” but should be “版本控制與 Git”.
```

Avoid messages like "update", "changed it", or "asdf" that tell you nothing.

To see the history you just created:

```bash
git log
```

It shows the commit hash, author, date and message. To see the whole history at a glance, use `--oneline`:

```bash
git log --oneline
```

```text
8f3c2a1 (HEAD -> main) Add first hello file
```

Here `HEAD -> main` means your current position (HEAD) is at the latest commit of the `main` branch. To see exactly what a commit changed, use `git show`:

```bash
git show 8f3c2a1
```

`git add` can also add several files at once, for example `git add hello.txt README.md`. `git add .` adds every file in the current folder and its subfolders (including new files). That command is convenient, but check `git status` first to make sure it is not adding files that should not be committed (such as a config file containing a password).

:::tip[💡 Tip]
For commit hashes (like `8f3c2a1`), the first 7 characters are usually enough — you do not need to type the whole long string. The hashes shown in this book are examples; yours will be different.
:::

:::warning[⚠️ Common mistake]
If `git commit -m "中文訊息"` produces garbled text in the old Windows Command Prompt, switch to Windows Terminal (PowerShell) or set the terminal encoding to UTF-8. Also, `git commit` without `-m` opens an editor so you can type the message; if you are not comfortable with the editor yet, add `-m`.
:::

:::example[📝 Example 1: Reading commit output]
**Question**: Xiaohua runs a commit and sees:

```text
[main 1b2c3d4] Add chapter one notes
 2 files changed, 15 insertions(+), 3 deletions(-)
```

How many files were committed, and what does it mean?

**Steps**:

1. `[main 1b2c3d4]` is the branch and short hash.
2. `Add chapter one notes` is the commit message.
3. `2 files changed` means 2 files were changed; `15 insertions(+), 3 deletions(-)` means 15 lines were added and 3 lines deleted in total.

**Answer**: 2 files were committed, with 15 lines added and 3 lines deleted in total.
:::

:::example[📝 Example 2: Which commit message is better?]
**Question**: Of the following four messages, which one best describes the change?

- A. `update`
- B. `Fix typo in README title`
- C. `修改`
- D. `一些東西`

**Steps**:

1. A good message tells someone who has not seen the code what happened.
2. A, C and D do not say what changed.
3. B starts with an imperative verb and says which file and which part was changed.

**Answer**: B. It clearly states "fix the typo in the README title".
:::

:::quiz[🧠 Quiz 2-4]
**1. Which command puts `hello.txt` into the staging area?**
- [x] `git add hello.txt`
- [ ] `git commit hello.txt`
- [ ] `git status hello.txt`

> Explanation: `git add` puts a file's changes or a new file into the staging area; `git commit` is the step you run afterwards.

**2. What does `git commit -m "Add first hello file"` do?**
- [x] Saves the staged content as a new commit whose message is Add first hello file
- [ ] Uploads the file to GitHub
- [ ] Deletes the previous commits

> Explanation: Whatever follows `-m` is the commit message; commit writes the staged content into the local repository.

**3. Which commit message is the easiest to understand at a glance?**
- [x] `Fix typo in chapter 1 title`
- [ ] `update`
- [ ] `更改`

> Explanation: A good commit message starts with a verb and says what changed; vague messages like "update" or "更改" do not get the point across.

**4. What does `git log --oneline` show?**
- [x] One line per commit, with the short hash and message
- [ ] The contents of every file
- [ ] Search results from the web

> Explanation: `--oneline` compresses each commit into a single line (hash and message), which is handy for scanning history quickly.

:::

:::try[🧪 Try it]
In the practice folder, complete the following steps:

1. Use an editor to change the contents of `hello.txt` to `Hello, Git again!` and save it.
2. Type `git status` and observe that it shows `modified: hello.txt`.
3. Type `git add hello.txt`, then type `git commit -m "Update greeting message"`.
4. Type `git log --oneline` and confirm there are now two commits.
5. Run `git status` again to confirm it shows `nothing to commit, working tree clean`.
:::

:::challenge[🔥 Challenge]
1. In `git-practice`, create two more files, `notes.txt` and `todo.txt`. First run `git add notes.txt` to stage only one, then use `git status` to compare how the two files are reported.
2. Write a commit message that includes a title and a "why" explanation (with a blank line between them), then use `git log` to see how it is displayed.
3. Think about it: if `git add .` accidentally stages a file containing personal data but you have not committed yet, which command would move it out of the staging area? (You will learn this in chapter 3.)
:::

:::key[🔑 Key terms]
**working directory**: where the files you are editing live. **staging area**: the list of changes ready to go into the next commit. **repository**: where commit history is stored, inside the hidden `.git` folder. **`git init`**: creates a repository in the current folder. **`git status`**: shows the state of the working directory and staging area. **`git add`**: puts changes into the staging area. **`git commit`**: saves the staged content as a commit. **commit message**: the text describing a commit. **root-commit**: the first commit of a repository. **hash**: the unique identifier of a commit; its first few characters are enough to refer to it. **`git log`**: lists commit history. **`git show`**: shows the details of a commit. **`HEAD`**: your current position.
:::

:::exam[🏆 Chapter 2 exam]
**1. What appears in a project folder after you run `git init`?**
- [x] A hidden `.git` folder
- [ ] A `README.md` file
- [ ] A GitHub account

> Explanation: `git init` creates the `.git` folder, which holds the entire version history.

**2. Which command puts the changes to `report.md` into the staging area?**
- [x] `git add report.md`
- [ ] `git commit report.md`
- [ ] `git log report.md`

> Explanation: `git add` puts changes into the staging area; `git commit` later saves the staging area as a commit.

**3. How does `git status` report a new file that has never been `git add`-ed?**
- [x] Untracked files
- [ ] Changes to be committed
- [ ] nothing to commit

> Explanation: Untracked files are listed under `Untracked files`.

**4. Which sequence is the correct order for creating a commit?**
- [x] `git init` → `git add` → `git commit`
- [ ] `git commit` → `git init` → `git add`
- [ ] `git push` → `git commit` → `git add`

> Explanation: Create the repository first, put content into the staging area next, and commit last; `git push` uploads to a remote, which comes later.

**5. What is the best principle for writing a commit message?**
- [x] Use the imperative mood to say what changed concisely, and add the reason if needed
- [ ] The shorter the better — one word is enough
- [ ] Just write today's date

> Explanation: Imperative mood, concision and clarity are the three principles; Git records the date automatically.

**6. What happens if you run `git commit` without `-m`?**
- [x] An editor opens so you can type the commit message
- [ ] Unsaved files are deleted automatically
- [ ] It uploads straight to GitHub

> Explanation: Without `-m`, Git opens an editor for the message; if you are not used to the editor, use `-m` for now.

**7. What is `git log --oneline` best used for?**
- [x] Scanning the whole commit history quickly
- [ ] Editing file contents
- [ ] Installing Git

> Explanation: `--oneline` compresses each commit into one line, making it easy to review history at a glance.

**8. You accidentally ran `git init` in the wrong place (for example, your home folder). How do you undo it?**
- [x] Confirm the location, then delete the `.git` folder in that directory
- [ ] Restart the computer
- [ ] Run `git commit`

> Explanation: The `.git` folder is the repository itself; removing it cancels the repository (but always check with `pwd` first so you delete the right one).

**9. Which statement about the staging area is correct?**
- [x] You can stage only some files, choosing which changes this commit includes
- [ ] The staging area uploads files to GitHub automatically
- [ ] Files in the staging area are permanently deleted

> Explanation: The staging area lets you pick which changes to commit, and that is a key design idea in Git.

**10. What word appears in the output of the very first commit of a new repository?**
- [x] `root-commit`
- [ ] `merge conflict`
- [ ] `remote origin`

> Explanation: The first commit has no parent, so Git labels it `(root-commit)`.

**11. What does `git status` showing `nothing to commit, working tree clean` mean?**
- [x] The working directory matches the latest commit and has no pending changes
- [ ] The repository was deleted
- [ ] All files were lost

> Explanation: `working tree clean` means there are no unrecorded changes — a normal, reassuring state.
:::
