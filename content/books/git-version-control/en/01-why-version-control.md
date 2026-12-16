---
title: 'Why Version Control? Opening a Terminal and Installing Git'
order: 1
level: 2
minutes: 24
summary: 'Meet version control through the file-name chaos of “final_v3_100%_final”, tell Git and GitHub apart, learn to open a terminal on Windows, macOS and Linux, and install and configure Git.'
---

:::note[📌 Chapter overview]
This chapter first answers “why do we need version control?” and then gets your tools ready: you will learn to open a terminal on all three operating systems, install Git, and complete the first-time setup. The next nine chapters all involve typing commands in a terminal, so please actually work through 1-3 and 1-4.
:::

## 1-1 Life Without Version Control: The Filename Nightmare

You have surely seen filenames like these:

```text
報告_初稿.docx
報告_改.docx
報告_改2.docx
報告_最終版.docx
報告_最終版_真的.docx
報告_最終版_真的_修正.docx
報告_最終版_真的_修正_最終.docx
```

This is how many people manage “versions” of a file: every time they change something, they save a new copy. It barely works for small projects, but problems show up quickly:

- **After a while you cannot tell which file is the latest.** Is “final_really_revised_final” really final?
- **You cannot say what changed.** What is the difference between the two files? You have to open them one by one and compare by eye.
- **If you break something, there is no way back.** You only notice the missing paragraph after saving, and the old copy has been overwritten.
- **Several people editing at once collides.** You change part A, a colleague changes part B — whose version wins in the end?
- **You hesitate to try new ideas.** Fear of ruining the working version means endless copying of files.

**Version control** is the practice of managing “how files change over time” with a tool: every change leaves a record, you can see what changed and return to an older version at any time, and several people can work together without overwriting each other.

Compare “Save As” with version control:

| Situation | Save As | Version control |
| --- | --- | --- |
| You want last week’s version | Find the copy you saved back then | One command brings it back |
| You want to know which lines changed this time | Compare two documents by eye | The tool highlights additions and deletions |
| Several people edit one file | Mail copies back and forth and merge by hand | Each person edits, then the tool merges |
| You want to experiment | Too afraid to touch the file | Open a branch; drop it if the experiment fails |
| The reason for each change | Memory or the filename | Every change comes with a written note |

:::tip[💡 Tip]
Version control was first used to manage source code, but today people also use it for documents, design files, configuration files and even personal notes. As long as something is text and gets edited repeatedly, it is a good fit.
:::

:::warning[⚠️ Common pitfall]
“File version history” and “file sync” in cloud drives are not full version control. Cloud drives keep only versions from the last few days, and they have no branching, no merging and no clear change notes. Use them for backup, not as your main version-control tool.
:::

:::example[📝 Example 1: Which problem is this?]
**Question**: Before handing in her report, Ting edited “報告_最終版.docx” once more and saved it as “報告_最終版2.docx”. The next day she opened the folder and was not sure which one to hand in. What kind of problem is she facing?

**Steps**:

1. Several similarly named files sit in the same folder → she cannot tell which is the latest.
2. She kept no record of what changed → she cannot say what is different either.
3. These troubles are exactly what version control is meant to solve.

**Answer**: This is a “confusing file versions” problem. With version control she would just look at the latest commit and know which file to hand in.
:::

:::example[📝 Example 2: Choosing a method for Hua]
**Question**: Hua has to write a 20-page term paper with two classmates. The three of them will use their own computers and edit at different times. What should they do?

**Steps**:

1. Three people edit at the same time → they need a tool that can merge changes from different people.
2. They want to see who changed what → every change needs a record.
3. “Put the date in the filename and mail it around” quickly overwrites each other’s work → not suitable.

**Answer**: Use version control and put the project in a shared remote repository (for example GitHub); each of the three edits separately and then merges.
:::

:::quiz[🧠 Quiz 1-1]
**1. Which of the following is a problem that version control can solve?**
- [x] Not being able to say what changed in a file, or return to an older version
- [ ] The computer running too slowly
- [ ] The text on the screen being too small to read

> Explanation: Version control keeps a snapshot and a note for every change, so it can compare differences, search history and return to older versions.

**2. What is the biggest problem with naming a file “報告_最終版_真的_修正.docx”?**
- [x] After a while you cannot tell which is the latest, nor where the differences are
- [ ] The filename is too long for the computer to open
- [ ] This kind of name makes the file encrypt itself

> Explanation: A filename cannot record how the content differs; with several versions you have no way to judge, and there is no change note to look up.

**3. Which statement about cloud-drive sync and “version control” is correct?**
- [x] A cloud drive is good for backup but lacks branching, merging and change notes
- [ ] The two are identical and can replace each other
- [ ] Their purposes are exact opposites and a cloud drive cannot be used for backup

> Explanation: Cloud-drive history is very limited and has no branching or merging; backup and version control complement each other rather than being the same thing.

**4. With version control, what do you usually attach to each change so you can look back later?**
- [x] A short note explaining why the change was made (a commit message)
- [ ] The file’s password
- [ ] A picture of the computer’s desktop wallpaper

> Explanation: Every commit carries a message, so when you look at the history later you can tell why the change was made.

:::

## 1-2 What Is Git? How Is It Different from GitHub?

**Git** is the most widely used version-control tool today. Linus Torvalds, the developer of the Linux kernel, created it in 2005 to manage the Linux source code. It has three important characteristics:

1. **Free and open source**: anyone can download, use and study it.
2. **Distributed**: every person’s computer holds the complete project history, so you can commit, branch and browse history even without a connection.
3. **Snapshot-based**: every commit records the state of the whole project at that moment, not just the lines that changed.

Many people confuse Git with GitHub, but they are two different things:

| | Git | GitHub |
| --- | --- | --- |
| What it is | A version-control tool (software) | A website and service that stores Git repositories |
| Where it runs | On your own computer | On the internet (in the cloud) |
| Who provides it | The open-source community | GitHub, the company (free to use) |
| Typical uses | commit, branching, merging | Backing up remote copies, Pull Requests, Issues, code review |

An analogy: **Git is the camera in your house — it takes photos and keeps them organised; GitHub is the photo-sharing website — it stores and shares them.** You can use Git without GitHub; but without Git there is nothing to put on GitHub.

Other hosting services besides GitHub exist, such as GitLab and Bitbucket. They all use Git; what differs is the website interface and extra features. This book uses GitHub, but the concepts work the same way on the other services.

Meet three words that will keep coming up:

- **Repository (repo)**: the place (a folder) where a project’s version history lives.
- **Commit**: a “save point” that records the current state and comes with a message.
- **Branch**: a separate line of development that can be merged with other lines.

:::tip[💡 Tip]
Git works without a network connection. On a plane you can still commit, branch, look at history and merge branches; when you have internet again, push your work to GitHub. That is the benefit of being “distributed”.
:::

:::warning[⚠️ Common pitfall]
Two common misunderstandings: “having Google Drive or OneDrive means having version control” and “having GitHub means I have learned Git”. GitHub is only the place that stores repositories; the actual version-control operations (commit, branching, merging) are done by Git.
:::

:::example[📝 Example 1: Who is doing what?]
**Question**: Mei typed `git commit -m "完成緒論"` on her laptop, then typed `git push` to upload the result to GitHub. Say whether each action belongs to Git or to GitHub.

**Steps**:

1. `git commit` happens on her own computer, recording the current state in the local repository → Git.
2. `git push` sends the local commit to GitHub → Git commands talking to the GitHub service.
3. First keep a record in Git, then send it to GitHub for safekeeping and sharing.

**Answer**: `git commit` is performed by Git; `git push` uses a Git command to send commits to GitHub, the remote service.
:::

:::example[📝 Example 2: Can you work offline?]
**Question**: Qiang wants to keep editing code on a plane and worries that he cannot use version control without internet. Can he commit while flying?

**Steps**:

1. Git is a distributed version-control system.
2. Distributed means each person’s computer has the complete repository.
3. Without internet, the local machine can still commit, branch and merge.

**Answer**: Yes. When he lands and has internet, he can run `git push` to sync with GitHub.
:::

:::quiz[🧠 Quiz 1-2]
**1. Which statement best describes the relationship between Git and GitHub?**
- [x] Git is the version-control tool; GitHub is a website that stores Git repositories
- [ ] Git is GitHub’s former name
- [ ] GitHub is the official account of Git; they are the same software

> Explanation: Git is the tool and GitHub is a remote repository service; GitHub uses Git, but they are not the same thing.

**2. Which of the following is a feature of Git?**
- [x] Distributed: every computer has the full history and can work offline
- [ ] It only works online; offline you cannot commit
- [ ] It can manage source code but not text documents

> Explanation: Git is a distributed version-control tool. The full history lives on your machine, so you can commit offline — and it can manage any kind of text file.

**3. Which of the following is NOT a Git term?**
- [x] Presentation slide
- [ ] Commit
- [ ] Branch

> Explanation: commit and branch are core Git concepts; a presentation slide is just another file type and has nothing to do with Git.

**4. Where does a project’s version history live?**
- [x] The repository
- [ ] The desktop recycle bin
- [ ] The browser’s bookmarks

> Explanation: The repository (repo for short) is where a project’s version history is stored.

:::

## 1-3 Opening a Terminal: Windows, macOS and Linux

A **terminal** is a window where you type commands as text. Think of the difference from a graphical interface as “ordering by speaking” versus “pointing at the menu”: you do the same things, but commands are faster to express and easier to repeat.

First, separate three terms:

- **Terminal**: the window itself, where text is shown and you type commands.
- **Shell**: the program inside the terminal that understands commands, such as Bash, Zsh or PowerShell.
- **Command line**: the line of text where you type a command.

Most of the time people use “terminal” and “command line” interchangeably and it does not affect anything. Here is how to open one on each system:

**Windows 11** has three ways:

1. Press the **Start** button, type “Terminal”, and choose Terminal. This is the built-in Windows 11 version and the one we recommend.
2. Press `Win` + `X` and choose Terminal.
3. Right-click an empty area in a File Explorer folder and choose “Open in Terminal” — opened this way, the terminal starts directly in the folder you clicked, which is very convenient.

On Windows, note the common names: **PowerShell** and **Command Prompt** (`cmd`) are two different shells and both work. This book uses Terminal (PowerShell by default); commands such as `cd`, `dir` and `git` are the same.

**macOS** has two ways:

1. Press `Command` + `Space`, type “Terminal”, and press Enter.
2. From Finder, go to Applications → Utilities → Terminal.

**Linux** (Ubuntu, for example):

1. Press `Ctrl` + `Alt` + `T`.
2. Or search for “Terminal” in the applications menu (the name may be Terminal, Konsole, etc. depending on the desktop environment).

Once it opens you will see a **prompt**, for example:

```text
alan@laptop:~/Documents$
```

Breaking it down: `alan` is the user name, `laptop` is the computer name, `~/Documents` is the current folder (`~` means your home folder), and the final `$` means the terminal is ready for a command (a Windows PowerShell prompt may look like `PS C:\Users\alan>`).

The rules for typing commands in a terminal matter:

- Press **Enter** after typing a command to run it.
- **Case matters**: `git status` and `Git Status` are not the same.
- **Copy and paste**: in Windows Terminal use `Ctrl` + `Shift` + `C`／`V` (or right-click); on macOS use `Command` + `C`／`V`. Before pasting a command from the internet, always read carefully what it will do.

Start with a few of the safest commands: see where you are, list the folder contents, and change folders.

```bash
pwd
ls
cd Documents
pwd
```

PowerShell on Windows also understands `pwd`, `ls` and `cd`; the old Command Prompt uses `cd` and `dir`. `clear` (or `cls` in Windows Command Prompt) empties the screen.

:::tip[💡 Tip]
In File Explorer, drag a folder onto the terminal window and the computer will paste that folder’s path onto the command line for you. Very handy when the path is long.
:::

:::warning[⚠️ Common pitfall]
Do not paste commands from the internet and press Enter without reading them, especially anything containing `sudo`, `rm -rf` or `del`. Those commands can delete files or change system settings. If you do not understand a command, look it up first.
:::

:::example[📝 Example 1: Reading a prompt]
**Question**: Ming’s terminal shows:

```text
ming@study-pc:~/projects/git-book$
```

Which folder is he in? What has he just done?

**Steps**:

1. The part after the colon, `~/projects/git-book`, is the current folder.
2. `~` means the home folder, so the full path is roughly the `git-book` folder inside `projects` inside his home folder.
3. The final `$` is the prompt, meaning the computer is waiting for a command; he has not typed anything yet.

**Answer**: He is in the `projects/git-book` folder inside his home folder; he is only waiting for a command and has not run anything.
:::

:::example[📝 Example 2: Which keys to use?]
**Question**: Mei copied a command in a Windows Terminal window and wants to paste it there. Which keys should she use?

**Steps**:

1. Windows Terminal does not treat `Ctrl` + `V` as paste by default (most versions since Windows 10 require Shift).
2. The right keys are `Ctrl` + `Shift` + `V`, or right-click inside the window.
3. On macOS the terminal uses `Command` + `V`.

**Answer**: In Windows Terminal use `Ctrl` + `Shift` + `V` (or right-click); on macOS use `Command` + `V`.
:::

:::quiz[🧠 Quiz 1-3]
**1. Which is the most direct way to open a terminal on Windows 11?**
- [x] Press Start, search for “Terminal” and open it
- [ ] Press the power button to shut down
- [ ] Open the printer settings

> Explanation: Windows 11 ships with the Terminal app, which you can find in the Start menu search; `Win` + `X` works too.

**2. What can you search for in macOS Spotlight to find the terminal?**
- [x] Terminal
- [ ] File Explorer
- [ ] Control Panel

> Explanation: The macOS terminal program is called Terminal; Spotlight or the Utilities folder will both find it.

**3. Which command shows the folder you are currently in?**
- [x] `pwd`
- [ ] `git add`
- [ ] `clear`

> Explanation: `pwd` stands for print working directory and prints the full path of the current folder.

**4. Which statement about the terminal is correct?**
- [x] You press Enter after typing a command, and case matters
- [ ] The terminal must be online before you can type commands
- [ ] Typing a command wrong is fine because the computer will fix it

> Explanation: Commands run when you press Enter, and `git status` is not the same as `Git Status`; terminal commands need no network.

:::

## 1-4 Installing Git and the First-Time Setup

### Installing Git

**Windows**: download “Git for Windows” from the official site <https://git-scm.com/downloads>, run the installer and click Next to accept the defaults. When it finishes, open a new terminal window.

**macOS**: a fresh macOS usually does not have a full Git installation. Type this in the terminal first:

```bash
git --version
```

If it asks you to install the Command Line Developer Tools, click Install; alternatively use Homebrew: `brew install git`.

**Linux (Ubuntu / Debian)**:

```bash
sudo apt update
sudo apt install git
```

On Fedora use `sudo dnf install git`; on Arch use `sudo pacman -S git`.

After installing, **close the terminal and open it again**, then check with:

```bash
git --version
```

An output like `git version 2.47.0.windows.1` means the installation succeeded. The version does not need to match the book exactly; anything newer than `2.40` is fine.

### First-time setup: tell Git who you are

Every commit records the author’s name and email address. After installing Git you must set them once (set once, applied automatically afterwards):

```bash
git config --global user.name "Alan Chen"
git config --global user.email "alan@example.com"
```

`--global` means “this applies to every project on this computer”. If you want a different name for just one project, drop `--global` inside that project’s folder and set it again.

It is also a good idea to set the default branch name and your preferred editor:

```bash
git config --global init.defaultBranch main
git config --global core.editor "code --wait"
```

The first line makes new repositories use `main` as the default branch name (the current GitHub default). The second sets VS Code as the commit-message editor; if you do not have VS Code, use `notepad` (Windows) or `nano` (macOS／Linux), or simply skip this line — most examples in this book pass the message directly with `-m` and never open an editor.

Finally, check your settings with:

```bash
git config --list --show-origin
```

It lists every setting and the file it came from. Once you see your own `user.name` and `user.email`, you are done.

:::tip[💡 Tip]
If you plan to put projects on GitHub, your email becomes public commit information. To protect your inbox, go to GitHub’s Settings → Emails, tick “Keep my email addresses private”, and use the `xxx@users.noreply.github.com` address shown there as your `user.email`.
:::

:::warning[⚠️ Common pitfall]
If you see this error:

```text
*** Please tell me who you are.
Run git config --global user.email "you@example.com"
```

it means the name and email have not been set yet; run the commands above and then repeat the commit you were making.
:::

:::example[📝 Example 1: Did the installation work?]
**Question**: Fang typed `git --version` and saw:

```text
git version 2.47.0.windows.1
```

Explain what this output means.

**Steps**:

1. `git version` is Git’s version information.
2. `2.47.0` is the major, minor and patch version numbers.
3. `.windows.1` means this is the Windows build.

**Answer**: Git is installed successfully; it is version 2.47.0 for Windows.
:::

:::example[📝 Example 2: Should `--global` be added?]
**Question**: Hua wants to practise Git on a shared computer and does not want his name setting to affect other users. How should he set `user.name`?

**Steps**:

1. `--global` writes a per-machine setting that everyone shares.
2. To affect only his own project, leave out `--global`.
3. Once he changes into the project folder, he types: `git config user.name "大華"`.

**Answer**: Inside his project folder, run `git config user.name "大華"` without `--global` (same for email); the setting is written only to that project’s `.git/config`.
:::

:::quiz[🧠 Quiz 1-4]
**1. Which command checks whether Git is installed correctly?**
- [x] `git --version`
- [ ] `git push`
- [ ] `ls --git`

> Explanation: `git --version` prints Git’s version number; if you see a number, the installation worked.

**2. What is the correct command to set your Git user name and email?**
- [x] `git config --global user.name "your name"`
- [ ] `git username name`
- [ ] `git install user.name your name`

> Explanation: All Git settings go through `git config`; `--global` means it applies to every project on this computer.

**3. Why do you need to set `user.name` and `user.email`?**
- [x] Every commit records who the author was
- [ ] It makes the computer start up faster
- [ ] Without them you cannot open a terminal

> Explanation: A commit’s author information comes from these two settings, so Git asks for them before you commit.

**4. What does `git config --global init.defaultBranch main` do?**
- [x] Makes new repositories use `main` as the default branch name
- [ ] Deletes all branches
- [ ] Uploads the project to GitHub

> Explanation: `init.defaultBranch` sets the name of the first branch created by `git init`; the current convention is `main`.

:::

:::try[🧪 Try it]
Open the terminal you just learned to open and work through these exercises in order:

1. Type `git --version` to confirm Git is installed and note the version number.
2. Type `git config --global --list` and check that `user.name` and `user.email` appear.
3. Type `pwd` and `ls` (in Windows Command Prompt use `cd` and `dir`) and see where you are.
4. Clear the screen with `clear` (or `cls` in Windows Command Prompt).
:::

:::challenge[🔥 Challenge]
1. Search the web for “Git download” yourself and make sure you downloaded Git from the official site (git-scm.com).
2. Open a terminal and run `git config --global user.name` and `git config --global user.email` to check whether your current settings are correct.
3. Think: if you put a nonexistent email address in `user.email`, will commit fail? Why? (Hint: Git only records the string and never checks whether anyone uses that mailbox; but after you push to GitHub, that email will not be linked to your account.)
:::

:::key[🔑 Key terms]
**Version control**: managing how files change over time — record, compare, restore and collaborate. **Git**: the most widely used distributed version-control tool. **GitHub**: a website service that stores Git repositories. **Repository**: the place where a project’s version history is kept. **Commit**: a save point recording the current state and a message. **Branch**: an independent line of development. **Terminal**: the window where you type commands. **Shell**: the program that interprets commands (Bash, Zsh, PowerShell, etc.). **Command line**: the line where you type a command. **Prompt**: the symbol showing the terminal is waiting for input. **`~`**: shorthand for the home folder. **`pwd`**: show the current folder. **`ls`／`dir`**: list folder contents. **`cd`**: change folders.
:::

:::exam[🏆 Chapter 1 Exam]
**1. What is the main difference between “Save As” and version control?**
- [x] Version control records the content and the note of each change, so you can compare and go back in time
- [ ] Version control automatically makes files prettier
- [ ] Save As works without a computer

> Explanation: The core of version control is keeping a searchable history of changes, rather than making more copies of files.

**2. Which is a correct description of Git?**
- [x] A free, open-source, distributed version-control tool
- [ ] An online-only web service
- [ ] A programming language

> Explanation: Git is an open-source, distributed version-control tool; it is neither a programming language nor just a web service.

**3. Which statement about the difference between Git and GitHub is correct?**
- [x] Git is installed and runs on your own computer; GitHub is a website that stores Git repositories
- [ ] GitHub is the computer used to develop Git
- [ ] Both can only handle image files

> Explanation: Git is a local tool; GitHub is the service that lets you put your repository online.

**4. On macOS, what is usually the fastest way to open a terminal?**
- [x] Press `Command` + `Space` to open Spotlight and search for “Terminal”
- [ ] Press the power button twice
- [ ] Right-click the desktop and choose “Refresh”

> Explanation: Spotlight is macOS’s search tool; type Terminal and it opens.

**5. What is the default shortcut to open a terminal on Linux (Ubuntu)?**
- [x] `Ctrl` + `Alt` + `T`
- [ ] `F12`
- [ ] `Alt` + `F4`

> Explanation: Ubuntu’s GNOME desktop opens the terminal with `Ctrl` + `Alt` + `T`.

**6. In the terminal prompt `ana@my-pc:~$`, what does `~` stand for?**
- [x] The home folder
- [ ] The administrator account
- [ ] A network drive

> Explanation: `~` is shorthand for the home folder, such as `C:\Users\ana` on Windows or `/Users/ana` on macOS.

**7. After installing Git, what is the correct command to check the version?**
- [x] `git --version`
- [ ] `git commit`
- [ ] `git clone`

> Explanation: `git --version` prints the version number; the other two are operating commands and do not prove the installation worked.

**8. What does `git config --global user.email "a@example.com"` do?**
- [x] Sets the commit author email used by all projects
- [ ] Sends an email to someone else
- [ ] Downloads a project from GitHub

> Explanation: `user.email` is the commit author’s mailbox; `--global` applies it to every project on this computer.

**9. If commit shows “Please tell me who you are”, what is the most likely reason?**
- [x] `user.name` or `user.email` has not been set yet
- [ ] The computer is not connected to the internet
- [ ] The project folder name contains Chinese characters

> Explanation: That message means Git cannot find author information; setting the name and email fixes it.

**10. In Windows Terminal, what are the default keys for pasting a copied command?**
- [x] `Ctrl` + `Shift` + `V` (or right-click)
- [ ] `Ctrl` + `V`
- [ ] `F5`

> Explanation: Windows Terminal pastes with `Ctrl` + `Shift` + `V` by default; right-clicking inside the window also works.

**11. Which statement about the difference between using `--global` and not using it is correct?**
- [x] With `--global` the setting applies to the whole computer; without it, only to the current project
- [ ] Adding `--global` uploads the setting to GitHub
- [ ] The two are exactly the same

> Explanation: Without `--global`, the setting is written to the current project’s `.git/config` and applies only to that project.
:::
