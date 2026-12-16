---
title: 'Connecting to GitHub: push, pull and clone with remote repositories'
order: 5
level: 2
minutes: 25
summary: 'Understand local and remote repositories, origin and tracking branches. Create a GitHub repository and set up SSH, upload with git push, and download or update with clone, fetch and pull.'
---

:::note[📌 Chapter overview]
Everything so far happened on your own computer. Now it's time to put the project on GitHub and turn it into a **remote repository**: you'll be able to work from another computer, collaborate with others, or even share it publicly. In this chapter you'll learn `git remote`, `git push`, `git clone`, `git fetch` and `git pull`, and set up how you sign in to GitHub.
:::

## 5-1 Remote repositories and origin

So far, every commit exists only in the `.git` folder on your computer. A **remote repository** is the same repository stored on another computer (for example, a GitHub server), with the two sides able to sync with each other.

```text
   your computer                    GitHub
 ┌──────────────────┐          ┌──────────────────┐
 │ local repository │  push →  │ remote (origin)  │
 │ (your commits)   │ ← pull   │ (everyone's)     │
 └──────────────────┘          └──────────────────┘
```

**`origin`** is the default name Git gives to "the location of the remote repository". It isn't a special feature — just an alias. It's like giving a friend with a long full name the nickname "Al". You can rename `origin` to something else, but everyone is used to `origin`.

Common commands:

| Command | What it does |
| --- | --- |
| `git remote -v` | Lists the names and URLs of your remote repositories |
| `git remote add origin <URL>` | Adds a remote location named origin |
| `git remote remove origin` | Removes the remote link (nothing on GitHub is deleted) |
| `git remote show origin` | Shows the remote's branches and tracking status |

A brand-new project has no remote yet, so `git remote -v` prints nothing. Once connected, it looks like this:

```text
origin  git@github.com:alan/git-practice.git (fetch)
origin  git@github.com:alan/git-practice.git (push)
```

Another important concept is the **tracking branch (upstream branch)**: your local `main` can remember which remote branch it corresponds to (usually `origin/main`). Once this is set, you can type `git push` or `git pull` on `main` without naming the branch.

```bash
git branch -vv
```

```text
* main 8f3c2a1 [origin/main] Add first hello file
```

The `[origin/main]` in brackets is the branch you are tracking.

:::tip[💡 Tip]
One project can be connected to several remotes at once: for example, `origin` is your fork and `upstream` is the original project (you'll use this in chapter 10). `git remote -v` shows them all at once.
:::

:::warning[⚠️ Common mistake]
`git remote remove origin` only disconnects the link between your computer and the remote — it **does not delete the repository on GitHub**. To delete a project on GitHub you have to do it in Settings on the GitHub website.
:::

:::example[📝 Example 1: Reading the output of git remote -v]
**Question**: Xiaohua types `git remote -v` and sees:

```text
origin  git@github.com:xiaohua/notes.git (fetch)
origin  git@github.com:xiaohua/notes.git (push)
```

Explain what these two lines mean.

**Steps**:

1. The first column, `origin`, is the remote's alias.
2. The URL points to the `xiaohua/notes` repository on GitHub.
3. `(fetch)` and `(push)` show that the same location is used both for fetching and for pushing.

**Answer**: The local `origin` remote points to `github.com:xiaohua/notes.git`; you can download updates from it and also push to it.
:::

:::example[📝 Example 2: What is origin?]
**Question**: Xiaoming asks, "Is `origin` the official name of GitHub's server?" Answer him.

**Steps**:

1. `origin` is simply the name you give to a remote repository.
2. Git uses `origin` by default when you add a new remote, so everyone has got into the habit of it.
3. It can be changed to any name — and you can even have several remotes.

**Answer**: No. `origin` is just a conventional alias meaning "the main remote repository".
:::

:::quiz[🧠 Quiz 5-1]
**1. Which command shows the remote repositories currently connected?**
- [x] `git remote -v`
- [ ] `git status -v`
- [ ] `git show -v`

> Explanation: `git remote -v` lists every remote's name and URL.

**2. What does `origin` mean in Git?**
- [x] The default alias for a remote repository
- [ ] A kind of branch name that cannot be changed
- [ ] The original author's account

> Explanation: `origin` is just the default remote name; you can name it yourself or add other remotes.

**3. What does `[origin/main]` in the output of `git branch -vv` mean?**
- [x] Your local main is tracking the remote origin/main branch
- [ ] This branch does not exist
- [ ] The remote has 3 commits

> Explanation: The brackets hold the upstream branch — the remote branch your local branch corresponds to.

**4. What happens if you run `git remote remove origin`?**
- [x] The link between your computer and the remote is removed; the repository on GitHub is unaffected
- [ ] The repository on GitHub is deleted
- [ ] All local commits are deleted

> Explanation: Removing a remote only deletes the local setting; to delete the project on GitHub you must do it on the website.

:::

## 5-2 Creating a GitHub account and repository

**Step one: create an account.** Go to <https://github.com> and click "Sign up". Follow the prompts to enter your email address, a password and a username, and complete verification. Your username appears in URLs and commit credits, so pick an English name you like.

**Step two: create a repository.** After signing in, click "＋" at the top right → "New repository" and fill in:

- **Repository name**: lowercase English with hyphens, for example `git-practice`.
- **Description**: one sentence describing it (can be left empty).
- **Public / Private**: public or private. Anyone can see a Public repository; a Private one is visible only to you and the collaborators you add. Either is fine for practice projects, but **never make files containing passwords, keys or private data public**.
- **Initialize this repository with**: if your computer already has commits, **do not** tick options like "Add a README file" here (otherwise the two histories will differ, and the first push will give you trouble). If the project is completely new and your computer has nothing yet, ticking is fine.

When you're done, GitHub shows a URL in one of two formats:

```text
https://github.com/your-username/git-practice.git    (HTTPS)
git@github.com:your-username/git-practice.git        (SSH)
```

**Which one?** With HTTPS, the first push asks for a username and password — but GitHub has long since **stopped accepting ordinary passwords**, so you need a "Personal Access Token (PAT)". SSH uses a pair of key files and, once set up, doesn't ask for a password again. This book recommends SSH; if you have GitHub Desktop installed, its sign-in button can also handle this for you.

**Setting up SSH (once only)**: in the terminal, type:

```bash
ssh-keygen -t ed25519 -C "your@email.com"
```

Press Enter three times (use the default path and no passphrase). Then view and copy the public key:

```bash
cat ~/.ssh/id_ed25519.pub
```

On Windows PowerShell you can also use `type $env:USERPROFILE\.ssh\id_ed25519.pub`, or open `C:\Users\your-username\.ssh\id_ed25519.pub` in Notepad. Copy the whole line that starts with `ssh-ed25519`, then go to GitHub's **Settings → SSH and GPG keys → New SSH key**, paste it and save. Finally, test it:

```bash
ssh -T git@github.com
```

If you see `Hi your-username! You've successfully authenticated...`, it worked.

:::tip[💡 Tip]
If you'd rather not touch keys or tokens at all, you can install GitHub Desktop: sign in and it handles authentication for you — pushing is a single button. This book teaches the terminal commands, but it's good to know the alternative exists.
:::

:::warning[⚠️ Common mistake]
If you tick "Add a README file" when creating the GitHub repository while your computer already has commits, the first push is rejected (`Updates were rejected`), because the remote now has a commit your computer doesn't. The fix is to run `git pull --rebase origin main` and then push, or to delete the remote repository and start again.
:::

:::example[📝 Example 1: Should I choose Public or Private?]
**Question**: Xiaomei wants to practise Git. Her project contains only practice text files, but later she may put a `.env` file containing her own account passwords in it. How should she choose between public and private, and what should she watch out for?

**Steps**:

1. Practice files can be public; but if she goes public, she **must never** commit the `.env` file.
2. Listing `.env` in `.gitignore` is the most basic protection.
3. If she isn't confident yet, choosing Private is safer.

**Answer**: She can choose Private; if she wants Public, she must first put `.env` and other secret files into `.gitignore` and make sure they were never committed.
:::

:::example[📝 Example 2: Two ways to authenticate]
**Question**: Xiaohua doesn't want to set up SSH keys; he wants to use GitHub's HTTPS URL. What does he need?

**Steps**:

1. GitHub no longer accepts an account password to authenticate a push.
2. HTTPS requires a Personal Access Token with repo permission.
3. Generate one at GitHub's Settings → Developer settings → Personal access tokens, and enter the token as the password when pushing.

**Answer**: He needs a Personal Access Token (PAT); when push asks for a password, he types the token instead of his account password.
:::

:::quiz[🧠 Quiz 5-2]
**1. When creating a GitHub repository, if your computer already has commits, which option should you NOT tick?**
- [x] Add a README file
- [ ] Repository name
- [ ] Description

> Explanation: Ticking an initialisation option adds a commit on the remote that you don't have locally, so the first push is rejected; leaving it blank or dealing with it later is simpler.

**2. When authenticating with SSH, which file do you copy to GitHub?**
- [x] The public key `id_ed25519.pub`
- [ ] The private key `id_ed25519`
- [ ] Your system password

> Explanation: The public key (`.pub`) can be pasted into GitHub; the private key (without `.pub`) must stay secret and never be given to anyone.

**3. When pushing over HTTPS, what does GitHub currently accept as the password?**
- [x] A Personal Access Token
- [ ] Your GitHub sign-in password
- [ ] The terminal's display password

> Explanation: GitHub has disabled password authentication; HTTPS requires a Personal Access Token with the right permissions.

**4. What does setting a repository to Private mean?**
- [x] Only you and the collaborators you add can see it
- [ ] Anyone can find it by searching
- [ ] You can save files without committing

> Explanation: Private limits who can access it; version control works the same way whether a repository is Public or Private.

:::

## 5-3 Pushing your local repository to GitHub: git push

Assume you already have your `git-practice` folder (with a few commits) and have created an empty `git-practice` repository on GitHub. Connect the two and push:

```bash
git remote add origin git@github.com:your-username/git-practice.git
git branch -M main
git push -u origin main
```

Line by line:

1. `git remote add origin ...`: records the GitHub URL under the name `origin`. (If that remote already exists it will say already exists; in that case use `git remote set-url origin <new URL>` to change it.)
2. `git branch -M main`: renames the current branch to `main` (capital `-M` forces the rename even if a branch with that name already exists). If your branch is already called `main`, you can skip this line.
3. `git push -u origin main`: pushes your local `main` up; `-u` means "set the upstream branch", so from then on you only need `git push` or `git pull` on this branch.

The output will look like this:

```text
Enumerating objects: 8, done.
...
To github.com:alan/git-practice.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

Refresh the GitHub page and you'll see your files and commit history.

From then on, after each new commit on `main`, just type:

```bash
git push
```

That's it. For a new branch, the first push still names it:

```bash
git push -u origin feature/greeting
```

After pushing, GitHub shows a "Compare & pull request" prompt; the next chapter introduces Pull Requests.

**What if the push is rejected?** There are three common causes:

| Message | Cause | Fix |
| --- | --- | --- |
| `rejected ... (fetch first)` | The remote has new commits you don't have locally | `git pull` first to merge, then `git push` |
| `remote contains work that you do not have` | Same as above | Same as above |
| `Permission denied (publickey)` | Your SSH key isn't set up properly | Go back and check the SSH setup in 5-2 |

:::tip[💡 Tip]
After `git push`, type `git status`: it shows `Your branch is up to date with 'origin/main'.`, meaning your computer and the remote are in sync.
:::

:::warning[⚠️ Common mistake]
**Treat push as a public action.** Once you push to a public repository, anyone can see every commit (including content you deleted later). Before pushing, use `git log` and `git status` to confirm there is no confidential data.
:::

:::example[📝 Example 1: What is `-u`?]
**Question**: Xiaofang's first push of `main` was `git push -u origin main`; the second time she typed only `git push`. Why did that work? What did `-u` do?

**Steps**:

1. `git push -u origin main` both pushes and sets local main's "upstream" to origin/main.
2. With that tracking relationship in place, `git push` on the main branch tells Git to push to origin/main.
3. So the second command doesn't need the remote or branch name.

**Answer**: `-u` sets the tracking (upstream) relationship, so that `git push` on that branch automatically pushes to origin/main.
:::

:::example[📝 Example 2: The push won't go through?]
**Question**: Xiaohua runs `git push` and sees:

```text
! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:xiaohua/git-practice.git'
```

The hint says `fetch first`. What should he do?

**Steps**:

1. This means the remote has new commits you don't have locally (for example, someone edited a file directly on the GitHub website).
2. Run `git pull` first to fetch and merge the remote's new commits.
3. Once the merge succeeds, run `git push` again.

**Answer**: `git pull` first (resolving conflicts if any), then `git push`.
:::

:::quiz[🧠 Quiz 5-3]
**1. What do you type to push local main to GitHub for the first time and set tracking?**
- [x] `git push -u origin main`
- [ ] `git pull origin main`
- [ ] `git remote add main`

> Explanation: `git push -u origin main` pushes and sets the upstream; `-u` lets you type only `git push` afterwards.

**2. What does `git remote add origin git@github.com:alan/git-practice.git` do?**
- [x] Registers that GitHub URL as the remote alias origin
- [ ] Downloads the repository from GitHub
- [ ] Makes the project public

> Explanation: This is "add a remote": it links the URL to the alias origin. Downloading uses `git clone`.

**3. When a push is rejected and the message mentions `fetch first`, the most common fix is?**
- [x] `git pull` first, then `git push`
- [ ] Delete all the files and start again
- [ ] Run `git init` and begin again

> Explanation: The remote has commits you don't have; you must pull and merge before your local commits can be pushed.

**4. What is the command to push the new branch `feature/greeting` to GitHub for the first time?**
- [x] `git push -u origin feature/greeting`
- [ ] `git switch feature/greeting`
- [ ] `git branch feature/greeting`

> Explanation: Pushing a branch to the remote uses `git push -u origin <branch-name>`.

:::

## 5-4 Fetching and updating: clone, fetch, pull

So far you've learned to push your local work up. What about the other direction — getting things from GitHub and updating your computer? There are three commands to keep straight:

| Command | What it does | Does it change your files? |
| --- | --- | --- |
| `git clone <URL>` | Copies the whole repository (including history) into a new folder | Creates a new folder |
| `git fetch` | Downloads new commits from the remote but does not merge them into the current branch | No |
| `git pull` | Fetches, then merges (or replays) the remote's new commits | Updates the working tree |

**clone: a new computer or a first download**

```bash
cd ~
git clone git@github.com:your-username/git-practice.git
cd git-practice
```

`clone` creates a folder named `git-practice` that already contains every commit, every branch and the `origin` setting, so you don't need `git init` or `git remote add`. Want a different folder name? Add it at the end: `git clone <URL> my-folder`.

**fetch: take a look at what changed remotely**

```bash
git fetch
git log --oneline HEAD..origin/main
```

`fetch` updates only the remote information (such as `origin/main`); your working tree doesn't change at all. The second line above lists the commits that the remote has but you don't yet. Once you're happy, you can run:

```bash
git merge origin/main
```

or do it all in one step with `git pull`.

**pull: fetch and merge**

```bash
git pull
```

It equals `git fetch` plus `git merge origin/main`. If your computer has no new commits, `pull` will usually be a fast-forward; if both sides have new commits, it may merge or need conflict resolution (just like chapter 4).

If you want `pull` to keep history as a clean straight line, configure it to rebase:

```bash
git pull --rebase
git config --global pull.rebase true
```

**A good habit**: run `git pull` before you start work each day, and `git push` when you finish. That way you get everyone's updates, and everyone can see your work too.

:::tip[💡 Tip]
`git fetch` is completely safe — it doesn't touch your files, so it's ideal for "let me see what's on the remote before deciding whether to merge". When you're unsure whether to `git pull`, run `git fetch` first.
:::

:::warning[⚠️ Common mistake]
`git clone` is not the same as "Download ZIP": a ZIP contains only the files, with no `.git` history, so you can't view commits or push back to GitHub. To take part in development, use `git clone`, not Download ZIP.
:::

:::example[📝 Example 1: Which command should I use?]
**Question**: Xiaomei wants to take the project on her company's GitHub to her new computer at home and carry on. Should she use `git clone`, `git fetch` or `git pull`?

**Steps**:

1. The new computer doesn't have the project yet → she needs a full download.
2. `fetch` and `pull` only work inside a folder that already contains a repository.
3. In a place with no project yet, use `git clone <URL>`.

**Answer**: `git clone <URL>` — it creates the folder and includes the full history.
:::

:::example[📝 Example 2: fetch versus pull]
**Question**: Xiaohua pushed a commit on his computer at work. Back home, he wants to see what the remote has gained without changing his files right away. Which command should he use?

**Steps**:

1. He only wants to download information without changing the working tree → `git fetch`.
2. `git log --oneline HEAD..origin/main` shows the commits that have appeared on the remote.
3. Once he's decided, he runs `git merge` or `git pull`.

**Answer**: `git fetch` first; after checking, merge with `git merge origin/main`.
:::

:::quiz[🧠 Quiz 5-4]
**1. What do you use to copy a GitHub repository in full into a new folder on your computer?**
- [x] `git clone <URL>`
- [ ] `git fetch <URL>`
- [ ] `git push <URL>`

> Explanation: `git clone` creates the new folder, downloads all the history and sets up origin.

**2. What is the crucial difference between `git fetch` and `git pull`?**
- [x] `fetch` only downloads information and leaves the working tree alone; `pull` fetches and merges
- [ ] `fetch` uploads; `pull` downloads
- [ ] They are exactly the same

> Explanation: `pull` equals `fetch` plus a merge (or rebase); `fetch` by itself never changes your files.

**3. After running `git clone <URL>`, do you still need `git init`?**
- [x] No — clone has already created the complete repository
- [ ] Yes, and twice
- [ ] Yes, otherwise you can't push

> Explanation: clone builds the whole repository (including `.git` and the remote settings) for you, so there is no need to init.

**4. What happens to your local files after `git pull`?**
- [x] New commits from the remote are merged into the current branch, and the working tree files are updated accordingly
- [ ] All your local commits disappear
- [ ] The files are only downloaded to the desktop

> Explanation: pull merges the remote's new commits into the current branch, so the files in your working tree become the latest version.
:::

:::try[🧪 Try it]
1. On GitHub, create a new repository called `git-practice` (do not tick initialisation options such as README), and set up SSH as in 5-2 if you haven't already.
2. In the `git-practice` folder, run `git remote add origin <URL>`, `git branch -M main`, `git push -u origin main`.
3. Check on the GitHub page that both the files and the commits are there.
4. Run `cd ~` to go up a level, then `git clone <URL> git-practice-copy`; open `hello.txt` inside `git-practice-copy` and look at its contents.
5. In the original folder, edit a file, commit and `git push`; then in `git-practice-copy` run `git pull` and describe what you observed.
:::

:::challenge[🔥 Challenge]
1. Edit `hello.txt` directly on the GitHub website and commit it; then on your computer run `git fetch` and `git log --oneline HEAD..origin/main` and see whether that commit appears.
2. Make different edits to the same file on both sides (commit locally on one, edit on the GitHub website on the other), try `git pull`, observe what happens, and resolve the conflict following the steps in chapter 4.
3. Use `git remote show origin` to inspect the remote's branches, and try to explain what the fields `Local ref` and `Local branch` mean.
:::

:::key[🔑 Key terms]
**Remote repository**: a repository stored on another computer or service. **origin**: the default alias for a remote repository. **`git remote -v`**: lists remotes and their URLs. **`git remote add`**: adds a remote. **Tracking branch (upstream)**: the remote branch your local branch corresponds to, such as `origin/main`. **`git push`**: sends local commits to the remote. **`git push -u`**: pushes and sets the tracking relationship. **`git clone`**: copies a remote repository in full. **`git fetch`**: downloads remote updates without merging. **`git pull`**: fetch plus merge. **SSH key**: a public/private key pair used for passwordless authentication. **Personal Access Token**: a personal token used to authenticate over HTTPS.
:::

:::exam[🏆 Chapter 5 test]
**1. Which command shows the URL of a remote repository?**
- [x] `git remote -v`
- [ ] `git push -v`
- [ ] `git branch -v`

> Explanation: `git remote -v` lists each remote's name and its fetch/push URLs.

**2. What should you use to send new local commits to GitHub?**
- [x] `git push`
- [ ] `git pull`
- [ ] `git clone`

> Explanation: `push` sends local commits to the remote; `pull` and `clone` are download-style commands.

**3. What does the `-u` in `git push -u origin main` do?**
- [x] Sets local main to track origin/main, so you can use `git push` afterwards
- [ ] Deletes the remote branch
- [ ] Makes the project Public

> Explanation: `-u` (upstream) creates the tracking relationship, letting later push/pull commands omit the remote and branch name.

**4. A repository already exists on GitHub and you want its contents in a new folder. Which command is correct?**
- [x] `git clone <URL>`
- [ ] `git init`
- [ ] `git push <URL>`

> Explanation: `git clone` creates the new folder and copies the full history and remote settings.

**5. What is special about `git fetch`?**
- [x] It downloads new commits from the remote but does not change your working tree
- [ ] It uploads your local commits
- [ ] It deletes the current branch

> Explanation: fetch only updates the remote-tracking information; to merge you have to run merge, or use pull directly.

**6. Which description of what `git pull` is made of is most accurate?**
- [x] `fetch` plus a merge (or rebase)
- [ ] `push` only
- [ ] `clone` plus `init`

> Explanation: pull first fetches the remote's updates and then merges them into the current branch.

**7. When creating a GitHub repository, if your computer already has commits, what should you not tick?**
- [x] Add a README file
- [ ] Repository name
- [ ] Private

> Explanation: Ticking it adds a commit on the remote that you don't have; the first push must merge before it can succeed.

**8. When pushing over HTTPS, what does GitHub currently ask for as the "password"?**
- [x] A Personal Access Token
- [ ] Your computer's login password
- [ ] Your GitHub sign-in password

> Explanation: GitHub has disabled password authentication; you need a personal access token with repo permission.

**9. What is the most likely cause of `Permission denied (publickey)` when pushing?**
- [x] Your SSH key hasn't been added to GitHub, or wasn't generated correctly
- [ ] Your computer has no terminal installed
- [ ] The project folder name is wrong

> Explanation: This means GitHub doesn't recognise your SSH key; check that the public key was pasted into GitHub and test with `ssh -T git@github.com`.

**10. In a GitHub repository, what does a Public repo mean?**
- [x] Everyone can see the files and history inside
- [ ] Only you can see it
- [ ] Anyone can change your branches without permission

> Explanation: A Public repository is readable by everyone; changing it still requires permission or a fork and Pull Request.
:::
