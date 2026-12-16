---
title: '第一個 Git 專案：init、status、add 與 commit'
order: 2
level: 2
minutes: 24
summary: '在終端機裡建立練習資料夾，認識工作區、暫存區與儲存庫，完成 git init、git status、git add、git commit，並用 git log 查看你自己的第一個提交。'
---

:::note[📌 本章重點]
上一章把工具準備好了。這一章要在終端機裡建立一個練習資料夾，實際做出你的第一個 Git 儲存庫：先 `git init`，再 `git add`，最後 `git commit`。學完這章，你就能用版本控制保存任何文字檔的修改。
:::

## 2-1 準備專案資料夾：用終端機移動與建立資料夾

使用 Git 之前，先要會用終端機在資料夾之間移動。你只需要四個指令：

| 目的 | macOS／Linux | Windows（PowerShell） |
| --- | --- | --- |
| 顯示目前位置 | `pwd` | `pwd` |
| 列出目前資料夾的內容 | `ls` | `ls`（或 `dir`） |
| 進入某個資料夾 | `cd 資料夾名稱` | `cd 資料夾名稱` |
| 回到上一層 | `cd ..` | `cd ..` |

另外還有幾個常用的指令：`cd ~` 回到家目錄；`cd -` 回到剛剛所在的資料夾（PowerShell 要用 `cd -` 也可以）；`mkdir 名稱` 建立新資料夾。

現在照著做，建立一個專門用來練習的資料夾：

```bash
cd ~
mkdir git-practice
cd git-practice
pwd
```

第一個 `cd ~` 先回到家目錄，接著建立 `git-practice` 並進入。`pwd` 的輸出應該會像這樣：

```text
C:\Users\alan\git-practice
```

（在 macOS 上會是 `/Users/alan/git-practice`，Linux 上會是 `/home/alan/git-practice`。）

**路徑**就是檔案或資料夾的位置。有兩種寫法：

- **絕對路徑**：從磁碟最上層寫起，例如 `C:\Users\alan\git-practice` 或 `/Users/alan/git-practice`。
- **相對路徑**：從目前位置寫起，例如 `..` 代表上一層、`. ` 代表目前這一層、`docs/report.md` 代表目前位置下的 `docs` 資料夾裡的檔案。

如果路徑或檔名包含**空格**，要用引號包起來，例如 `cd "My Documents"`。這是很常見的錯誤來源：沒有加引號時，終端機會把空格當成「下一個參數」的開始。

接著，在這個資料夾裡建立一個文字檔 `hello.txt`。最簡單的方式是用你熟悉的編輯器：Windows 可以用記事本，macOS 可以用「文字編輯」，或安裝 VS Code 後輸入 `code .` 用圖形介面建立檔案。內容先寫這一行：

```text
Hello, Git!
```

存檔時若可以選擇編碼，請選 **UTF-8**，避免中文變成亂碼。

:::tip[💡 小技巧]
在終端機輸入 `code .`（先安裝 VS Code），會用 VS Code 開啟目前資料夾。VS Code 側邊欄的「原始碼控制」圖示會顯示 Git 狀態，後面章節會介紹它對應到哪些指令。
:::

:::warning[⚠️ 常見錯誤]
`mkdir` 與 `cd` 中間必須有一個空格。打成 `cdgit-practice` 會被當成一個不存在的指令。另外，檔名與資料夾名稱的英文大小寫在 macOS 與 Windows 通常不分、在 Linux 會分，建議一律使用小寫英文與連字號（如 `my-notes`）。
:::

:::example[📝 例題 1：我現在在哪裡？]
**題目**：小明在終端機依序輸入以下指令，最後一行 `pwd` 會顯示什麼？

```bash
cd ~
mkdir practice
cd practice
mkdir notes
cd notes
cd ..
pwd
```

**步驟**：

1. `cd ~` → 回到家目錄（假設是 `/Users/ming`）。
2. `mkdir practice`、`cd practice` → 進入 `/Users/ming/practice`。
3. `mkdir notes`、`cd notes` → 在 `/Users/ming/practice/notes`。
4. `cd ..` → 回到上一層，也就是 `/Users/ming/practice`。
5. 所以 `pwd` 顯示的是 `practice` 這一層。

**解答**：`/Users/ming/practice`（Windows 上則是 `C:\Users\ming\practice`）。
:::

:::example[📝 例題 2：路徑有空格的困擾]
**題目**：小美想把檔案從 `C:\Users\mei\My Notes` 移動到專案裡，但輸入 `cd C:\Users\mei\My Notes` 時出現錯誤。為什麼？

**步驟**：

1. 路徑中有一個空格，終端機會把 `Notes` 當成另一個獨立參數。
2. 要讓終端機知道整個是同一段路徑，需要用引號包起來。
3. 改成 `cd "C:\Users\mei\My Notes"` 即可。

**解答**：路徑含有空格，要用雙引號包起來。建議之後建立練習資料夾時避免使用空格。
:::

:::quiz[🧠 小測 2-1]
**1. 下列哪一個指令可以在目前位置建立新資料夾 `git-practice`？**
- [x] `mkdir git-practice`
- [ ] `cd git-practice`
- [ ] `pwd git-practice`

> 解析：`mkdir` 是 make directory 的縮寫，用來建立資料夾；`cd` 是進入資料夾，`pwd` 是顯示位置。

**2. `cd ..` 的作用是什麼？**
- [x] 回到上一層資料夾
- [ ] 回到家目錄
- [ ] 刪除目前資料夾

> 解析：`..` 代表上一層，所以 `cd ..` 會往上移動一層；家目錄的簡寫是 `~`。

**3. 若資料夾名稱是 `My Documents`，要怎麼進入它？**
- [x] `cd "My Documents"`
- [ ] `cd My Documents`
- [ ] `cd My( Documents )`

> 解析：名稱含有空格時要以引號包住，否則終端機會把它拆成兩個參數。

**4. 要查看目前所在位置，應該輸入？**
- [x] `pwd`
- [ ] `ls`
- [ ] `mkdir`

> 解析：`pwd` 會顯示目前的完整路徑；`ls` 只列出資料夾內容。

:::

## 2-2 Git 的三個區域：工作區、暫存區、儲存庫

Git 的操作都繞著三個地方進行：

```text
   ┌──────────┐  git add   ┌──────────┐  git commit  ┌──────────┐
   │ 工作區    │ ─────────▶ │ 暫存區    │ ───────────▶ │ 儲存庫    │
   │ 你改的檔案 │            │ staging  │              │ .git 裡的  │
   │          │ ◀───────── │ area     │              │ 歷史紀錄   │
   └──────────┘ git restore └──────────┘              └──────────┘
```

- **工作區（working directory）**：你在資料夾裡看到、正在編輯的檔案。
- **暫存區（staging area，也稱 index）**：已經決定「要放進下一次 commit」的內容，是一個「準備送出的清單」。
- **儲存庫（repository）**：已經保存的歷史，放在隱藏資料夾 `.git` 裡。

為什麼要多一個「暫存區」？因為現實中的修改常常不只一件事。你可以今天改了三分之一的報告，只想把「修改標題」這部分先提交，剩下的繼續改：只要把要的檔案 `git add` 進暫存區，其他的留在工作區，就可以組成一個乾淨、說得清楚的 commit。

檔案在 Git 眼裡有四種狀態：

| 狀態 | 意思 | 如何判斷 |
| --- | --- | --- |
| 未追蹤（untracked） | 新檔案，Git 還沒開始管它 | `git status` 顯示 `Untracked files` |
| 已修改（modified） | 已追蹤的檔案被改了，還沒放進暫存區 | `git status` 顯示 `Changes not staged` |
| 已暫存（staged） | 修改已放進暫存區，準備 commit | `git status` 顯示 `Changes to be committed` |
| 未修改（unmodified） | 和最新 commit 一樣 | `git status` 說 `working tree clean` |

可以這樣記：**新、改、備、好**——新檔案是 untracked；改過是 modified；放進暫存區是 staged；和最新版相同就是 clean。

:::tip[💡 小技巧]
`git status` 是 Git 的「儀表板」，不知道現在該做什麼時，先打 `git status`，它常會直接告訴你下一步（例如它會建議 `git add` 或 `git restore`）。
:::

:::warning[⚠️ 常見錯誤]
很多人一改完檔案就直接 `git commit`，結果出現「nothing to commit」或被提交的內容和想像不同。**commit 只會送出暫存區裡的內容**，所以要變成「改檔案 → `git add` → `git commit`」的習慣。
:::

:::example[📝 例題 1：這是哪一種狀態？]
**題目**：小華在專案裡新增了一個 `todo.txt`，還沒輸入任何 Git 指令。它屬於哪一種狀態？

**步驟**：

1. 這個檔案是全新建立的，Git 還沒有記錄過它。
2. 尚未 `git add`，所以不在暫存區。
3. `git status` 會把它列在 `Untracked files` 底下。

**解答**：未追蹤（untracked）。
:::

:::example[📝 例題 2：只提交一部分？]
**題目**：小美今天改了 `index.html` 與 `notes.txt`，但她只想先提交 `index.html` 的修改，`notes.txt` 留到明天。她應該怎麼做？

**步驟**：

1. 用 `git add index.html` 只把 index.html 放進暫存區。
2. `notes.txt` 仍留在工作區（modified），不會被這次 commit 帶進去。
3. 執行 `git commit -m "..."`，就只有 `index.html` 被留下紀錄。

**解答**：只 `git add index.html`，再 `git commit`；不要使用 `git add .`，否則兩個檔案都會被放進暫存區。
:::

:::quiz[🧠 小測 2-2]
**1. 虛線圖中，修改的內容要先經過哪個指令才會進入暫存區？**
- [x] `git add`
- [ ] `git commit`
- [ ] `git init`

> 解析：`git add` 把工作區的修改放進暫存區；`git commit` 則是把暫存區的內容存進儲存庫。

**2. 「暫存區（staging area）」的主要用途是什麼？**
- [x] 挑選接下來要一起提交的修改
- [ ] 永久備份電腦裡的所有檔案
- [ ] 把檔案上傳到網路

> 解析：暫存區讓你決定「這次 commit 要包含哪些修改」，可以做到只提交一部分。

**3. 已經 `git add` 但還沒 commit 的修改，`git status` 會顯示在哪一類？**
- [x] Changes to be committed
- [ ] Untracked files
- [ ] Nothing to commit

> 解析：已暫存的修改會列在 `Changes to be committed`；尚在工作區的是 `Changes not staged`。

**4. 已追蹤的檔案被修改、但還沒加進暫存區，是什麼狀態？**
- [x] modified
- [ ] untracked
- [ ] unmodified

> 解析：這是 `modified` 狀態：Git 知道這個檔案，但修改尚未被暫存。

:::

## 2-3 git init 與 git status

確認你在練習資料夾（`pwd` 顯示結尾是 `git-practice`）之後，輸入：

```bash
git init
```

終端機會顯示類似：

```text
Initialized empty Git repository in /Users/alan/git-practice/.git/
```

這一行表示 Git 已經在目前資料夾建立了一個**儲存庫**。它其實是在裡面多了一個隱藏的 `.git` 資料夾，所有版本歷史都放在裡面。可以用 `ls -a`（macOS／Linux）或 `dir /a`（Windows 命令提示字元）看到 `.git` 這個名稱。

**注意：不要手動修改 `.git` 資料夾裡的東西。** 那裡是 Git 的「心臟」；刪除它，就會失去這個專案全部的版本歷史。

接下來看狀態：

```bash
git status
```

因為剛剛建立了 `hello.txt` 檔案，輸出會像這樣：

```text
On branch main

No commits yet

Untracked files:
  (use "git add <file>..." to include in what will be committed)
        hello.txt

nothing added to commit but untracked files present
```

逐行解讀：

- `On branch main`：目前在 `main` 分支上。
- `No commits yet`：這個儲存庫還沒有任何 commit。
- `Untracked files`：`hello.txt` 還沒被 Git 追蹤。
- 最後一行：目前暫存區沒有東西，但有未追蹤的檔案。

如果你在錯誤的位置執行了 `git init`（例如不小心在家目錄），怎麼辦？只要刪掉那個資料夾裡的 `.git` 即可（Windows 用 `dir /a` 確認、macOS／Linux 用 `ls -a`）。不過刪除指令 `rm -rf .git` 很危險，一定要先用 `pwd` 確認自己就在那個資料夾裡。

:::tip[💡 小技巧]
`git init` 只需要在每個專案做一次。如果你想把專案裡原本就有的檔案交給 Git 管理（例如已經寫好的報告資料夾），一樣是在那個資料夾執行 `git init`，然後 `git add` 全部檔案，再 commit 一次。
:::

:::warning[⚠️ 常見錯誤]
**不要在桌面、家目錄、磁碟根目錄（`C:\`、`/`）執行 `git init`。** 這會讓整個家目錄的所有檔案都被同一個 Git 儲存庫管理，又慢又亂。請養成「先 `pwd` 或 `cd` 到專案資料夾，再 `git init`」的習慣。
:::

:::example[📝 例題 1：讀懂 git status 的輸出]
**題目**：大華執行 `git status` 後看到：

```text
On branch main
Changes to be committed:
  (use "git restore --staged <file>..." to unstage)
        modified:   report.md
```

請說明這代表什麼意思。

**步驟**：

1. `On branch main` → 目前在 main 分支。
2. `Changes to be committed` → 有修改已放進暫存區。
3. `modified: report.md` → 被暫存的檔案是 `report.md`，狀態是「修改」。

**解答**：`report.md` 的修改已被 `git add` 放進暫存區，正準備送進下一次 commit。
:::

:::example[📝 例題 2：是不是儲存庫？]
**題目**：小美在某個資料夾輸入 `git status`，卻看到「fatal: not a git repository (or any of the parent directories): .git」。原因可能是什麼？

**步驟**：

1. 錯誤訊息說「不是一個 Git 儲存庫」。
2. 常見原因：這個資料夾沒有執行過 `git init`，或者目前位置在儲存庫的上一層或外面。
3. 解法：用 `pwd` 確認位置，切換到專案資料夾；若是新專案，先執行 `git init`。

**解答**：目前資料夾（以及它的上層）沒有 `.git` 儲存庫。請 `cd` 到專案資料夾，或先執行 `git init`。
:::

:::quiz[🧠 小測 2-3]
**1. `git init` 實際上做了什麼？**
- [x] 在目前資料夾建立 `.git` 隱藏資料夾，開始管理版本歷史
- [ ] 把所有檔案上傳到 GitHub
- [ ] 刪除資料夾裡的所有檔案

> 解析：`git init` 只在目前資料夾建立儲存庫的資料結構（`.git` 資料夾），並不會上傳或刪除檔案。

**2. 執行 `git init` 之後，`hello.txt` 的狀態是？**
- [x] Untracked（未追蹤）
- [ ] staged（已暫存）
- [ ] clean（已提交）

> 解析：新建立檔案還沒被 `git add`，所以是未追蹤狀態，會列在 `Untracked files`。

**3. 看到「fatal: not a git repository」，最常見的原因是？**
- [x] 目前位置不在任何 Git 儲存庫裡
- [ ] 電腦沒有安裝終端機
- [ ] 網路斷線

> 解析：這表示目前資料夾與上層都沒有 `.git`；請確認位置或執行 `git init`。

**4. 下列哪個做法「不建議」？**
- [x] 在家目錄（`~`）執行 `git init`
- [ ] 在專案資料夾執行 `git init`
- [ ] 用 `pwd` 確認位置後再 `git init`

> 解析：在家目錄初始化會把整個家目錄都納入版本控制，運作混亂又緩慢；只在專案資料夾內執行。

:::

## 2-4 git add 與第一個 commit

現在讓 Git 開始追蹤 `hello.txt`，並做出第一個提交：

```bash
git add hello.txt
git status
```

`git status` 會顯示：

```text
On branch main

No commits yet

Changes to be committed:
  (use "git rm --cached <file>..." to unstage)
        new file:   hello.txt
```

`hello.txt` 已經在暫存區了。接著：

```bash
git commit -m "Add first hello file"
```

你會看到類似下面的輸出：

```text
[main (root-commit) 8f3c2a1] Add first hello file
 1 file changed, 1 insertion(+)
 create mode 100644 hello.txt
```

拆開看：

- `[main (root-commit) 8f3c2a1]`：分支是 `main`、這是第一個提交（root-commit）、提交的短 hash 是 `8f3c2a1`。
- `Add first hello file`：我們在 `-m` 後面寫的訊息。
- `1 file changed, 1 insertion(+)`：這次提交包含 1 個檔案，新增 1 行。
- `create mode 100644 hello.txt`：建立了一個檔案。

**commit 訊息怎麼寫？** 它是給「未來的自己與隊友」看的，可以用三句口訣：

1. **用祈使句**：像是「加了什麼／改了什麼」，例如 `Add README file`、`Fix login bug`。
2. **一行說清楚**：50 個字元內，重點放在動詞開頭。
3. **說明原因更好**：在標題下方空一行，可以補上「為什麼」，例如：

```text
Fix typo in chapter title

The title said “Git 入門” but should be “版本控制與 Git”.
```

避免寫「update」、「改一下」、「asdf」這類看不出內容的訊息。

要查看剛剛留下的歷史：

```bash
git log
```

會顯示 commit hash、作者、日期與訊息。若想一眼看完整個歷史，用 `--oneline`：

```bash
git log --oneline
```

```text
8f3c2a1 (HEAD -> main) Add first hello file
```

其中 `HEAD -> main` 表示目前的位置（HEAD）在 `main` 分支的最新提交上。想看某一個 commit 到底改了什麼，用 `git show`：

```bash
git show 8f3c2a1
```

`git add` 也可以一次加入多個檔案，例如 `git add hello.txt README.md`。`git add .` 會加入「目前資料夾及其子資料夾」裡所有檔案（包含新檔案）。這個指令很方便，但要先看過 `git status`，確定沒有把不該提交的檔案（例如含有密碼的設定檔）放進去。

:::tip[💡 小技巧]
commit 的 hash（像 `8f3c2a1`）只要前 7 碼通常就有效，不需要輸入完整的一長串。本書示範出現的 hash 都是示意，實際值會和你的不同。
:::

:::warning[⚠️ 常見錯誤]
在 Windows 的舊版命令提示字元中執行 `git commit -m "中文訊息"` 若出現亂碼，請改用 Windows 終端機（PowerShell）或把終端機編碼設為 UTF-8。另外，`git commit` 沒有加 `-m` 時會打開編輯器讓你輸入訊息；若不知道怎麼操作編輯器，就先加上 `-m`。
:::

:::example[📝 例題 1：解讀 commit 的輸出]
**題目**：小華執行 commit 後看到：

```text
[main 1b2c3d4] Add chapter one notes
 2 files changed, 15 insertions(+), 3 deletions(-)
```

請問這次提交了幾個檔案？代表什麼？

**步驟**：

1. `[main 1b2c3d4]` 是分支與短 hash。
2. `Add chapter one notes` 是 commit 訊息。
3. `2 files changed` 表示 2 個檔案有變更；`15 insertions(+), 3 deletions(-)` 表示總共新增 15 行、刪除 3 行。

**解答**：提交了 2 個檔案，合計新增 15 行、刪除 3 行。
:::

:::example[📝 例題 2：哪個 commit 訊息比較好？]
**題目**：以下四個訊息，哪一個最能說明修改內容？

- A. `update`
- B. `Fix typo in README title`
- C. `修改`
- D. `一些東西`

**步驟**：

1. 好的訊息要能讓沒看過程式碼的人知道發生什麼事。
2. A、C、D 都看不出改了什麼。
3. B 用祈使句開頭，說明了改了哪個檔案的什麼地方。

**解答**：B。它明確指出「修正 README 標題的錯字」。
:::

:::quiz[🧠 小測 2-4]
**1. 把 `hello.txt` 放進暫存區的指令是？**
- [x] `git add hello.txt`
- [ ] `git commit hello.txt`
- [ ] `git status hello.txt`

> 解析：`git add` 把檔案的修改或新檔案放進暫存區；`git commit` 是之後才執行的動作。

**2. 執行 `git commit -m "Add first hello file"` 的作用是？**
- [x] 把暫存區的內容存成一個新的提交，訊息是 Add first hello file
- [ ] 把檔案傳到 GitHub
- [ ] 刪除之前的提交

> 解析：`-m` 後面接的就是 commit 訊息；commit 會把暫存區內容寫入本機的儲存庫。

**3. 下列哪一個 commit 訊息最令人一看就懂？**
- [x] `Fix typo in chapter 1 title`
- [ ] `update`
- [ ] `更改`

> 解析：好的 commit 訊息用動詞開頭、說明改了什麼；模糊的 update 或「更改」沒說出重點。

**4. `git log --oneline` 的輸出會有什麼？**
- [x] 每個 commit 一行，包含短 hash 和訊息
- [ ] 所有檔案的內容
- [ ] 網站的搜尋結果

> 解析：`--oneline` 把每個 commit 精簡成一行（hash 與訊息），適合快速看歷史。

:::

:::try[🧪 試試看]
在練習資料夾裡完成以下步驟：

1. 用編輯器把 `hello.txt` 的內容改成 `Hello, Git again!`，存檔。
2. 輸入 `git status`，觀察它顯示 `modified: hello.txt`。
3. 輸入 `git add hello.txt`，再輸入 `git commit -m "Update greeting message"`。
4. 輸入 `git log --oneline`，確認現在有兩個 commit。
5. 再用 `git status` 確認顯示 `nothing to commit, working tree clean`。
:::

:::challenge[🔥 挑戰題]
1. 在 `git-practice` 裡再建立兩個檔案 `notes.txt` 與 `todo.txt`，先用 `git add notes.txt` 只暫存一個，再用 `git status` 觀察兩個檔案的狀態有何不同。
2. 寫一個 commit 訊息，包含標題與「為什麼」的說明（兩行之間空一行），然後用 `git log` 查看它顯示的樣子。
3. 想一想：如果 `git add .` 不小心把一個含有個人資料的檔案放進了暫存區，但還沒 commit，要用什麼指令把它移出暫存區？（第 3 章會學到。）
:::

:::key[🔑 名詞卡]
**工作區（working directory）**：你正在編輯的檔案所在的地方。**暫存區（staging area）**：準備好要放入下一次 commit 的清單。**儲存庫（repository）**：儲存提交歷史的地方，位於隱藏的 `.git` 資料夾。**`git init`**：在目前資料夾建立儲存庫。**`git status`**：顯示工作區與暫存區的狀態。**`git add`**：把修改放進暫存區。**`git commit`**：把暫存區的內容存成一次提交。**commit 訊息**：這是一次提交的說明文字。**root-commit**：儲存庫的第一個提交。**hash**：提交的唯一識別碼，前幾碼就足夠辨認。**`git log`**：列出提交歷史。**`git show`**：顯示某個提交的詳細內容。**`HEAD`**：目前所在的位置。
:::

:::exam[🏆 大測：第 2 章]
**1. 在專案資料夾中執行 `git init` 後，會多出什麼？**
- [x] 一個隱藏的 `.git` 資料夾
- [ ] 一個 `README.md` 檔案
- [ ] 一個 GitHub 帳號

> 解析：`git init` 會建立 `.git` 資料夾，所有版本歷史都存在裡面。

**2. 想把 `report.md` 的修改放進暫存區，應輸入哪一個指令？**
- [x] `git add report.md`
- [ ] `git commit report.md`
- [ ] `git log report.md`

> 解析：`git add` 負責把修改放進暫存區；`git commit` 之後才把暫存區存成提交。

**3. 新增但從未 `git add` 過的檔案，在 `git status` 中顯示為？**
- [x] Untracked files
- [ ] Changes to be committed
- [ ] nothing to commit

> 解析：未追蹤的檔案會列在 `Untracked files` 底下。

**4. 下列哪一組順序是建立一個提交的正確流程？**
- [x] `git init` → `git add` → `git commit`
- [ ] `git commit` → `git init` → `git add`
- [ ] `git push` → `git commit` → `git add`

> 解析：先建立儲存庫，再把內容放進暫存區，最後才提交；`git push` 是上傳到遠端，之後才學。

**5. commit 訊息的最佳寫法原則是？**
- [x] 用祈使句簡潔說明改了什麼，必要時再補上原因
- [ ] 越短越好，寫一個字就可以
- [ ] 寫上今天的日期就好

> 解析：祈使句、簡潔、說清楚是 commit 訊息的三個原則；日期 Git 會自動記錄。

**6. 執行 `git commit` 時若只寫 `git commit`（沒有 `-m`）會怎樣？**
- [x] 會開啟編輯器讓你輸入 commit 訊息
- [ ] 會自動刪掉未儲存的檔案
- [ ] 會直接上傳到 GitHub

> 解析：沒有 `-m` 時 Git 會打開編輯器請你輸入訊息；不熟悉編輯器就先使用 `-m`。

**7. `git log --oneline` 最適合用來做什麼？**
- [x] 快速看一下整個提交歷史
- [ ] 編輯檔案內容
- [ ] 安裝 Git

> 解析：`--oneline` 把每次 commit 壓縮成一行，方便快速整覽歷史。

**8. 在錯誤的位置（例如家目錄）執行了 `git init`，要如何取消？**
- [x] 確認位置後，刪除該資料夾裡的 `.git` 資料夾
- [ ] 重新開機
- [ ] 執行 `git commit`

> 解析：`.git` 資料夾就是儲存庫本身；移除它就能取消這個儲存庫（但要先用 `pwd` 確認位置，避免刪錯）。

**9. 關於暫存區的敘述，下列哪項正確？**
- [x] 可以只把部分檔案的修改放進暫存區，決定這次 commit 包含哪些變更
- [ ] 暫存區會自動把檔案上傳到 GitHub
- [ ] 暫存區裡的檔案會被永久刪除

> 解析：暫存區讓你可以挑選這次要提交的修改，是 Git 的重要設計。

**10. 剛建立好的新儲存庫，第一次 commit 的輸出中會出現什麼字樣？**
- [x] `root-commit`
- [ ] `merge conflict`
- [ ] `remote origin`

> 解析：第一個 commit 沒有父層，所以 Git 標示為 `(root-commit)`。

**11. 執行 `git status` 顯示 `nothing to commit, working tree clean` 代表？**
- [x] 工作區與最新提交完全一致，沒有待提交的修改
- [ ] 儲存庫被刪除了
- [ ] 檔案全部遺失

> 解析：`working tree clean` 表示目前沒有任何未記錄的修改，這是正常且安心的狀態。
:::
