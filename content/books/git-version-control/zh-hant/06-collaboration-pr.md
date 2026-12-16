---
title: '團隊協作：Pull Request、Code Review 與 Issue'
order: 6
level: 2
minutes: 25
summary: '學會團隊的協作流程：在小分支上開發、推送分支、開 Pull Request、回覆 Code Review、處理分支衝突，並用 Issue 與清楚的 commit 訊息管理任務。'
---

:::note[📌 本章重點]
Git 讓多人可以「同時改同一個專案」。這一章把前面的指令串成團隊實際在用的流程：先開一條小分支做事 → push → 開 Pull Request → 等審查 → 合併 → 更新自己的 main。也會學會用 Issue 追蹤任務與寫出好懂的 commit 訊息。
:::

## 6-1 協作的基本流程：主線保持可用、用小分支

在團隊裡，`main` 分支通常代表「目前的正式版本」，所以有一個基本規則：**不要直接往 main 推 commit**。每一項工作都開一條新分支，做完再透過 Pull Request 合併回 main。

一個完整的工作循環長這樣：

```text
 ① git switch main            站到最新的 main
 ② git pull                   拿到大家的最新變更
 ③ git switch -c fix/typo     開一條新分支做這件事
 ④ 修改 → git add → git commit
 ⑤ git push -u origin fix/typo
 ⑥ 在 GitHub 開 Pull Request
 ⑦ 審查通過後合併
 ⑧ git switch main → git pull → git branch -d fix/typo
```

這個流程有五個好處：

- **main 永遠可用**：沒做完的程式都留在分支，不會影響別人。
- **小分支好審查**：改動範圍小，審查者容易看懂，也容易找到問題。
- **每件事有紀錄**：分支名稱與 PR 說明告訴未來的自己為什麼要改。
- **可討論**：PR 上可以逐行留言、詢問、提出建議。
- **容易回復**：合併後若有問題，整個 PR 的變更是一個明確的範圍，可以 revert。

幾個實務上的原則：

1. **一條分支只做一件事**：修錯字與新增功能請分開，否則審查與回退都會更困難。
2. **經常 commit、勤勞 push**：小步驟的提交讓歷史清楚，也讓電腦出問題時損失更少。
3. **開始每天的工作前先 `git pull`**：減少之後的合併衝突。
4. **合併後刪掉分支**：保持分支清單乾淨。

:::tip[💡 小技巧]
分支名稱用「類型／簡短描述」的格式，例如 `feature/add-search`、`fix/login-error`、`docs/update-readme`。看得出目的的分支名稱，讓 PR 清單一目了然。
:::

:::warning[⚠️ 常見錯誤]
直接在自己 fork 或本機的 `main` 上開發，之後要開 PR 會很麻煩（因為 main 已累積很多不相關的提交）。請從最新的 main 開新分支，並讓你的 main 盡量與遠端 main 一致。
:::

:::example[📝 例題 1：流程順序排一排]
**題目**：小美要幫專案修一個錯字。請把下列步驟排成正確順序：A. `git switch -c fix/typo`、B. `git push -u origin fix/typo`、C. `git switch main`、D. 開 Pull Request、E. `git pull`、F. 修改檔案後 commit。

**步驟**：

1. 先站到 main（C），再拿到最新變更（E）。
2. 開分支（A）並修改提交（F）。
3. 推送分支（B），最後開 PR（D）。

**解答**：C → E → A → F → B → D。
:::

:::example[📝 例題 2：這個分支名稱好嗎？]
**題目**：同事帶了三個分支名稱：`test`、`修正`、`feature/add-search-bar`。請評估哪一個最符合團隊習慣。

**步驟**：

1. `test` 看不出在做什麼。
2. `修正` 沒有說明修正什麼，且使用中文不易對齊工具。
3. `feature/add-search-bar` 有類型前綴與具體描述，一看就知道是新增搜尋框。

**解答**：`feature/add-search-bar` 最好。
:::

:::quiz[🧠 小測 6-1]
**1. 團隊協作時，為什麼不建議直接往 `main` 推 commit？**
- [x] 沒做完的改動會立刻影響 main，別人可能因此出錯
- [ ] 因為 Git 不允許在 main 提交
- [ ] 因為 main 不能合併

> 解析：把工作留在分支，main 才能保持隨時可用；這也是 Pull Request 流程的用意。

**2. 開始每天工作前，第一個建議的指令是什麼？**
- [x] 先 `git switch main` 再 `git pull`
- [ ] 直接 `git push -f`
- [ ] `git init`

> 解析：先切回 main 並 pull，確保從最新的版本開分支，減少後續衝突。

**3. 一條分支最適合包含多少件事？**
- [x] 一件事
- [ ] 十件不相關的事
- [ ] 整個專案所有的修改

> 解析：一條分支只做一件事，審查與回退都最容易。

**4. Pull Request 合併完成後，通常接著做什麼？**
- [x] 切回 main、`git pull`、刪除已合併的分支
- [ ] 把專案整個刪除
- [ ] 重新 `git init`

> 解析：切回 main 拉取最新內容，再刪掉已合併的舊分支，讓環境保持乾淨。
:::

## 6-2 開 Pull Request

**Pull Request（PR）** 是「請求把某條分支的修改合併進另一條分支」的機制，也是團隊討論與審查的地方。

**第一步：把分支推到 GitHub。**

```bash
git push -u origin fix/typo
```

**第二步：在 GitHub 上開 PR。** 推送後 GitHub 的儲存庫頁面會出現黃色提示條，寫「fix/typo had recent pushes」與藍色的「Compare & pull request」按鈕；按下去，或從「Pull requests」分頁按「New pull request」。要確認：

- **base**：要合併進去的分支，通常是 `main`。
- **compare**：你的分支，例如 `fix/typo`。

**第三步：填寫說明。** 一個好的 PR 說明常包含：

```markdown
### 改了什麼
修正第 3 章標題的錯字，並補上遺漏的引號。

### 為什麼
讀者回報標題與內文不一致。

### 怎麼確認
在 /zh-hant/books/... 頁面檢查標題顯示正確。

Closes #12
```

PR 標題與內容寫得清楚，審查者就能快速理解。若還沒做完，可以先開 **Draft**（草稿）PR，讓大家知道你有在進行，但還不要合併。

**第四步：等待檢查與審查。** PR 頁面的「Files changed」分頁會逐行顯示差異（和 `git diff` 一樣）；若專案設了自動檢查（第 9 章的 GitHub Actions），結果會顯示在頁面下方。

**第五步：合併。** 審查通過後，按下綠色「Merge pull request」會看到三種合併方式：

| 方式 | 結果 | 適合什麼情況 |
| --- | --- | --- |
| Create a merge commit | 保留所有提交，並多一個合併提交 | 想完整保留分支上的每一步 |
| Squash and merge | 把整條分支壓縮成一個提交 | 分支上有很多「修一下」的零碎提交 |
| Rebase and merge | 把提交接在 main 之後，沒有合併提交 | 想要一條乾淨的直線歷史 |

合併後，GitHub 會出現「Delete branch」按鈕，可以刪掉遠端分支；本機再執行：

```bash
git switch main
git pull
git branch -d fix/typo
```

:::tip[💡 小技巧]
PR 的說明不一定要很長，但「改了什麼、為什麼、怎麼確認」三件事寫到，就能讓審查者省下大量猜測的時間。
:::

:::warning[⚠️ 常見錯誤]
PR 裡如果夾帶了不相關的檔案（例如不小心 commit 的備份檔），審查者通常會要求你移掉。開 PR 前先用「Files changed」看一遍自己的差異，就像 `git diff --staged` 的習慣一樣。
:::

:::example[📝 例題 1：PR 說明的三個重點]
**題目**：小華的 PR 說明只寫了「修好了」。這樣好嗎？應該補什麼？

**步驟**：

1. 「修好了」沒有說修了什麼、為什麼、怎麼驗證。
2. 好的說明包括：改了什麼、為什麼要改、怎麼確認效果。
3. 若有對應的 Issue，加上 `Closes #編號`。

**解答**：不好。應補上「改了什麼、為什麼、怎麼確認」與相關 Issue 連結。
:::

:::example[📝 例題 2：選哪一種合併？]
**題目**：小美的分支上有 12 個提交，其中 8 個是「修正錯字」、「再改一下」這類零碎提交。她想讓 main 的歷史看起來乾淨。應該選哪一種合併方式？

**步驟**：

1. 她想把整條分支的努力變成一個清楚的提交。
2. 這正是 「Squash and merge」的用途：把分支的所有提交壓成一個。
3. Merge commit 會保留 12 個提交，Rebase and merge 也會保留 12 個。

**解答**：Squash and merge（合併壓縮）。
:::

:::quiz[🧠 小測 6-2]
**1. Pull Request 的主要用途是什麼？**
- [x] 請求把一條分支的修改合併進另一條分支，並讓大家審查討論
- [ ] 把整個儲存庫下載到電腦
- [ ] 刪除 GitHub 帳號

> 解析：PR 是合併前讓同事看差異、提意見、通過檢查的機制。

**2. 開 PR 時，base 與 compare 分別代表什麼？**
- [x] base 是要合併進去的分支（通常是 main），compare 是你的分支
- [ ] base 是電腦，compare 是手機
- [ ] base 是網址，compare 是密碼

> 解析：GitHub 的 PR 是「compare 要合併到 base」的意思。

**3. 「Squash and merge」會做什麼？**
- [x] 把分支上的多個提交壓縮成一個提交再合併
- [ ] 把 main 分支刪除
- [ ] 只合併檔案，不保留任何提交

> 解析：squash 把整條分支壓成單一提交，適合有許多零碎提交的分支。

**4. 合併 PR 後，本機的 main 要做什麼才能拿到最新內容？**
- [x] `git switch main` 然後 `git pull`
- [ ] 重新 `git init`
- [ ] `git push --force`

> 解析：合併是從 GitHub 網頁進行的，本機的 main 還是舊的，要切回 main 並 pull 才會更新。
:::

## 6-3 Code Review 與修改 PR

**Code Review（程式碼審查）** 是同事在你合併前看你的修改、提供意見的過程。在 GitHub 的 PR 頁面，審查者可以逐行留言，或按下「Review changes」選擇：

- **Comment**：只是留言，沒有結論。
- **Approve**：同意合併。
- **Request changes**：要求修改，修改後再看。

作為作者，收到意見時：

1. **直接在同一條分支上修改**。審查意見說哪一行有問題，就在那個檔案改一改，然後：

```bash
git add 檔案
git commit -m "Address review feedback: rename variable"
git push
```

PR 會自動更新（因為你的分支已設為追蹤遠端）。不需要重新開 PR，也不用開新分支。

2. **回覆意見**。有疑問可以在留言下討論；如果是小建議，GitHub 上有「Commit suggestion」可以直接接受作者的建議。

3. **按「Resolve conversation」** 表示這串意見已經處理完畢。

如果在你忙碌期間，`main` 又有新的提交，PR 頁面會顯示「This branch has conflicts that must be resolved」或「This branch is out-of-date」。處理方式有兩種：

- **在 GitHub 按「Update branch」**：GitHub 會把 main 的新提交合併進你的分支（會產生一個 merge commit）。
- **在本機處理**：

```bash
git switch fix/typo
git fetch origin
git merge origin/main
# 解決衝突（第 4 章）
git push
```

也可以改用 `git rebase origin/main` 讓歷史保持直線，但要注意 force push（`git push --force-with-lease`）會改寫遠端分支歷史，需確認團隊允許。

幾個讓審查順利的原則：

- **PR 開小一點**：一次改 200 行比一次改 2000 行容易看。
- **自己先看一遍**：送出 PR 前在「Files changed」讀一次，常能自己抓到錯字。
- **回應要有禮貌**：針對程式碼，不針對人；不確定時就問。
- **不要按自己的 Approve**：通常至少要有另一位成員同意才能合併。

:::tip[💡 小技巧]
把 `git fetch` 加進每天的例行公事。它不會改你的檔案，卻能讓你早點知道 main 有了新變更，避免星期五下班前才發現大衝突。
:::

:::warning[⚠️ 常見錯誤]
收到要求修改（Request changes）時，**不要關掉 PR 重開**。在原本的分支上繼續 commit 並 `git push`，PR 就會包含新的修改，討論紀錄也才不會消失。
:::

:::example[📝 例題 1：審查者要求改名]
**題目**：審查者在 PR 留言：「把 `data2` 這個變數名稱改成 `rawData` 比較清楚。」小華應該怎麼做？

**步驟**：

1. 在自己的分支上編輯該檔案，把 `data2` 改成 `rawData`。
2. `git add` 該檔案，`git commit -m "Rename data2 to rawData"`。
3. `git push`，PR 自動更新；他在留言串按「Resolve conversation」。

**解答**：在原本分支修改、commit、push，再在 PR 上回覆並標記已解決。
:::

:::example[📝 例題 2：分支落後了]
**題目**：小美的 PR 顯示「This branch is out-of-date with the base branch」，但沒有衝突。她想在 GitHub 上直接處理，要按哪個按鈕？

**步驟**：

1. 沒有衝突、只是落後 → GitHub 會提供「Update branch」。
2. 按下後它會把 base 的新提交合併進她的分支。
3. 若要維持直線歷史，她也可以在本機用 `git rebase origin/main` 後 force push。

**解答**：按「Update branch」；或用本機 `git rebase origin/main` 後更新遠端。
:::

:::quiz[🧠 小測 6-3]
**1. 收到 Code Review 的修改建議後，正確的做法是？**
- [x] 在原本的分支修改、commit、push
- [ ] 關掉 PR，重新開一個
- [ ] 直接忽略

> 解析：只要往原分支推送，PR 就會自動更新，討論紀錄也保留在原處。

**2. GitHub 的「Request changes」是什麼意思？**
- [x] 審查者要求先修改，之後再看
- [ ] 審查者同意立刻合併
- [ ] 儲存庫被刪除

> 解析：Request changes 表示有問題需要修正；Approve 才是同意合併。

**3. PR 顯示「This branch has conflicts」時，代表什麼？**
- [x] 你的分支和 base 分支修改了同一處，需要人工解決衝突
- [ ] 電腦網路斷線
- [ ] PR 已經被合併

> 解析：這是合併衝突；可在本機 merge 或 rebase 後解決並推送。

**4. 下列哪一項是讓 PR 容易審查的好習慣？**
- [x] PR 的改動範圍小，並且自己在送出前先看過差異
- [ ] 一次 PR 包含整個月的所有修改
- [ ] PR 說明留空

> 解析：小範圍、說明清楚、自己先檢查，最能節省審查者的時間。
:::

## 6-4 Issue 與 commit 訊息慣例

**Issue** 是 GitHub 上追蹤任務的地方：一個 bug、一個新想法、一個待辦事項，都可以開一個 Issue。每個 Issue 有：

- **標題與內容**：發生什麼事、預期的結果、重現步驟。
- **編號**：例如 `#12`。
- **Labels**：例如 `bug`、`enhancement`、`documentation`。
- **Assignee**：由誰負責。
- **Milestone**：屬於哪個版本或階段。

**把 PR 連到 Issue**：在 commit 訊息或 PR 說明裡寫上關鍵字加編號，例如：

```text
Closes #12
Fixes #12
Resolves #12
```

當 PR 被合併時，GitHub 會自動把對應的 Issue 關閉。這樣你在 Issue 與 PR 之間就能彼此對照，不會漏掉。

**commit 訊息的慣例：Conventional Commits**

團隊常用一種有結構的寫法：

```text
<類型>(<範圍>): <簡短描述>
```

常見的類型有：

| 類型 | 意思 | 例子 |
| --- | --- | --- |
| `feat` | 新增功能 | `feat(search): add keyword filter` |
| `fix` | 修正錯誤 | `fix(login): handle empty password` |
| `docs` | 文件 | `docs: update README install steps` |
| `refactor` | 重構（不改行為） | `refactor(api): simplify response parsing` |
| `test` | 測試 | `test(cart): add empty-cart case` |
| `chore` | 雜項（工具、設定） | `chore: bump dependencies` |

為什麼要這樣寫？因為它讓人與工具都容易讀：看類型就知道這是新功能還是修正；也方便工具自動產生版本說明。範圍（括號內）可以省略，例如 `docs: fix typo`。若有不兼容的重大變更，可以在類型後加驚嘆號，例如 `feat!: drop old API`，或在說明下方補上 `BREAKING CHANGE:` 段落。

**Issue 與 PR 範本**：GitHub 的專案可以在 `.github/ISSUE_TEMPLATE/` 放範本，也可以在 `.github/pull_request_template.md` 放 PR 範本，讓大家開 Issue 與 PR 時照著填。

:::tip[💡 小技巧]
一個 Issue 就開一條對應的分支，PR 說明寫 `Closes #12`。這樣從「發現問題 → 修好 → 合併 → 關閉 Issue」是一條完整的線，回顧起來很清楚。
:::

:::warning[⚠️ 常見錯誤]
`Closes #12` 要寫在**會被合併進預設分支的 PR**（或直接寫在 commit 說明）才會生效。寫在留言裡、或寫在沒被合併的分支上，關閉 Issue 的效果不會自動發生。
:::

:::example[📝 例題 1：這個 commit 屬於哪一類？]
**題目**：下列三個 commit 分別適合哪一種 Conventional Commits 類型？
A. 新增「搜尋」頁面
B. 修正登入頁的錯字
C. 更新 README 的安裝說明

**步驟**：

1. 新增功能 → `feat`。
2. 修正錯誤（錯字會讓畫面顯示錯誤） → `fix`。
3. 更新文件 → `docs`。

**解答**：A → `feat`；B → `fix`；C → `docs`。
:::

:::example[📝 例題 2：自動關閉 Issue]
**題目**：小美的 PR 修好了 Issue #45。她想在合併 PR 時自動關閉該 Issue。應該在 PR 說明的哪裡寫什麼？

**步驟**：

1. 在 PR 說明（Body）或其中一個 commit 訊息加入關鍵字。
2. 關鍵字加編號：`Closes #45`（或 `Fixes #45`）。
3. PR 合併後 GitHub 就會自動關閉 Issue #45。

**解答**：在 PR 說明中寫 `Closes #45`。
:::

:::quiz[🧠 小測 6-4]
**1. 在 PR 說明寫 `Closes #12` 的作用是？**
- [x] PR 合併後自動關閉編號 12 的 Issue
- [ ] 刪除編號 12 的分支
- [ ] 開啟一個新的儲存庫

> 解析：`Closes #12` 是連結 Issue 的關鍵字，合併 PR 時會自動關閉它。

**2. 新增功能用的 Conventional Commits 類型是？**
- [x] `feat`
- [ ] `docs`
- [ ] `chore`

> 解析：`feat` 表示 feature（新功能）；`docs` 是文件、`chore` 是雜項。

**3. 修正錯誤的提交通常用哪一個類型？**
- [x] `fix`
- [ ] `feat`
- [ ] `test`

> 解析：`fix` 用於修正錯誤；`test` 是新增或修改測試。

**4. 一個 Issue 裡通常包含哪些資訊？**
- [x] 標題、內容說明、標籤、指派對象等
- [ ] 電腦的序號
- [ ] 使用者的密碼

> 解析：Issue 是任務追蹤工具，標題、說明、labels、assignee 等都是常見欄位。
:::

:::try[🧪 試試看]
1. 在你的 `git-practice` 儲存庫建立一個 Issue，標題寫「刪除 hello.txt 的舊行」，內容寫你想修改的地方。
2. 從最新的 main 開一條分支 `fix/clean-hello`，修改 `hello.txt`、commit。
3. 推送分支，在 GitHub 開一個 PR，說明裡寫 `Closes #<你的 Issue 編號>`。
4. 自己當審查者：在 PR 留一則 Comment，改成 Draft 再改回 Ready，最後合併。
5. 本機執行 `git switch main`、`git pull`、`git branch -d fix/clean-hello`，並確認 Issue 已自動關閉。
:::

:::challenge[🔥 挑戰題]
1. 再開一個 PR，這次在分支上寫 3 個零碎的 commit（例如 `wip`、`fix`、`update`），合併時選「Squash and merge」，觀察 main 的 `git log --oneline` 變成什麼樣子。
2. 在你的儲存庫加入 `.github/pull_request_template.md`，內容包含「改了什麼／為什麼／怎麼確認」三個標題，並用 `docs:` 前綴提交。
3. 想想看：如果別人開的 PR 修改了你正在改的同一行程式碼，你應該在什麼時候更新自己的分支？為什麼？
:::

:::key[🔑 名詞卡]
**Pull Request（PR）**：請求把一條分支合併進另一條分支，並在其中討論與審查。**Code Review**：在合併前檢查他人修改的過程。**Approve／Request changes**：審查者的同意／要求修改。**Draft PR**：尚未完成的草稿式 PR。**Squash and merge**：把分支的所有提交壓成一個再合併。**Rebase and merge**：把分支提交接在目標分支之後合併。**Update branch**：GitHub 提供的一鍵更新分支功能。**Issue**：追蹤任務、bug 與想法的工具。**`Closes #編號`**：合併時自動關閉 Issue 的關鍵字。**Conventional Commits**：`type(scope): 描述` 的 commit 訊息格式。**`feat`／`fix`／`docs`／`refactor`／`test`／`chore`**：常見的提交類型。
:::

:::exam[🏆 大測：第 6 章]
**1. 團隊協作中，開發新功能的正確起點是？**
- [x] 從最新的 main 開一條新分支
- [ ] 直接改 main 並 push
- [ ] 刪除 main 再重建

> 解析：先更新 main，再從它開新分支，這樣不會影響主線，也容易合併。

**2. PR 開好之後，GitHub 的「Files changed」分頁顯示什麼？**
- [x] 這個 PR 的逐行差異
- [ ] 使用者的密碼
- [ ] 網站的流量統計

> 解析：「Files changed」就是 PR 帶來的差異（類似 `git diff`），方便審查。

**3. 分支上有許多零碎的提交，想合併成一個，應選哪種方式？**
- [x] Squash and merge
- [ ] Create a merge commit
- [ ] Rebase and merge

> 解析：Squash 會把分支的所有提交壓縮成一個再合併。

**4. 審查者在 PR 上按「Approve」代表什麼？**
- [x] 同意合併這個 PR
- [ ] 要求作者刪除儲存庫
- [ ] 表示這是一個 draft

> 解析：Approve 是審查通過的表示；Request changes 才是要求修改。

**5. 在 PR 收到修改意見後，作者應該怎麼做？**
- [x] 在原分支修改、commit 後 push，PR 會自動更新
- [ ] 關掉 PR 重開一個
- [ ] 刪除所有歷史記錄

> 解析：在同一個分支上繼續提交並推送，PR 內容與討論串都會自動同步更新。

**6. PR 顯示「This branch has conflicts that must be resolved」，下一步是？**
- [x] 在本機更新 main 後合併或 rebase 到分支，解決衝突再推送
- [ ] 關閉電腦
- [ ] 把 main 分支刪除

> 解析：這是合併衝突；更新分支、解決衝突後 push 就能讓 PR 可合併。

**7. 用來在合併 PR 時自動關閉 Issue 的寫法是？**
- [x] `Closes #12`
- [ ] `delete 12`
- [ ] `issue=12`

> 解析：`Closes`、`Fixes`、`Resolves` 加上 `#編號` 都是連結並自動關閉 Issue 的關鍵字。

**8. 下列哪一個 Conventional Commits 類型用於「更新文件」？**
- [x] `docs`
- [ ] `feat`
- [ ] `fix`

> 解析：`docs` 代表文件相關修改；`feat` 是功能、`fix` 是修正。

**9. `feat(search): add keyword filter` 這則 commit 訊息中，`(search)` 是什麼？**
- [x] 範圍（scope），表示修改的模組
- [ ] 作者的帳號
- [ ] 分支名稱

> 解析：括號中的 scope 說明影響範圍（這裡是搜尋功能），可省略。

**10. 哪一種做法最能提高 Code Review 的品質與效率？**
- [x] 把 PR 拆小、說明清楚，並在送出前先自己看過一次差異
- [ ] 一次送出整個月的所有改動
- [ ] PR 說明留空讓審查者自己猜

> 解析：小範圍、說明清楚、自己先看，能省下審查者大量時間，也更容易發現問題。

**11. GitHub 上「Update branch」按鈕的作用是？**
- [x] 把 base 分支的最新提交合併進你的 PR 分支
- [ ] 把你的分支合併回 base
- [ ] 刪除 base 分支

> 解析：當 base 有新提交而 PR 落後時，Update branch 會把最新內容帶進分支。
:::
