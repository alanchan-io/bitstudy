---
title: '整合專案：從個人專案到開源貢獻'
order: 10
level: 3
minutes: 26
summary: '把前九章串成一個完整實戰：從零開始建立專案（README、LICENSE、.gitignore）、為開源專案貢獻一筆修改（fork、upstream、PR），並歸納團隊工作流與一輩子受用的好習慣。'
---

:::note[📌 本章重點]
最後一章不是新知識，而是把前九章的內容組合起來完成一個真正的流程。你會先從零開始做好一個專案，再學著替別人的開源專案送出第一筆 Pull Request，最後整理一套可以長期使用的工作流程與習慣。
:::

## 10-1 從零開始：README、LICENSE 與 .gitignore

一個「讓人願意使用、也願意合作」的專案，除了程式碼，還要有三樣基本的門面檔案。

**1. README.md**：專案的首頁說明，是別人認識專案的第一站。常見的內容包括：

```markdown
# 專案名稱

一句話說明這個專案做什麼。

### 功能
- 功能一
- 功能二

### 安裝
```bash
pip install -r requirements.txt
```

### 使用方式
```bash
python app.py
```

### 授權
MIT License
```

**2. LICENSE**：告訴別人「你可以怎麼使用我的作品」。沒有 LICENSE 的公開專案，在法律上預設是「保留所有權利」——別人不能随意使用。常見的兩種：

- **MIT**：寬鬆授權，可自由使用、修改、商用，只需保留著作權聲明。
- **GPL**：使用或修改後若再發布，也必須以 GPL 開源（具「傳染性」）。

**3. .gitignore**：在第 3 章學過，一開始就放好，避免把系統檔、快取與機密資料帶進專案。

完整建立流程（以一個小工具為例）：

```bash
cd ~
mkdir my-tool
cd my-tool
git init
# 用編輯器建立 README.md、LICENSE、.gitignore 與程式檔
git add .
git status
git commit -m "Initial commit: add README, LICENSE and hello script"
```

**第一次 commit 的訊息**，常見寫法是 `Initial commit`。接著再到 GitHub 建立儲存庫，依第 5 章的流程 `git remote add origin ...`、`git push -u origin main`，專案就正式上線了。

延續第 2 章的原則：**commit 前用 `git status` 與 `git diff --staged` 確認內容**，尤其確認沒有把 `.env` 或私鑰提交進去。

:::tip[💡 小技巧]
GitHub 建立新儲存庫時，可以勾選「Add a README」「Add .gitignore 範本」「Choose a license」讓它幫你產生這三個檔案。若本機已經有專案，也可以在 GitHub 的「Add file」直接編輯 README。
:::

:::warning[⚠️ 常見錯誤]
README 裡如果寫了安裝指令或程式碼區塊，記得用三個反引號（```` ``` ````）包起來。另外，授權選擇要謹慎：團隊或公司專案常常有規定的授權，不確定時請詢問，本書不提供法律建議。
:::

:::example[📝 例題 1：README 該寫什麼？]
**題目**：小美寫了一個幫人整理檔案的 Python 小工具，想分享到 GitHub。她的 README 應該至少包含哪些部分？

**步驟**：

1. 別人首先要知道這是什麼 → 一句話說明。
2. 接著要知道怎麼安裝、怎麼使用 → 安裝與使用範例。
3. 最後是授權 → 說明可以用什麼方式使用。

**解答**：專案名稱與一句話說明、功能、安裝方式、使用範例、授權。
:::

:::example[📝 例題 2：沒有 LICENSE 可以嗎？]
**題目**：小華把專案放在公開的 GitHub，但沒有加 LICENSE。別人可以拿他的程式來用嗎？

**步驟**：

1. 沒有 LICENSE 代表著作權人保留所有權利。
2. 別人依法不能随意使用、修改或散布。
3. 因此想讓別人使用，應主動加上 LICENSE（例如 MIT）。

**解答**：沒有明確授權時，別人依法不能随意使用；想分享就要加上授權檔案。
:::

:::quiz[🧠 小測 10-1]
**1. 專案的 README.md 通常用來說明什麼？**
- [x] 專案用途、安裝與使用方式
- [ ] 作者的身分證字號
- [ ] 學校的課表

> 解析：README 是專案的門面，說明它是什麼、怎麼安裝和使用。

**2. LICENSE 檔案的作用是什麼？**
- [x] 告訴別人這個專案可以如何被使用與散布
- [ ] 列出專案中所有的機密資料
- [ ] 紀錄每次提交的歷史

> 解析：授權檔案明確規定使用、修改與再散布的條件；沒有它，別人依法不能随意使用。

**3. 建立新專案時，第一次提交最常見的訊息是？**
- [x] `Initial commit`
- [ ] `asdf`
- [ ] `final final v3`

> 解析：專案第一次提交常寫 `Initial commit` 或 `Initial commit: add ...`。

**4. 下列哪一個檔案應在專案一開始就建立？**
- [x] `.gitignore`
- [ ] `debug.log`
- [ ] 個人密碼檔案

> 解析：`.gitignore` 應及早建立，避免系統檔、快取或機密檔案被追蹤。
:::

## 10-2 貢獻開源：fork → clone → 分支 → PR

想對別人的開源專案貢獻一份心力（例如修正文件錯字），通常你沒有直接修改對方儲存庫的權限。標準做法是：

```text
 ① 在 GitHub 按「Fork」        → 在自己的帳號下複製一份
 ② git clone 自己的 fork       → 下載到電腦
 ③ 加上 upstream 遠端           → 指向原作者的儲存庫
 ④ 開分支、修改、commit          → 在自己的 fork 裡改
 ⑤ git push 到自己的 fork
 ⑥ 對原作者的專案開 Pull Request
```

**第一步：Fork。** 在原本的專案頁面按右上角的「Fork」，GitHub 會在你的帳號下建立同名儲存庫，例如 `你的帳號/專案名`。

**第二步：Clone 自己的 fork。**

```bash
git clone git@github.com:你的帳號/專案名.git
cd 專案名
```

**第三步：加上 upstream（上游）。** `origin` 指向你自己的 fork；`upstream` 指向原作者的專案。這樣你就能隨時把原作者的新更新抓下來：

```bash
git remote add upstream https://github.com/原作者/專案名.git
git remote -v
```

你應該看到：

```text
origin    git@github.com:你的帳號/專案名.git (fetch/push)
upstream  https://github.com/原作者/專案名.git (fetch/push)
```

**第四步：開分支修改。**

```bash
git switch -c fix/typo-in-readme
# 修改檔案
git add README.md
git commit -m "docs: fix typo in installation section"
```

**第五步：推送到自己的 fork。**

```bash
git push -u origin fix/typo-in-readme
```

**第六步：開 PR。** 到你 fork 的 GitHub 頁面，會出現「Compare & pull request」；開 PR 時要注意：

- **base repository** 選原作者的專案，**base branch** 通常是 `main`。
- **head repository** 是你的 fork，**compare branch** 是你的 `fix/typo-in-readme`。
- PR 說明寫清楚「改了什麼、為什麼」，並依該專案的貢獻指南（`CONTRIBUTING.md`）的要求。

開源專案通常有貢獻規範：先讀 `CONTRIBUTING.md`、在 Issue 討論後再動工、遵守 commit 訊息格式、不要一次改太多。這些禮貌與流程，能讓你的 PR 更快被接受。

:::tip[💡 小技巧]
送 PR 前，先 **同步一次 upstream**（下一節），並用 `git log --oneline upstream/main..HEAD` 確認你的分支只有你這次的修改。
:::

:::warning[⚠️ 常見錯誤]
很多人 fork 後只設了 `origin`，忘了加 `upstream`。這樣之後無法取得原作者的最新更新，PR 很容易有衝突或落後。此外，請**從自己的 feature 分支**發 PR，不要從你的 main 發——你的 main 會隨著同步上游而變動，容易夾帶無關的提交。
:::

:::example[📝 例題 1：origin 與 upstream 的分別]
**題目**：小美 fork 了一個專案後，加上了 `upstream` 遠端。請問 `origin` 與 `upstream` 各指向誰？

**步驟**：

1. `origin` 是她 clone 的來源，也就是她自己的 fork：`你的帳號/專案名`。
2. `upstream` 是她新增的遠端，指向原作者的專案。
3. 兩者都可以用來 fetch；但她通常只能 push 到自己的 `origin`。

**解答**：`origin` 指向自己的 fork；`upstream` 指向原作者的專案。
:::

:::example[📝 例題 2：PR 的 base 與 compare]
**題目**：小華要對原作者的專案開 PR，他的分支是 fork 裡的 `fix/typo-in-readme`。GitHub 的 base 與 compare 應該分別選什麼？

**步驟**：

1. 要被合併進去的是原作者的專案 → base 選原作者的 repository 的 `main`。
2. 提供變更的是小華的 fork → head/compare 選自己的 fork 與 `fix/typo-in-readme`。
3. 這時 PR 會顯示兩邊的差異，送出後等待審查。

**解答**：base 是原作者專案的 `main`，compare（head）是小華 fork 的 `fix/typo-in-readme`。
:::

:::quiz[🧠 小測 10-2]
**1. Fork 的動作做了什麼？**
- [x] 在你自己 GitHub 帳號下建立一份專案的複製
- [ ] 把原作者專案刪除
- [ ] 直接把你的修改合併進原專案

> 解析：Fork 會在你的帳號下建立一份副本，之後你才能在自己的副本上修改。

**2. 貢獻開源專案時，`upstream` 遠端通常指向哪裡？**
- [x] 原作者的專案
- [ ] 自己的 fork
- [ ] 自己的電腦硬碟

> 解析：`upstream` 讓你抓取原專案的最新變更；`origin` 通常指向自己的 fork。

**3. 貢獻程式時，最好從哪裡建立分支？**
- [x] 從最新的 `upstream/main` 開一條 feature 分支
- [ ] 直接在自己的 `main` 改，不開分支
- [ ] 從別人的分支 fork 出來

> 解析：先同步 upstream，再開短期分支，PR 的範圍才乾淨、不夾帶無關提交。

**4. 為什麼開 PR 前應先閱讀 `CONTRIBUTING.md`？**
- [x] 它說明專案的貢獻規範、流程與格式要求
- [ ] 它是作者的個人日記
- [ ] 裡面有 GitHub 的帳號密碼

> 解析：每個專案可能有自己的貢獻流程與 commit 格式，先讀才不會白做工。
:::

## 10-3 保持 fork 同步與處理 PR 衝突

開 PR 之後，原作者的 `main` 可能又有新的提交。若你的 PR 顯示有衝突或落後，就需要把 upstream 的最新內容接到你的分支上。

**同步自己的 main（讓 fork 跟上原專案）**

```bash
git switch main
git fetch upstream
git merge upstream/main        # 或 git rebase upstream/main
git push origin main
```

**更新 PR 分支並解決衝突**

```bash
git switch fix/typo-in-readme
git fetch upstream
git rebase upstream/main
# 若出現衝突：編輯檔案 → git add 檔案 → git rebase --continue
git push --force-with-lease
```

最後那一步的 `--force-with-lease` 是因為 rebase 改寫了分支歷史，必須覆蓋遠端的分支；它會先確認遠端沒有人搶先更新，比 `--force` 安全。如果你不想改寫歷史，也可以用 `git merge upstream/main`，這樣會產生一個合併提交，不需要強制推送。

**審查意見回來之後**：持續在同一個分支上修改、commit、push，PR 會自動更新；不要關掉 PR 重開，也盡量不要按「Update branch」然後又 rebase，避免歷史變得混亂。

**重大貢獻的協作流程**：如果任務比較大，最好先在 Issue 提出你的計畫，說明你打算怎麼做，得到維護者同意後再動手。這可以避免你花了一週寫完，對方卻告訴你「這個功能我們不打算加」。

:::tip[💡 小技巧]
PR 卡住時，先看 PR 頁面最下方有没有「This branch has conflicts」。若有，就用上面的 rebase 流程；處理完再留言說「已解決衝突，請再確認」。維護者通常很樂意看到你主動修好。
:::

:::warning[⚠️ 常見錯誤]
`git push --force-with-lease` 只能用在**你自己的分支**（例如自己的 fork 或個人的 feature 分支）。如果你是用別人給你的權限直接推到共享分支，強制推送可能會覆蓋掉同事的提交，這是絕對要避免的。
:::

:::example[📝 例題 1：該用 merge 還是 rebase？]
**題目**：小美的 PR 顯示分支落後 upstream main，她想讓 PR 的歷史保持乾淨的一條線，且這個分支只有她自己在用。她應該用 merge 還是 rebase？

**步驟**：

1. 分支只有她在用，不會影響別人。
2. 要讓歷史保持直線 → 用 `git rebase upstream/main`。
3. rebase 後用 `git push --force-with-lease` 更新遠端分支。

**解答**：使用 rebase：`git fetch upstream` → `git rebase upstream/main` → `git push --force-with-lease`。
:::

:::example[📝 例題 2：為什麼要用 --force-with-lease？]
**題目**：小華要強制更新 PR 分支，有人建議用 `git push --force`，也有人建議 `git push --force-with-lease`。兩者差異是什麼？

**步驟**：

1. `--force` 會無條件覆蓋遠端分支。
2. `--force-with-lease` 會先檢查遠端分支是否仍是你最後看到的狀態，若不是就拒絕推送。
3. 在團隊合作中，後者能避免不小心覆蓋別人剛剛推送的提交。

**解答**：`--force-with-lease` 較安全，它會確認遠端沒有別人新推的提交才覆蓋。
:::

:::quiz[🧠 小測 10-3]
**1. 更新 fork 的 main 並保持與原專案同步，應該從哪個遠端 fetch？**
- [x] `upstream`
- [ ] 自己電腦上的備份
- [ ] 網頁瀏覽器快取

> 解析：`fetch upstream` 取得原作者的最新提交，再合併進本機 main 並推到 origin。

**2. rebase 之後要更新自己的遠端分支，應使用？**
- [x] `git push --force-with-lease`
- [ ] `git push -u`
- [ ] `git push --tags`

> 解析：rebase 改寫歷史，一般 push 會被拒絕；`--force-with-lease` 是較安全的強制推送方式。

**3. PR 收到審查意見後，應該？**
- [x] 在原分支繼續修改、commit、push，PR 會自動更新
- [ ] 關掉 PR 重開
- [ ] 把整個 fork 刪掉

> 解析：原分支的更新會自動反映到 PR，討論紀錄也能保留。

**4. 較大的功能貢獻，比較好的做法是？**
- [x] 先在 Issue 說明計畫，取得維護者同意後再動手
- [ ] 直接寫完再送，對方不接受就算了
- [ ] 每天開一個新 PR

> 解析：先討論可以確認方向，避免花時間做白工，也是尊重維護者的方式。
:::

## 10-4 團隊工作流與一輩子的好習慣

### 三種常見的工作流程

| 名稱 | 做法 | 適合 |
| --- | --- | --- |
| **GitHub Flow** | 只有 `main`；每項工作開短期分支，開 PR，審查後合併，合併後立刻部署 | 小型團隊、持續部署的網站 |
| **Git Flow** | `main`、`develop`、`feature/*`、`release/*`、`hotfix/*` 多條長期分支 | 有明確版本發佈週期的軟體 |
| **Trunk-based Development** | 所有人直接往 `main`（主幹）提交，分支壽命很短，用功能開關控制未完成的功能 | 成熟團隊、頻繁部署 |

對剛開始的團隊，**GitHub Flow** 通常最簡單也最實用：一切都以 `main` 為準，分支壽命短、勤於合併。複雜的分支策略等遇到「需要同時維護多個版本」時再考慮。

### 一輩子的好習慣（帶走這份清單）

1. **工作前 `git pull`，工作後 `git push`**：讓你和大家的版本保持同步。
2. **常 commit、小 commit**：每個提交只做一件事、說一個故事。
3. **寫清楚 commit 訊息**：祈使句、說原因，必要時用 Conventional Commits。
4. **主線不動手**：在 `main` 上不直接開發，開分支、開 PR。
5. **推送前檢查**：`git status` → `git diff --staged` → 再 commit。
6. **永遠不放機密**：`.gitignore` 擋住 `.env`、金鑰；外洩時先換金鑰。
7. **寫好 .gitignore 與 README**：讓專案乾淨、讓人看得懂。
8. **合併後刪除分支**：保持清單清爽。
9. **重要版本打標籤**：`git tag -a v1.0.0 -m "..."`。
10. **搞砸時先 `git reflog`**：別急著手忙腳亂。

### 常用指令速查表

| 目的 | 指令 |
| --- | --- |
| 複製遠端儲存庫 | `git clone <網址>` |
| 建立儲存庫 | `git init` |
| 查看狀態 | `git status` |
| 加入暫存區 | `git add <檔案>` |
| 提交 | `git commit -m "訊息"` |
| 查看差異 | `git diff`／`git diff --staged` |
| 查看歷史 | `git log --oneline --graph --all` |
| 建立並切換分支 | `git switch -c <名稱>` |
| 合併分支 | `git merge <名稱>` |
| 推送 | `git push` |
| 抓取並合併 | `git pull` |
| 暫存未完成的修改 | `git stash`／`git stash pop` |
| 改寫最後一個提交 | `git commit --amend` |
| 整理歷史 | `git rebase -i HEAD~3` |
| 找出壞掉的提交 | `git bisect` |
| 搶救提交 | `git reflog` |
| 打標籤 | `git tag -a v1.0.0 -m "訊息"` |

:::tip[💡 小技巧]
把這份速查表存到你的筆記裡，前幾週照著用；不需要一次背完所有指令——常用的五個（`status`、`add`、`commit`、`switch`、`push`）每天用到自然就會了。
:::

:::warning[⚠️ 常見錯誤]
不要因為「團隊用某個流程」就照抄所有細節。流程是為了解決問題（例如版本多、部署頻繁）才存在的；小團隊硬套複雜的 Git Flow，反而會增加負擔。從簡單的 GitHub Flow 開始，遇到痛點再調整。
:::

:::example[📝 例題 1：選哪一個流程？]
**題目**：小美和三個同學要一起做期末專案，一週後要交，沒有什麼版本發布流程。他們適合哪一種工作流程？

**步驟**：

1. 人數少、時間短、只有一個要交的版本。
2. 需要簡單、快速、容易學的流程。
3. GitHub Flow：main 為主、每人開分支、開 PR、審查後合併。

**解答**：GitHub Flow。
:::

:::example[📝 例題 2：使用速查表]
**題目**：小華要做的四件事：(a) 把別人的專案下載到新電腦；(b) 查看目前已修改了什麼；(c) 開新分支 `fix/error` 並切換；(d) 把提交推上 GitHub。請寫出對應的指令。

**步驟**：

1. 下載整份專案 → `git clone <網址>`。
2. 查看修改 → `git status`（要看內容用 `git diff`）。
3. 開分支並切換 → `git switch -c fix/error`。
4. 推送 → `git push`。

**解答**：(a) `git clone <網址>`；(b) `git status`／`git diff`；(c) `git switch -c fix/error`；(d) `git push`。
:::

:::quiz[🧠 小測 10-4]
**1. 「只有 main 一條主線、每項工作開短期分支、開 PR 審查後合併」是哪一種工作流程？**
- [x] GitHub Flow
- [ ] Git Flow
- [ ] Trunk-based Development

> 解析：GitHub Flow 的特色是簡單、以 main 為主、短期分支搭配 PR；Git Flow 則有多條長期分支。

**2. Git Flow 比 GitHub Flow 多出哪幾種長期分支？**
- [x] `develop`、`release/*`、`hotfix/*` 等
- [ ] `README` 與 `LICENSE`
- [ ] `origin` 與 `upstream`

> 解析：Git Flow 以 develop 為開發主線，並有 release 與 hotfix 分支處理發佈與緊急修正。

**3. 下列哪一項是本書強調的一輩子的好習慣？**
- [x] 工作前 pull、工作後 push，並經常做小 commit
- [ ] 把密碼 commit 進去方便同事使用
- [ ] 每次都直接把 main 刪掉重建

> 解析：保持同步、小步提交、不提交機密，是長期最有效的習慣。

**4. Trunk-based Development 的特色是什麼？**
- [x] 大家頻繁直接往主幹提交，分支壽命極短，未完成的功能用開關控制
- [ ] 每個功能都要開好幾個月的分支
- [ ] 不使用版本控制

> 解析：trunk-based 強調短週期整合，減少長期分支的分歧；需要良好的自動化測試搭配。
:::

:::try[🧪 試試看]
這是一個完整的收尾練習：

1. 用 `mkdir`、`git init` 從零建立一個新專案 `my-portfolio`，建立 `README.md`、`LICENSE`（MIT 文字可上網查詢）、`.gitignore`，做第一次 commit。
2. 推到 GitHub，確認網頁顯示正常。
3. 在 GitHub 上找一個你可以改的小錯字（例如文件的錯字）。依照 10-2：Fork → clone → 加 `upstream` → 開分支 → 修改 → push → 開 PR。
4. 用 `git remote -v` 確認 `origin` 與 `upstream` 都正確。
5. 如果 PR 上出現衝突或落後，照 10-3 的步驟用 `rebase upstream/main` 處理，並用 `git push --force-with-lease` 更新。
:::

:::challenge[🔥 挑戰題]
1. 在你自己的專案中建立一條分支 `feature/tagline`，在 README 加一句標語、開 PR、請朋友或自己寫 review 意見、修改後合併。
2. 按照 `CONTRIBUTING.md` 的風格寫一個自己的貢獻指南，放在 `.github/CONTRIBUTING.md`，並用 `docs:` 提交。
3. 用 `git log --oneline --graph --all --decorate` 產出你整個練習專案的歷史圖，拍照或存下來留作紀念——你已經從 `git init` 一路走到與開源社群協作了！
:::

:::key[🔑 名詞卡]
**Fork**：在 GitHub 上把別人的儲存庫複製一份到自己帳號下。**upstream**：指向原專案的遠端別名。**GitHub Flow**：以 main 為主、短期分支搭配 PR 的簡潔流程。**Git Flow**：包含 develop、release、hotfix 等多條長期分支的流程。**Trunk-based Development**：頻繁直接整合到主幹的開發方式。**CONTRIBUTING.md**：專案給貢獻者的規範說明。**`--force-with-lease`**：較安全的強制推送。**`Initial commit`**：專案第一次提交的常見訊息。**README.md**：專案的門面說明。**LICENSE**：專案的授權條款。
:::

:::exam[🏆 大測：第 10 章]
**1. 想要讓別人可以使用你的公開專案，應該加上哪個檔案？**
- [x] LICENSE
- [ ] `.gitattributes`
- [ ] `debug.log`

> 解析：沒有 LICENSE 代表保留所有權利；加上授權檔案才能明確讓別人使用與修改。

**2. Fork 之後，你自己的儲存庫位在哪裡？**
- [x] 你的 GitHub 帳號下
- [ ] 原作者的硬碟裡
- [ ] 網頁瀏覽器快取中

> 解析：Fork 是在自己帳號下建立的副本，你可以自由推送；要合併回原專案則需透過 PR。

**3. 把原專案的最新提交抓到自己電腦，應從哪個遠端 fetch？**
- [x] `upstream`
- [ ] `origin`（自己的 fork）
- [ ] 任一國家／地區的伺服器

> 解析：`upstream` 指向原作者的專案；`origin` 指向自己的 fork。

**4. 你的 PR 分支落後於 upstream/main，且只有你在使用這個分支，想保持直線歷史。建議？**
- [x] `git fetch upstream` → `git rebase upstream/main` → `git push --force-with-lease`
- [ ] 刪除 fork 重新開始
- [ ] `git push --force` 到 upstream/main

> 解析：rebase 可把分支接到最新上游；更新遠端分支需要 force-with-lease。

**5. 為什麼鼓勵先開 Issue 討論再動工？**
- [x] 可以確認方向與需求，避免做白工，也尊重維護者
- [ ] 這樣就不需要 commit
- [ ] 這是 GitHub 的強制規定

> 解析：大型貢獻先討論可以節省彼此時間，是最基本也最重要的協作禮儀。

**6. 哪一種工作流程最適合剛開始的小團隊？**
- [x] GitHub Flow
- [ ] 完全沒有流程
- [ ] 每個功能都開一個月以上的分支

> 解析：GitHub Flow 簡單清楚，以 main 為主搭配短期分支與 PR，適合剛起步的團隊。

**7. Git Flow 中的 `hotfix/*` 分支是用來做什麼？**
- [x] 緊急修正正式版本的問題
- [ ] 儲存使用者的密碼
- [ ] 新增專案的首頁說明

> 解析：hotfix 分支從正式版本的 main 開出來，修完後合併回 main 與 develop。

**8. `git push --force-with-lease` 比 `--force` 安全的原因是什麼？**
- [x] 它會確認遠端沒有別人新推送的提交，才覆蓋
- [ ] 它會自動備份所有檔案
- [ ] 它會把分支設為唯讀

> 解析：force-with-lease 比對遠端的追蹤狀態，避免覆蓋掉別人的新提交。

**9. 在新專案 `my-tool` 中，下列哪個順序是正確的？**
- [x] 建立資料夾 → `git init` → 建立 README 等 → `git add .` → `git commit`
- [ ] `git commit` → `git init` → 建立資料夾
- [ ] `git push` → 建立 README → `git init`

> 解析：先初始化再建立檔案，接著 add 與 commit，之後才是 remote 與 push。

**10. 關於 Trunk-based Development，下列敘述何者正確？**
- [x] 分支壽命短、頻繁整合，靠自動化測試與功能開關維持品質
- [ ] 每個功能都要開一條存在半年的分支
- [ ] 不需要任何提交歷史

> 解析：trunk-based 強調高頻整合與小批量，需要自動化檢查搭配。

**11. 下列哪一句最能代表本書的核心？**
- [x] 小步提交、頻繁同步、清楚的訊息，加上不怕失敗的復原工具
- [ ] 一次改一百個檔案再一次提交
- [ ] 把密碼和金鑰一起 commit 方便別人使用

> 解析：Git 的價值在於讓你能安全地改變與協作——這就是本書從頭到尾的主題。
:::
