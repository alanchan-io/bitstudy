---
title: '連上 GitHub：遠端儲存庫的 push、pull 與 clone'
order: 5
level: 2
minutes: 25
summary: '理解本機與遠端儲存庫、origin 與追蹤分支；建立 GitHub 儲存庫並設定 SSH，用 git push 上傳、用 clone、fetch、pull 下載與更新。'
---

:::note[📌 本章重點]
前面的章節都在自己的電腦上操作。現在要把專案放到 GitHub，讓它成為「遠端儲存庫」：換一台電腦、和別人合作、甚至公開分享都不成問題。本章會學會 `git remote`、`git push`、`git clone`、`git fetch` 與 `git pull`，也會設定 GitHub 的登入方式。
:::

## 5-1 遠端儲存庫與 origin

到目前為止，所有 commit 都只存在你電腦裡的 `.git` 資料夾。**遠端儲存庫（remote repository）** 是放在另一台電腦（例如 GitHub 的伺服器）上的同一個儲存庫，兩邊可以互相同步。

```text
   你的電腦                         GitHub
 ┌──────────────────┐          ┌──────────────────┐
 │ 本機儲存庫         │  push →  │ 遠端儲存庫（origin）│
 │ (你的 commits)    │ ← pull   │ (大家的 commits)   │
 └──────────────────┘          └──────────────────┘
```

**`origin`** 是 Git 幫「遠端儲存庫的位置」取的預設名字。它不是特殊功能，只是一個別名——就像朋友的本名很長，你幫他取了個「阿明」。你也可以把 `origin` 改成別的，但大家都習慣用 `origin`。

常用指令：

| 指令 | 作用 |
| --- | --- |
| `git remote -v` | 列出遠端儲存庫的名稱與網址 |
| `git remote add origin <網址>` | 新增一個遠端位置，叫做 origin |
| `git remote remove origin` | 移除遠端連結（不會刪掉 GitHub 上的東西） |
| `git remote show origin` | 顯示遠端的分支與追蹤狀況 |

剛建立的專案還沒有任何遠端，所以 `git remote -v` 會沒有任何輸出。連上之後則會像這樣：

```text
origin  git@github.com:alan/git-practice.git (fetch)
origin  git@github.com:alan/git-practice.git (push)
```

另外一個重要概念是**追蹤分支（upstream branch）**：本機的 `main` 可以記住「它對應到遠端的哪個分支」（通常是 `origin/main`）。設定之後，你在 `main` 上輸入 `git push` 或 `git pull` 就不必再寫分支名稱。

```bash
git branch -vv
```

```text
* main 8f3c2a1 [origin/main] Add first hello file
```

括號裡的 `[origin/main]` 就是追蹤目標。

:::tip[💡 小技巧]
一個專案可以同時連到多個遠端，例如 `origin` 是你的 fork、`upstream` 是原始專案（第 10 章會用到）。用 `git remote -v` 就能一次看到全部。
:::

:::warning[⚠️ 常見錯誤]
`git remote remove origin` 只是中斷「本機與遠端」的連結，**不會刪掉 GitHub 上的儲存庫**。要刪除 GitHub 上的專案，必須在 GitHub 網站的 Settings 裡操作。
:::

:::example[📝 例題 1：讀懂 git remote -v 的輸出]
**題目**：小華輸入 `git remote -v`，看到：

```text
origin  git@github.com:xiaohua/notes.git (fetch)
origin  git@github.com:xiaohua/notes.git (push)
```

請說明這兩行代表什麼。

**步驟**：

1. 第一欄 `origin` 是遠端的別名。
2. 網址指向 GitHub 上 `xiaohua/notes` 這個儲存庫。
3. `(fetch)` 與 `(push)` 表示同一位置同時用於抓取（fetch）與推送（push）。

**解答**：本機的 `origin` 遠端指向 `github.com:xiaohua/notes.git`，可以從那裡下載更新，也可以推上去。
:::

:::example[📝 例題 2：origin 是什麼？]
**題目**：小明問：「`origin` 是 GitHub 的官方伺服器名稱嗎？」請回答他。

**步驟**：

1. `origin` 只是你幫遠端儲存庫取的名字。
2. Git 預設會用 `origin` 當新增遠端的名稱，所以大家習慣用它。
3. 它可以改成任何名稱，而你甚至可能有多個遠端。

**解答**：不是。`origin` 只是一個慣例上的別名，代表「主要的那個遠端儲存庫」。
:::

:::quiz[🧠 小測 5-1]
**1. 下列哪一個指令可以查看目前連結的遠端儲存庫？**
- [x] `git remote -v`
- [ ] `git status -v`
- [ ] `git show -v`

> 解析：`git remote -v` 會列出所有遠端的名稱與網址。

**2. `origin` 在 Git 中代表什麼？**
- [x] 遠端儲存庫的預設別名
- [ ] 一種分支的名字，不能更換
- [ ] 原始作者的帳號

> 解析：`origin` 只是預設的遠端名稱；你可以自己命名，或加上其他遠端。

**3. `git branch -vv` 輸出中的 `[origin/main]` 代表什麼？**
- [x] 本機的 main 追蹤遠端的 origin/main 分支
- [ ] 這個分支不存在
- [ ] 遠端有 3 個 commit

> 解析：中括號裡是上游（upstream）分支，表示本機分支對應到的遠端分支。

**4. 執行 `git remote remove origin` 會發生什麼事？**
- [x] 中斷本機與遠端的連結，GitHub 上的儲存庫不受影響
- [ ] 把 GitHub 上的儲存庫刪除
- [ ] 刪掉本機所有的 commit

> 解析：移除遠端只是刪掉本機的遠端設定；要刪 GitHub 上的專案必須到網站操作。

:::

## 5-2 建立 GitHub 帳號與儲存庫

**第一步：建立帳號。** 到 <https://github.com> 點選「Sign up」，依指示填寫電子郵件、密碼與使用者名稱（username），並完成驗證。使用者名稱會出現在網址與 commit 署名裡，請挑一個你喜歡的英文名稱。

**第二步：建立儲存庫。** 登入後點右上角的「＋」→「New repository」，填寫：

- **Repository name**：英文小寫、連字號，例如 `git-practice`。
- **Description**：一句話說明（可留空）。
- **Public／Private**：公開或私人。公開（Public）任何人都能看到；私人（Private）只有你和你加的協作者能看到。練習用的專案選哪個都可以，但**不要公開含有密碼、金鑰或私人資料的檔案**。
- **Initialize this repository with**：如果本機已經有 commit，這裡**不要**勾選「Add a README file」等選項（否則兩邊的歷史會不同，第一次 push 時會遇到麻煩）。若是全新、本機沒有東西，勾選也可以。

建立完成後，GitHub 會顯示一個網址，格式有兩種：

```text
https://github.com/你的帳號/git-practice.git    （HTTPS）
git@github.com:你的帳號/git-practice.git        （SSH）
```

**選哪一種？** HTTPS 第一次 push 時會要求你輸入使用者名稱與密碼——但 GitHub 早就**不接受一般密碼**，必須使用「個人存取權杖（Personal Access Token，PAT）」。SSH 則是用一組金鑰檔，設定一次之後不用再輸入密碼。本書建議使用 SSH；若你裝了 GitHub Desktop，也可以透過它的登入按鈕自動處理。

**設定 SSH（一次就好）**：在終端機輸入：

```bash
ssh-keygen -t ed25519 -C "你的@email.com"
```

連續按三次 Enter（使用預設的路徑與不設密語）。接著查看並複製公開金鑰的內容：

```bash
cat ~/.ssh/id_ed25519.pub
```

Windows PowerShell 也可以用 `type $env:USERPROFILE\.ssh\id_ed25519.pub`，或直接用記事本開啟 `C:\Users\你的帳號\.ssh\id_ed25519.pub`。複製以 `ssh-ed25519` 開頭的那一整行，到 GitHub 的 **Settings → SSH and GPG keys → New SSH key**，貼上並儲存。最後測試：

```bash
ssh -T git@github.com
```

出現 `Hi 你的帳號! You've successfully authenticated...` 就成功了。

:::tip[💡 小技巧]
如果你完全不想碰金鑰或權杖，可以安裝 GitHub Desktop：登入後它會自動處理驗證，推送上傳只要你按一下按鈕。本書以終端機指令為主，但知道有這個替代方案很好。
:::

:::warning[⚠️ 常見錯誤]
建立 GitHub 儲存庫時若勾了「Add a README file」，而你本機已經有 commit，第一次 push 會被拒絕（`Updates were rejected`），因為遠端已經有一個你本機沒有的提交。解決方式是 `git pull --rebase origin main` 之後再 push，或刪掉遠端的儲存庫重來一次。
:::

:::example[📝 例題 1：該選 Public 還是 Private？]
**題目**：小美想練習 Git，專案裡只有練習用的文字檔，但她之後可能會放一份寫著自己帳號密碼的 `.env` 檔。她該如何選擇公開與私人，還有要注意什麼？

**步驟**：

1. 練習檔案可以公開；若要公開，**一定不能**把 `.env` 提交進去。
2. 用 `.gitignore` 把 `.env` 排除，是最基本的保護。
3. 若還不熟悉，先選 Private 更安心。

**解答**：可以選 Private；若要用 Public，務必先把 `.env` 等機密檔案寫進 `.gitignore`，且確認從未 commit 過。
:::

:::example[📝 例題 2：驗證方式二選一]
**題目**：小華不想設定 SSH 金鑰，他想用 GitHub 的 HTTPS 網址。他需要準備什麼？

**步驟**：

1. GitHub 不再接受帳號密碼作為 push 的驗證方式。
2. HTTPS 需要使用具有 repo 權限的 Personal Access Token。
3. 到 GitHub 的 Settings → Developer settings → Personal access tokens 產生，並在 push 時把 token 當作密碼輸入。

**解答**：他需要一組 Personal Access Token（PAT），在 push 提示輸入密碼時輸入它，而不是帳號密碼。
:::

:::quiz[🧠 小測 5-2]
**1. 建立 GitHub 儲存庫時，若本機已有 commit，下列哪個選項「不要」勾？**
- [x] Add a README file
- [ ] Repository name
- [ ] Description

> 解析：勾選初始化會讓遠端多出一個本機沒有的提交，第一次 push 會被拒絕；保持空白或之後再處理較簡單。

**2. 使用 SSH 驗證時，要複製到 GitHub 的是哪一個檔案？**
- [x] 公開金鑰 `id_ed25519.pub`
- [ ] 私鑰 `id_ed25519`
- [ ] 你的系統密碼

> 解析：公開金鑰（`.pub`）可以貼上 GitHub；私鑰（沒有 `.pub`）必須保密，不可以給任何人。

**3. HTTPS 方式 push 時，GitHub 目前接受的密碼是什麼？**
- [x] Personal Access Token
- [ ] 你的 GitHub 登入密碼
- [ ] 終端機的顯示密碼

> 解析：GitHub 已停用帳號密碼驗證，HTTPS 必須使用具備權限的 Personal Access Token。

**4. 儲存庫設為 Private 代表什麼？**
- [x] 只有你與被加入的協作者能看到
- [ ] 任何人都能搜尋到
- [ ] 不用 commit 也能存檔

> 解析：Private 限縮可存取的人；無論 Public 或 Private，版本控制的操作方式都相同。

:::

## 5-3 把本機推上 GitHub：git push

假設你已經在自己的 `git-practice` 資料夾（有幾個 commit），也在 GitHub 建立了空的 `git-practice` 儲存庫。把兩邊連起來、推上去：

```bash
git remote add origin git@github.com:你的帳號/git-practice.git
git branch -M main
git push -u origin main
```

逐行說明：

1. `git remote add origin ...`：把 GitHub 的網址記成 `origin`。（如果該遠端已存在，會顯示 already exists，這時可用 `git remote set-url origin <新網址>` 修改。）
2. `git branch -M main`：把目前分支改名為 `main`（大寫 `-M` 表示即使原名已存在也強制改名）。如果你本機的分支已經叫 `main`，這行可省略。
3. `git push -u origin main`：把本機 `main` 推上去；`-u` 是「設定上游分支」，之後在同一分支只要打 `git push` 或 `git pull` 就好。

現在的輸出會像：

```text
Enumerating objects: 8, done.
...
To github.com:alan/git-practice.git
 * [new branch]      main -> main
branch 'main' set up to track 'origin/main'.
```

到 GitHub 網頁重新整理，就能看到你的檔案與 commit 歷史了。

之後只要做了新的 commit，在 `main` 上輸入：

```bash
git push
```

就完成了。如果是新的分支，第一次推送還是要指定：

```bash
git push -u origin feature/greeting
```

推送完後，GitHub 頁面會出現「Compare & pull request」的提示，下一章會介紹 Pull Request。

**推送被拒絕怎麼辦？** 常見原因有三種：

| 訊息 | 原因 | 解法 |
| --- | --- | --- |
| `rejected ... (fetch first)` | 遠端有新提交，你本機沒有 | `git pull` 先合併，再 `git push` |
| `remote contains work that you do not have` | 同上 | 同上 |
| `Permission denied (publickey)` | SSH 金鑰沒設定好 | 回頭檢查 5-2 的 SSH 設定 |

:::tip[💡 小技巧]
`git push` 之後可以輸入 `git status`，它會顯示 `Your branch is up to date with 'origin/main'.`，表示本機與遠端同步。
:::

:::warning[⚠️ 常見錯誤]
**建議先把 push 當作「公開」的動作。** 一旦 push 到公開儲存庫，任何人都能看到所有 commit（包含被刪掉的內容）。push 前請用 `git log` 與 `git status` 確認沒有機密資料。
:::

:::example[📝 例題 1：`-u` 是什麼？]
**題目**：小芳第一次推送 `main` 時輸入 `git push -u origin main`；第二次她只輸入 `git push`，為什麼可以？`-u` 做了什麼？

**步驟**：

1. `git push -u origin main` 除了推送，還把本機 main 的「上游」設為 origin/main。
2. 有了追蹤關係，之後在 main 分支只輸入 `git push`，Git 就知道要推到 origin/main。
3. 所以第二行不用再寫 `remote` 與分支名稱。

**解答**：`-u` 設定追蹤（upstream）關係，之後在該分支輸入 `git push` 就會自動推到 origin/main。
:::

:::example[📝 例題 2：推不上去？]
**題目**：小華輸入 `git push` 後看到：

```text
! [rejected]        main -> main (fetch first)
error: failed to push some refs to 'github.com:xiaohua/git-practice.git'
```

提示寫 `fetch first`，他應該怎麼做？

**步驟**：

1. 這表示遠端有本機沒有的新提交（例如在 GitHub 網頁上直接修改過檔案）。
2. 先 `git pull` 把遠端的新提交抓下來並合併。
3. 合併成功後再 `git push`。

**解答**：先 `git pull`（若出現衝突就解決），再 `git push`。
:::

:::quiz[🧠 小測 5-3]
**1. 第一次把本機 main 推上 GitHub 並設定追蹤，應輸入？**
- [x] `git push -u origin main`
- [ ] `git pull origin main`
- [ ] `git remote add main`

> 解析：`git push -u origin main` 推送並設定上游；`-u` 讓之後可只打 `git push`。

**2. `git remote add origin git@github.com:alan/git-practice.git` 的作用是？**
- [x] 把這個 GitHub 網址註冊為遠端別名 origin
- [ ] 下載 GitHub 上的儲存庫
- [ ] 把專案設為公開

> 解析：這是「新增遠端」：把網址與別名 origin 連起來；下載要用 `git clone`。

**3. 推送被拒絕、訊息提到 `fetch first`，最常見的處理方式是？**
- [x] 先 `git pull` 再 `git push`
- [ ] 把檔案全部刪除重來
- [ ] 輸入 `git init` 重新開始

> 解析：遠端有本機沒有的提交，要先 pull 合併，才能把本機的提交推上去。

**4. 要把新分支 `feature/greeting` 第一次推到 GitHub，指令是？**
- [x] `git push -u origin feature/greeting`
- [ ] `git switch feature/greeting`
- [ ] `git branch feature/greeting`

> 解析：推送分支到遠端要用 `git push -u origin <分支名稱>`。

:::

## 5-4 抓取與更新：clone、fetch、pull

前面學會了把本機的內容推上去。反過來，怎麼把 GitHub 上的內容拿下來、以及更新本機？有三個指令要分清楚：

| 指令 | 做什麼 | 會不會改到你的檔案 |
| --- | --- | --- |
| `git clone <網址>` | 把整個儲存庫（含歷史）複製到新資料夾 | 會建立新的資料夾 |
| `git fetch` | 下載遠端的新提交，但不合併進目前分支 | 不會 |
| `git pull` | 先 fetch，再合併（或重排）遠端的新提交 | 會更新工作區 |

**clone：換一台電腦或第一次下載**

```bash
cd ~
git clone git@github.com:你的帳號/git-practice.git
cd git-practice
```

`clone` 會建立一個名為 `git-practice` 的資料夾，裡面已包含所有 commit、分支與 `origin` 的設定，你不需要再 `git init` 或 `git remote add`。想換資料夾名稱可以加在後面：`git clone <網址> my-folder`。

**fetch：先看看遠端有什麼改變**

```bash
git fetch
git log --oneline HEAD..origin/main
```

`fetch` 只更新「遠端的資訊」（例如 `origin/main`），你自己的工作區完全不會變。上面第二行會列出「遠端有、但你還沒有」的提交。確認沒問題後，可以：

```bash
git merge origin/main
```

或用 `git pull` 一次做完。

**pull：抓取並合併**

```bash
git pull
```

它等於 `git fetch` 加上 `git merge origin/main`。如果本機沒有新提交，`pull` 通常會是 fast-forward；若兩邊都有新提交，可能會合併或需要解衝突（跟第 4 章一樣）。

想讓 `pull` 用最乾淨的直線歷史，可以設定成 rebase：

```bash
git pull --rebase
git config --global pull.rebase true
```

**一個好習慣**：每天開始工作前先 `git pull`，結束工作後 `git push`。這樣不但能拿到別人的更新，也讓其他人看得到你的成果。

:::tip[💡 小技巧]
`git fetch` 很安全——它不會動到你的檔案，適合「先看看遠端有什麼，再決定要不要合併」的情境。不確定要不要 `git pull` 時，先 `git fetch` 再說。
:::

:::warning[⚠️ 常見錯誤]
`git clone` 跟「下載 ZIP」不一樣：ZIP 只有檔案內容，沒有 `.git` 歷史，你無法查看 commit 或推回 GitHub。要參與開發，請用 `git clone`，不要下載 ZIP。
:::

:::example[📝 例題 1：該用哪個指令？]
**題目**：小美想把公司 GitHub 上的專案拿到家裡的新電腦繼續做。她應該用 `git clone`、`git fetch` 還是 `git pull`？

**步驟**：

1. 新電腦上還沒有這個專案 → 需要完整下載。
2. `fetch` 與 `pull` 必須在已有儲存庫的資料夾裡才有效。
3. 在沒有專案的地方用 `git clone <網址>` 即可。

**解答**：`git clone <網址>`，它會建立資料夾並包含完整歷史。
:::

:::example[📝 例題 2：fetch 與 pull 的差別]
**題目**：小華在公司電腦上 `push` 了一個提交。回到家裡的電腦，他想先看看遠端多了什麼，不想馬上改動檔案。應該用哪個指令？

**步驟**：

1. 只想下載資訊、不改工作區 → `git fetch`。
2. 用 `git log --oneline HEAD..origin/main` 可以看到遠端多出來的提交。
3. 決定好再 `git merge` 或 `git pull`。

**解答**：先 `git fetch`；確認後再用 `git merge origin/main` 合併。
:::

:::quiz[🧠 小測 5-4]
**1. 把 GitHub 上的儲存庫完整複製到本機新資料夾，應使用？**
- [x] `git clone <網址>`
- [ ] `git fetch <網址>`
- [ ] `git push <網址>`

> 解析：`git clone` 會建立新資料夾、下載所有歷史並設定好 origin。

**2. `git fetch` 與 `git pull` 最關鍵的差別是？**
- [x] `fetch` 只下載資訊、不改工作區；`pull` 會 fetch 並合併
- [ ] `fetch` 會上傳；`pull` 會下載
- [ ] 兩者完全相同

> 解析：`pull` 等於 `fetch` 加上合併（或 rebase）；`fetch` 本身不會改動你的檔案。

**3. 執行 `git clone <網址>` 之後，還需要做 `git init` 嗎？**
- [x] 不需要，clone 已經建立了完整的儲存庫
- [ ] 需要，而且要做兩次
- [ ] 需要，否則不能 push

> 解析：clone 會直接把整個儲存庫（含 `.git` 與遠端設定）建好，不必再 init。

**4. 用 `git pull` 後，本機檔案會被如何處理？**
- [x] 遠端新的提交會被合併進目前分支，工作區檔案跟著更新
- [ ] 所有本機 commit 都會消失
- [ ] 檔案只會下載到桌面上

> 解析：pull 會把遠端的新提交合併進目前分支，所以工作區的檔案會變成最新版本。
:::

:::try[🧪 試試看]
1. 到 GitHub 建立一個新的儲存庫 `git-practice`（不要勾選 README 等初始化選項），依照 5-2 設定好 SSH（如果還沒設定）。
2. 在 `git-practice` 資料夾執行 `git remote add origin <網址>`、`git branch -M main`、`git push -u origin main`。
3. 在 GitHub 網頁上確認檔案與 commit 都出現了。
4. 用 `cd ~` 回到上一層，執行 `git clone <網址> git-practice-copy`，打開 `git-practice-copy` 裡的 `hello.txt` 看看內容。
5. 在原本的資料夾改一個檔案、commit、`git push`；再到 `git-practice-copy` 輸入 `git pull`，說出你觀察到什麼。
:::

:::challenge[🔥 挑戰題]
1. 在 GitHub 網頁上直接編輯 `hello.txt` 並提交，然後在本機輸入 `git fetch` 與 `git log --oneline HEAD..origin/main`，看看能不能看到那個提交。
2. 在兩邊各自對同一個檔案做不同的修改（一邊在本機 commit、一邊在 GitHub 網頁改），試著 `git pull`，觀察會發生什麼事，並照第 4 章的步驟解決衝突。
3. 用 `git remote show origin` 查看遠端的分支狀況，試著說明 `Local ref`、`Local branch` 等欄位的意義。
:::

:::key[🔑 名詞卡]
**遠端儲存庫（remote repository）**：放在其他電腦或服務上的儲存庫。**origin**：遠端儲存庫的預設別名。**`git remote -v`**：列出遠端與網址。**`git remote add`**：新增遠端。**追蹤分支（upstream）**：本機分支對應的遠端分支，例如 `origin/main`。**`git push`**：把本機提交送到遠端。**`git push -u`**：推送並設定追蹤關係。**`git clone`**：完整複製遠端儲存庫。**`git fetch`**：下載遠端更新，不合併。**`git pull`**：fetch 加上合併。**SSH 金鑰**：一組免密碼驗證的公開／私有金鑰。**Personal Access Token**：HTTPS 驗證用的個人權杖。
:::

:::exam[🏆 大測：第 5 章]
**1. 下列哪一個指令會顯示遠端儲存庫的網址？**
- [x] `git remote -v`
- [ ] `git push -v`
- [ ] `git branch -v`

> 解析：`git remote -v` 會列出每個遠端名稱以及 fetch／push 的網址。

**2. 要把本機的新提交送到 GitHub，應使用？**
- [x] `git push`
- [ ] `git pull`
- [ ] `git clone`

> 解析：`push` 是把本機的提交送到遠端；`pull` 與 `clone` 是下載類的指令。

**3. `git push -u origin main` 中的 `-u` 是做什麼的？**
- [x] 設定本機 main 追蹤 origin/main，之後可直接 `git push`
- [ ] 刪除遠端的分支
- [ ] 把專案設為 Public

> 解析：`-u`（upstream）建立追蹤關係，讓之後的 push／pull 省略遠端與分支名稱。

**4. GitHub 上已有一個儲存庫，想把它的內容下載到新的資料夾，正確指令是？**
- [x] `git clone <網址>`
- [ ] `git init`
- [ ] `git push <網址>`

> 解析：`git clone` 建立新資料夾並複製完整歷史與遠端設定。

**5. `git fetch` 的特點是什麼？**
- [x] 下載遠端的新提交，但不會改動目前的工作區
- [ ] 上傳本機提交
- [ ] 刪除目前的分支

> 解析：fetch 只更新遠端追蹤資訊，要合併需再執行 merge 或直接用 pull。

**6. 關於 `git pull` 的組成，下列何者最正確？**
- [x] `fetch` 加上合併（或 rebase）
- [ ] 只有 `push`
- [ ] `clone` 加上 `init`

> 解析：pull 會先抓取遠端更新，再把它們合併進目前分支。

**7. 建立 GitHub 儲存庫時，若本機已經有 commit，不該勾選什麼？**
- [x] Add a README file
- [ ] Repository name
- [ ] Private

> 解析：勾了會讓遠端多出一個本機沒有的提交，第一次 push 必須先合併才能成功。

**8. HTTPS 推送時，GitHub 目前要求的「密碼」是什麼？**
- [x] Personal Access Token
- [ ] 系統開機密碼
- [ ] GitHub 登入密碼

> 解析：GitHub 已停用密碼驗證，需使用具有 repo 權限的個人存取權杖。

**9. 推送時出現 `Permission denied (publickey)`，最可能的原因是？**
- [x] SSH 金鑰尚未加入 GitHub，或金鑰沒有正確產生
- [ ] 電腦沒有安裝終端機
- [ ] 專案資料夾名稱錯誤

> 解析：這表示 GitHub 不認識你的 SSH 金鑰；請檢查公開金鑰是否貼到 GitHub 並測試 `ssh -T git@github.com`。

**10. 在 GitHub 的儲存庫中，一個 Public repo 代表？**
- [x] 所有人都能看到裡面的檔案與歷史
- [ ] 只有自己能看到
- [ ] 任何人都能修改你的分支而不需要權限

> 解析：Public 儲存庫對所有人可讀；要修改仍需權限或透過 fork 與 Pull Request。
:::
