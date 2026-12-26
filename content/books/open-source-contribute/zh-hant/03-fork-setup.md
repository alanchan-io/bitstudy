---
title: 'Fork、Clone 與本地環境'
order: 3
level: 2
minutes: 20
summary: '學會在 GitHub 上 Fork 專案、Clone 到本機、設定 upstream 與 origin 並同步上游更新，建立獨立分支、安裝相依與執行專案，最後排查常見的環境與權限問題。'
---

:::note[📌 本章重點]
選好議題之後，下一步是把專案安全地搬到自己的電腦。本章沿著「Fork → Clone → 設定遠端 → 同步上游 → 建立分支 → 跑起來」這條路線，說明三個儲存庫（上游、你的 Fork、本機）各自的角色，如何用 `origin` 與 `upstream` 保持同步，怎麼在不汙染主線的前提下建立工作分支並執行專案，最後學會有條理地排查權限、相依與版本問題。
:::

## 3-1 Fork 與上游倉庫的關係

在 GitHub 上按下 **Fork** 按鈕，會建立一份**屬於你個人帳號**的完整倉庫副本。它複製了程式碼、commit 歷史、分支與標籤，但不會複製原專案的 Issue、Pull Request、Actions 紀錄、Star 與討論區——那些是社群互動狀態，不屬於 Git 資料本身。Fork 之後，你對這份副本擁有完整的管理權限，可以自由建立分支、送出 commit、推送更新；但對原專案（除非受邀成為協作者）仍然沒有直接寫入的權限。

原作者的倉庫稱為**上游倉庫（upstream repository）**，它是專案的權威版本。全世界的貢獻者都不斷把修正送進上游，因此你的 Fork 會隨著時間落後。理解「上游 → 你的 Fork → 本機」三者之間的關係，是整個開源協作流程的地基：

| 角色 | 所在位置 | 誰能直接 push | 在流程中的定位 |
| --- | --- | --- | --- |
| 上游倉庫（upstream） | 原作者或組織的帳號 | 維護者與受邀協作者 | 權威版本，合併 Pull Request 的目標 |
| 你的 Fork（origin） | 你的個人帳號 | 只有你自己 | 工作副本，送出 Pull Request 的來源 |
| 本機儲存庫（local） | 你的電腦 | 只有你自己 | 實際修改程式、執行測試的地方 |

資料流是單向遞進、再以 Pull Request 回饋的封閉迴圈：**上游的新 commit 先抓回本機，本機的改動再推到你的 Fork，最後由你的 Fork 向上游提出 Pull Request**。重點在於，上游與你的 Fork 之間**不會自動同步**；兩者要保持一致，必須經由本機中轉，或是在 GitHub 的 Fork 頁面上手動按「Sync fork」。

Fork 之前，建議先花幾分鐘觀察專案健康度：最近一次 commit 是什麼時候、有沒有 `CONTRIBUTING.md`、授權條款是否清楚、Issue 與 PR 是否有人回覆。一個仍在運轉、對新手友善的專案，能讓你的第一份貢獻順利得多。

| 檢查項目 | 為什麼重要 |
| --- | --- |
| 最近 commit 時間 | 太久沒更新可能已停止維護，PR 容易無人審查 |
| `CONTRIBUTING.md` | 說明環境要求、分支與提交慣例，能少走很多彎路 |
| `LICENSE` | 決定程式碼如何被使用與散布，沒有授權的專案不宜貢獻 |
| Issue 與 PR 回覆狀況 | 反映維護者是否活躍、對新人是否友善 |
| 是否已有相同 Fork | 同一帳號對同一專案通常只保留一份 Fork，重複 fork 沒有好處 |

最後要分辨兩個常被混用的詞：**Fork 在雲端，Clone 在本機**。Fork 是 GitHub 伺服器上的副本建立動作，Clone 則是把某個遠端倉庫下載到你的硬碟。兩件事都要做，但它們解決的是不同的問題。

:::tip[💡 小技巧]
Fork 完成後，很快就要把上游倉庫登錄為第二個遠端（下一節的 `upstream`）。也可以在 GitHub 的 Fork 頁面使用「Sync fork」按鈕手動同步，但學會指令後，任何時候都能精準控制同步的時機與方式。
:::

:::warning[⚠️ 常見錯誤]
最常見的誤解是「Fork 之後會自動跟上上游更新」，以及「改完可以直接 push 到原專案」。Fork 只是建立當下的快照，上游有新 commit 時你的副本不會自己變動；而對上游沒有寫入權限時，直接 push 只會收到拒絕。正確做法是同步到本機、推到自己的 Fork，再開 Pull Request。
:::

:::example[📝 例題 1：分辨三個儲存庫的角色]
**題目**：小安在 GitHub 上看到 `alanchan-io/bitstudy`，於是按下 Fork，得到 `xiaonan/bitstudy`，接著把它下載到電腦的 `~/projects/bitstudy`。請指出這三者分別是 upstream、origin 還是 local，並說明小安修改後應該 push 到哪裡。

**步驟**：

1. `alanchan-io/bitstudy` 是原作者的倉庫，也就是上游（upstream）。
2. `xiaonan/bitstudy` 是小安帳號下的副本，對小安的本機而言是 origin。
3. `~/projects/bitstudy` 在硬碟上，是本機儲存庫（local）。
4. Push 的目標必須是自己有寫入權限的遠端，也就是 `xiaonan/bitstudy`（origin）。

**解答**：上游是 `alanchan-io/bitstudy`，origin 是 `xiaonan/bitstudy`，local 是 `~/projects/bitstudy`。小安應把改動 push 到 origin，再從 origin 向上游提出 Pull Request；直接推往上游既無權限，也不符合協作流程。
:::

:::example[📝 例題 2：Fork 之前該不該先檢查？]
**題目**：小華找到一個看似合適的專案，但最後一次 commit 是一年多前，倉庫裡沒有 `LICENSE`，Issue 也無人回覆。他問：「反正只是先 Fork 來玩，可以直接開始嗎？」請給出建議與理由。

**步驟**：

1. 檢查活躍度：一年多沒有 commit，代表維護者可能已不再處理 PR。
2. 檢查授權：沒有 `LICENSE` 的專案，法律上預設保留所有權利，貢獻與重用都有疑慮。
3. 檢查回應：Issue 無人回覆，遇到問題時很可能得不到協助。
4. 綜合判斷：投入時間前應先換一個活躍且有明確授權的專案，或先在 Issue 禮貌詢問是否已停止維護。

**解答**：不建議直接投入。少數放了很久的專案仍會復活，但對第一次貢獻的人而言，風險太高。較穩妥的作法是優先挑選近幾個月有更新、具備 `CONTRIBUTING.md` 與 `LICENSE`、且維護者會回覆 Issue 的專案，把心力花在能被審查與合併的貢獻上。
:::

:::quiz[🧠 小測 3-1]
**1. 在 GitHub 上按下 Fork 之後，會得到什麼？**
- [x] 一份位於自己帳號下、可自由 push 的倉庫副本
- [ ] 原專案的共同維護者權限
- [ ] 直接下載到硬碟的工作目錄

> 解析：Fork 是在雲端建立屬於自己的副本，包含程式碼與歷史，但不授予原專案的寫入權限，也不等於本機的 Clone。

**2. 關於上游倉庫與你的 Fork，下列敘述何者正確？**
- [x] 上游有新 commit 時，你的 Fork 不會自動更新，需要主動同步
- [ ] 兩者會自動保持完全一致
- [ ] 上游的 Issue 與 Star 也會一併複製到 Fork

> 解析：Fork 是建立當下的快照，需經由本機或 GitHub 的 Sync fork 手動同步；Issue、PR、Star 等社群狀態不會被複製。

**3. 小美想把修正送回原專案，正確的路徑是什麼？**
- [x] 先 push 到自己的 Fork，再從 Fork 向原專案提出 Pull Request
- [ ] 直接 push 到上游倉庫的 main 分支
- [ ] 只要在本機 commit，原專案就會收到通知

> 解析：貢獻者通常沒有上游的寫入權限，需先把改動推到自己的 Fork，再以 Pull Request 請求上游合併；本機 commit 不會自動通知任何人。
:::

## 3-2 Clone、remote 與同步上游

**Clone** 是把遠端倉庫完整下載到本機的動作，會同時取得工作目錄與 `.git` 裡的全部歷史。這裡有一個關鍵細節：**`git clone` 的網址要指向你自己的 Fork，而不是上游倉庫**。若不小心 clone 了上游，本機雖然能正常讀取，但之後 push 時會因沒有權限而失敗。

Clone 完成後，Git 會自動把「克隆來源」登錄為名為 `origin` 的**遠端（remote）**。對貢獻者而言，`origin` 指自己的 Fork；接著要再手動加入第二個遠端 `upstream` 指向原專案。有了這兩個別名，本機就能一邊從上游取回最新進度，一邊把成果推回自己的 Fork。

| 指令 | 用途 |
| --- | --- |
| `git remote -v` | 列出所有遠端的名稱與 fetch／push 網址 |
| `git remote add upstream <網址>` | 新增指向上游倉庫的遠端別名 |
| `git remote set-url origin <網址>` | 修正 origin 指向的網址（例如 clone 錯時） |
| `git fetch upstream` | 下載上游的新 commit 與分支，不改動工作目錄 |
| `git merge upstream/main` | 把已抓取的上游 main 合併進目前分支 |
| `git pull --rebase upstream main` | 抓回上游並將自己的 commit 重新接在最新進度之上 |
| `git branch -vv` | 查看各分支的追蹤遠端與領先／落後狀態 |

同步上游的標準順序是：**先 `git fetch upstream` 下載新物件，確認目前分支，再合併或 rebase，最後 `git push origin main`**。`fetch` 只更新遠端追蹤分支（如 `upstream/main`），不會動到你正在編輯的檔案，因此非常安全；相對地，`git pull` 等於「fetch 加自動合併」，在工作目錄還沒清理乾淨時容易冒出預期外的合併 commit。

下面的指令示範從 Clone、登錄 `upstream` 到同步 `main` 的完整流程（請把 `YOUR-NAME`、`ORG`、`PROJECT` 換成實際帳號與專案名稱）：

```bash
# Clone your fork, not the upstream repository
git clone https://github.com/YOUR-NAME/PROJECT.git
cd PROJECT

# Register the upstream repository for future syncs
git remote add upstream https://github.com/ORG/PROJECT.git
git remote -v

# Fetch upstream updates and bring main up to date
git fetch upstream
git checkout main
git merge upstream/main
git push origin main
```

同步的時機同樣重要：**每次準備開新分支之前、以及每次送出 Pull Request 之前**，都先同步一次 `main`。上游若在此期間合併了別人的改動，提前同步能讓你的分支建立在最新基礎上，大幅降低合併衝突的機會。

| 動作 | 是否改動工作目錄 | 典型使用時機 |
| --- | --- | --- |
| `git fetch upstream` | 否 | 想先看看上游有什麼更新，再決定怎麼處理 |
| `git merge upstream/main` | 是（產生合併 commit） | 上游與本機各自有改動，需保留兩邊歷史 |
| `git pull --rebase upstream main` | 是（重放本機 commit） | 本機 commit 還未推送，想維持線性歷史 |
| `git push origin main` | 否（更新遠端） | 把同步後的 main 推回自己的 Fork |

:::tip[💡 小技巧]
隨時用 `git remote -v` 確認 `origin` 指向自己、`upstream` 指向官方。若當初不小心 clone 了上游，不必刪掉重來，執行 `git remote set-url origin https://github.com/YOUR-NAME/PROJECT.git` 就能把 origin 改回自己的 Fork，再補上 `upstream` 即可。
:::

:::warning[⚠️ 常見錯誤]
不要在 `main` 上直接修改檔案並當成 PR 的內容，也不要在還有未提交改動時對上游執行 `git pull` 或 `git merge`。前者會讓主線與上游分岔、日後難以同步，後者則可能引發非快轉衝突或把混雜的改動帶進合併。動手前先用 `git status` 確認工作目錄乾淨，再開一條獨立分支。
:::

:::example[📝 例題 1：從 git remote -v 找出 clone 錯了沒]
**題目**：小華照著教學操作後執行 `git remote -v`，看到下面兩行：

```text
origin  https://github.com/ORG/PROJECT.git (fetch)
origin  https://github.com/ORG/PROJECT.git (push)
```

他打算改完後 push，請問會發生什麼事？該怎麼修正？

**步驟**：

1. `origin` 只有一個，且指向 `ORG/PROJECT`，也就是上游倉庫，而不是小華自己的 Fork。
2. 小華對 `ORG/PROJECT` 沒有寫入權限，push 時會收到 `Permission denied` 之類的錯誤。
3. 用 `git remote set-url origin https://github.com/XIAOHUA/PROJECT.git` 改指向自己的 Fork。
4. 再執行 `git remote add upstream https://github.com/ORG/PROJECT.git`，把官方倉庫登錄為 upstream。

**解答**：他 clone 到了上游而非自己的 Fork，直接 push 會被拒絕。修正方式是先把 `origin` 的網址改為自己的 Fork，再新增 `upstream` 指向 `ORG/PROJECT`，最後用 `git remote -v` 確認兩個遠端各自正確。
:::

:::example[📝 例題 2：PR 前如何安全同步上游]
**題目**：小安在兩天前同步過 `main`，今天準備送 PR。執行 `git fetch upstream` 後發現 `upstream/main` 多了 3 個 commit，而自己的 `main` 沒有任何本機改動。請寫出最合適的同步步驟。

**步驟**：

1. 先確認工作目錄乾淨：`git status`。
2. 切到主線：`git checkout main`。
3. 上游已 fetch，直接合併（此時會是快轉合併，不會產生合併 commit）：`git merge upstream/main`。
4. 把更新後的 main 推回自己的 Fork：`git push origin main`。
5. 之後再從最新的 main 建立工作分支。

**解答**：依序執行 `git status`、`git checkout main`、`git merge upstream/main`、`git push origin main`。因為 `main` 沒有本機 commit，合併會是快轉（fast-forward），歷史保持乾淨；接著再開新分支，就能避免基于舊版本開發所帶來的衝突。
:::

:::quiz[🧠 小測 3-2]
**1. Clone 開源專案時，`git clone` 的網址應該指向哪裡？**
- [x] 自己帳號下的 Fork
- [ ] 上游倉庫
- [ ] 任意一位貢獻者的本機資料夾

> 解析：Clone 自己的 Fork 才會讓 `origin` 指向有寫入權限的遠端；clone 上游雖然能讀取，但之後無法 push 自己的改動。

**2. `git fetch upstream` 與 `git pull` 的關鍵差別是什麼？**
- [x] `fetch` 只下載更新、不改動工作目錄；`pull` 會額外自動合併
- [ ] `fetch` 會自動 push 到 origin；`pull` 不會
- [ ] 兩者完全一樣，只是拼字不同

> 解析：`fetch` 安全地把遠端新物件抓回來，讓你先檢視再決定合併方式；`pull` 則是 fetch 加上合併，可能在未清理的工作目錄上造成意外衝突。

**3. 要讓本機同時能「取回上游更新」與「推送自己的改動」，遠端該如何設定？**
- [x] `origin` 指向自己的 Fork，`upstream` 指向原專案
- [ ] 兩個遠端都指向原專案
- [ ] 只需要一個 origin，不必設 upstream

> 解析：origin 是 clone 時自動建立、指向自己的 Fork，用於 push；upstream 需手動加入、指向原專案，用於 fetch 同步，兩者分工清楚。
:::

## 3-3 建立分支與執行專案

有了乾淨且與上游同步的 `main`，接著要為這個議題開一條**獨立分支（branch）**。分支像是一條平行時光線：你在上面做任何修改、commit、甚至實驗失敗，都不會影響 `main`，也不會干擾其他同時進行的任務。等改動驗證完成，再以這條分支提出 Pull Request，審查者看到的就是乾淨、聚焦的差異。

分支名稱建議簡短且能表達目的，常見慣例是用前綴標示類型，必要時帶上議題編號：

| 前綴 | 適用情境 | 範例 |
| --- | --- | --- |
| `fix/` | 修正臭蟲、錯字或錯誤行為 | `fix/issue-42-typo` |
| `feat/` | 新增功能 | `feat/add-search-filter` |
| `docs/` | 文件、教程或翻譯 | `docs/update-readme` |
| `test/` | 補充或調整測試 | `test/parser-edge-cases` |
| `chore/` | 建置設定、相依升級等雜務 | `chore/bump-deps` |

開好分支後，下一個關卡是**讓專案在本機跑起來**。第一次接觸一個專案，別急著改程式，先讀 `README.md` 的「Getting Started／Development」與 `CONTRIBUTING.md` 的環境要求，確認需要哪個語言版本與工具，再依序安裝相依、設定環境變數、執行測試。

| 設定檔 | 它告訴你的事 |
| --- | --- |
| `README.md` | 專案用途、安裝與啟動步驟、基本用法 |
| `CONTRIBUTING.md` | 開發環境、分支與提交規範、測試指令 |
| `package.json` | Node.js 的 scripts、相依套件與要求的 Node 版本 |
| `pyproject.toml`／`requirements.txt` | Python 的相依套件與開發工具 |
| `.env.example` | 需要哪些環境變數，複製為 `.env` 後填入本機值 |
| `.gitignore` | 哪些檔案不該被版本控制（如 `node_modules`、`.env`） |
| `.nvmrc`／`.python-version` | 建議使用的語言版本，可用 nvm、pyenv 對齊 |

以 BitStudy 倉庫本身為例，它使用 Node.js 與 Astro：先執行 `npm install` 安裝相依，再執行 `npm run dev` 啟動本機伺服器（預設 `http://localhost:4321`），教材內容則可用 `python scripts/validate-content.py` 檢查。不同的專案有不同的指令，關鍵是**照著專案文件走，而不是憑印象猜**。

下面的指令示範從同步後的主線開出工作分支，再安裝相依並跑過測試與開發伺服器（實際指令請依專案的 `README.md` 調整）：

```bash
# Create a topic branch from an up-to-date main
git checkout main
git pull --rebase upstream main
git checkout -b fix/readme-typo

# Install dependencies and run the project's checks
npm install
npm test
npm run dev
```

若專案提供 `.env.example`，請複製成 `.env` 並填入本機設定；`.env` 通常已列在 `.gitignore` 中，用來存放 API 金鑰或資料庫密碼，絕對不能提交。為了讓結果與 CI 一致，盡量使用與 `CONTRIBUTING.md` 相同的語言版本與測試指令；本機所有檢查都通過，才值得繼續往下修改。

:::tip[💡 小技巧]
在分支名稱带上 Issue 編號（例如 `fix/issue-42-typo`），日後對照討論、回頭補充或撰寫 PR 描述時都很好查。工作到一半需要處理別的事，只要先 commit 或 stash，再 `git checkout main`，之後切回原分支就能無縫接續。
:::

:::warning[⚠️ 常見錯誤]
把 `.env`、API token、`node_modules` 或建置輸出目錄 commit 進倉庫，是新手最常犯的錯誤之一。若不小心提交了機密資訊，**光刪掉檔案並不夠**，因為它仍留在 commit 歷史裡；正確做法是立刻到服務端撤換（rotate）金鑰，再依專案流程清理歷史。
:::

:::example[📝 例題 1：為「修正 README 錯字」建立分支並跑起來]
**題目**：小安認領了「修正 README 一個錯字」的議題，已經完成 Fork、Clone 與同步。請寫出他從開分支到確認本機可執行的完整步驟。

**步驟**：

1. 切到已同步的 `main`：`git checkout main`。
2. 從 main 建立並切換到新分支：`git checkout -b fix/issue-42-typo`。
3. 依 README 安裝相依：`npm install`。
4. 執行測試確認起點是綠燈：`npm test`。
5. 啟動開發伺服器，瀏覽 `http://localhost:4321` 確認頁面正常：`npm run dev`。

**解答**：先確認 main 為最新，再用 `git checkout -b fix/issue-42-typo` 開分支，接著 `npm install`、`npm test`、`npm run dev`。先讓乾淨的起點跑通，之後才改錯字，就能確定任何新出現的錯誤都來自自己的改動，而不是原本的環境問題。
:::

:::example[📝 例題 2：讀懂陌生專案的設定檔]
**題目**：小華第一次Clone 一個 Python 專案，目錄裡有 `README.md`、`pyproject.toml`、`.env.example` 與 `.gitignore`，但沒有 `package.json`。請問他該如何著手安裝與設定？

**步驟**：

1. 先讀 `README.md` 與 `CONTRIBUTING.md`，找出建議的 Python 版本與安裝指令。
2. 看到 `pyproject.toml` 而非 `package.json`，判斷這是 Python 專案，應使用 `pip` 或 `uv` 等工具，而非 `npm`。
3. 複製 `.env.example` 為 `.env`，填入本機所需變數。
4. 對照 `.gitignore` 確認 `.env` 已被忽略，再依文件執行測試（例如 `pytest`）。

**解答**：這是 Python 專案，不是 Node.js 專案。應依 `README.md` 指示以 `pip install -e ".[dev]"`（或文件指定的方式）安裝相依，複製 `.env.example` 為 `.env` 並確認它被 `.gitignore` 忽略，最後執行 `pytest` 驗證。遇到不同生態系時，以專案設定檔與文件為準，不要套用固定模板。
:::

:::quiz[🧠 小測 3-3]
**1. 為什麼建議為每個議題建立獨立分支，而不是直接在 main 上修改？**
- [x] 能隔離改動，讓 main 隨時與上游一致，PR 也只顯示本次變更
- [ ] 因為 Git 不允許在 main 上 commit
- [ ] 分支會自動幫你通過 CI 檢查

> 解析：分支把工作與主線分開，方便並行處理多個議題、隨時同步 main，並讓 Pull Request 的差異範圍清楚可控。

**2. 看到專案裡有 `.env.example`，正確的處理方式是什麼？**
- [x] 複製為 `.env` 填入本機設定，並確認 `.env` 被 `.gitignore` 忽略
- [ ] 直接把 `.env.example` 改名並 commit 上傳
- [ ] 把真實 API 金鑰填進 `.env.example` 再提交

> 解析：`.env.example` 是範本，只放變數名稱；實際值放進本機的 `.env`，且不得提交，以免洩漏機密。

**3. 第一次接手陌生專案，最可靠的起步方式是什麼？**
- [x] 先讀 `README.md` 與 `CONTRIBUTING.md`，依文件安裝相依並執行測試
- [ ] 直接到處試跑 `npm install` 與 `npm run dev`
- [ ] 先隨便改一行程式，看看會不會壞

> 解析：每個專案的語言、版本與指令都不同；先讀文件再照做，才能用正確工具與版本把環境建立起來。
:::

## 3-4 常見環境問題排查

即使照著文件操作，第一次設定環境仍可能卡在權限、版本或相依套件上。排查的關鍵不是背下所有錯誤訊息，而是**建立穩定的順序**：先完整讀懂錯誤訊息，再依「位置 → 版本 → 相依 → 設定 → 權限」逐層檢查。大多數問題都能在這個流程裡被定位。

| 症狀或錯誤訊息 | 可能原因 | 排查指令 | 處理方向 |
| --- | --- | --- | --- |
| `Permission denied (publickey)` | SSH 金鑰未設定或未加入 GitHub | `ssh -T git@github.com` | 設定 SSH key 並加入 GitHub，或改用 HTTPS 網址 |
| `remote: Permission to ORG/PROJECT denied` | push 到了上游，或 clone 錯網址 | `git remote -v` | 確認 `origin` 是自己的 Fork，改推 `origin` |
| `fatal: not a git repository` | 目前不在專案根目錄 | `pwd`、`ls -a` | `cd` 到含有 `.git` 的目錄再操作 |
| `command not found: npm`／`node` | 執行環境未安裝或 PATH 未設定 | `node -v`、`npm -v` | 安裝對應版本、用 nvm 管理，或重開終端機 |
| `Cannot find module`／`ModuleNotFoundError` | 相依未安裝或版本不符 | `npm install`／`pip install -e ".[dev]"` | 在專案根目錄依文件重裝，必要時清掉快取再來 |
| `failed to push some refs` | 遠端有本機沒有的新 commit | `git fetch upstream`、`git status` | 先同步並 rebase／merge，再重新 push |
| `CONFLICT (content)` | 同一檔案同一處被兩邊修改 | `git status` | 手動解衝突、刪掉衝突標記，再 add 與 commit |
| 本機測試通過但 CI 紅燈 | 語言版本、作業系統差異或漏提交檔案 | `git status`、`node -v` | 對齊 CI 設定檔，補上漏掉的 commit |

開始求助之前，先用下面這組指令收集環境資訊，能讓你自己更快找到線索，也讓別人一眼看懂現場狀況：

```bash
# Gather diagnostics before asking for help
pwd
git status
git remote -v
git log --oneline -5
node -v
npm -v

# Test SSH authentication to GitHub
ssh -T git@github.com
```

對開源社群提問時，**把資訊給足**是一種禮貌，也直接影響你多快得到幫助。與其只說「跑不起來」，不如貼出「執行的指令、完整的錯誤訊息、作業系統與工具版本、以及已經試過哪些方法」。同時務必檢查輸出內容有沒有包含 token、密碼或私密 `.env` 值，張貼前先遮罩。

| 回報時應附的資訊 | 範例 |
| --- | --- |
| 完整指令 | `git push origin main` |
| 錯誤原文（不要只截一行） | `remote: Permission to ORG/PROJECT.git denied to xiaohua` |
| 作業系統與版本 | Windows 11、Node.js 22.11、Git 2.47 |
| 已嘗試的步驟 | 已確認 `git remote -v`，origin 指向自己的 Fork |
| 相關設定或分支狀態 | `git status` 與 `git branch -vv` 的輸出 |

:::tip[💡 小技巧]
養成「先跑 `git status`」的反射動作。新手最常見的困惑——站錯目錄、分支切錯、有未提交的改動、檔案忘了加入追蹤——幾乎都能從這一行輸出立刻看明白，比急著重裝環境有效得多。
:::

:::warning[⚠️ 常見錯誤]
把終端機輸出直接貼到公開 Issue，卻沒檢查裡頭是否含有存取 token、私密網址或 `.env` 內容，可能讓機密外洩。另一個常見錯誤是不讀錯誤訊息就反覆重試同一條指令；先停下來讀懂第一行錯誤，通常比再試五次更快解決。
:::

:::example[📝 例題 1：排查 Permission denied (publickey)]
**題目**：小安執行 `git clone git@github.com:XIAOHUA/PROJECT.git` 時出現 `Permission denied (publickey)`。請依序寫出他的排查與解決步驟。

**步驟**：

1. 先確認是否為 SSH 認證問題：`ssh -T git@github.com`，若仍失敗代表本機金鑰未被 GitHub 接受。
2. 檢查本機是否已有金鑰：`ls ~/.ssh`，若沒有則用 `ssh-keygen -t ed25519` 產生。
3. 把公鑰（`~/.ssh/id_ed25519.pub`）加入 GitHub 帳號的 SSH keys 設定。
4. 再跑一次 `ssh -T git@github.com` 確認出現歡迎訊息，然後重新 clone。
5. 若短期內不便設定 SSH，可改用 HTTPS 網址 clone，並依 GitHub 指引設定個人存取權杖（token）。

**解答**：這是 SSH 金鑰尚未設定或未加入 GitHub 所致。依序檢查並加入公鑰後再驗證連線即可；若不想處理 SSH，改用 HTTPS 搭配憑證也是可行替代方案。重點是先看錯誤類型（publickey），不要誤以為是專案網址寫錯。
:::

:::example[📝 例題 2：本機綠燈、CI 卻紅燈]
**題目**：小華本機 `npm test` 全部通過，送出 PR 後 CI 卻在測試步驟失敗。他該如何有條理地找出原因？

**步驟**：

1. 先讀 CI 的錯誤日誌，確認是安裝、型別檢查、Lint 還是測試失敗。
2. 用 `git status` 與 `git diff` 檢查是否漏提交了某個檔案（例如剛新增的測試或設定）。
3. 比對版本：查看 CI 設定檔（如 `.github/workflows/ci.yml`）指定的 Node.js 版本，與本機 `node -v` 是否一致。
4. 比對作業系統與環境變數差異，必要時用 `nvm use` 切到與 CI 相同的版本重跑。
5. 在本機重現失敗後修正，確認再次通過才推送更新。

**解答**：先從 CI 日誌定位失敗階段，再依次檢查「漏提交檔案 → 語言版本不一致 → 作業系統或環境差異」。最常見的原因是本機與 CI 的 Node.js 版本不同，或新增檔案忘記 `git add`；把環境對齊、重現紅燈後修正，而不是反覆推送賭運氣。
:::

:::quiz[🧠 小測 3-4]
**1. 出現 `Permission denied (publickey)` 時，最適合先執行哪個指令確認問題？**
- [x] `ssh -T git@github.com`
- [ ] `git log --oneline`
- [ ] `npm install`

> 解析：這個錯誤與 SSH 認證有關，`ssh -T git@github.com` 可直接測試本機金鑰是否被 GitHub 接受，快速分辨是金鑰問題還是網址問題。

**2. 遇到 `remote: Permission to ORG/PROJECT denied`，最可能的原因是什麼？**
- [x] 試圖 push 到沒有寫入權限的上游，或 origin 指向了上游
- [ ] 本機硬碟空間不足
- [ ] 分支名稱太長

> 解析：這類權限拒絕代表目前推送的遠端不是自己的 Fork；用 `git remote -v` 確認 origin 並改推自己的 Fork 即可。

**3. 在公開 Issue 張貼錯誤訊息前，應該先做什麼？**
- [x] 檢查並遮罩輸出中的 token、密碼與私密環境變數
- [ ] 把整個 `.env` 檔內容貼上，方便別人分析
- [ ] 只貼一行簡短描述，不用附錯誤原文

> 解析：公開張貼機密會造成外洩風險，必須先遮罩；同時應附上完整錯誤原文與環境資訊，才能讓協助者有效判斷。
:::

:::try[🧪 試試看]
挑一個你真正感興趣的開源專案，完整走一遍本週期：按下 Fork → 複製自己 Fork 的網址執行 `git clone` → 加入 `upstream` 遠端 → 用 `git remote -v` 確認兩個遠端 → 從同步後的 `main` 開一條 `docs/` 或 `fix/` 分支 → 依 `README.md` 安裝相依並跑過測試。把 `git remote -v` 與測試結果記下來，作為往後送 PR 的基準。
:::

:::challenge[🔥 挑戰題]
模擬一次「上游落後」的情境：先在工作分支上做一個不影響主線的小改動並 commit，再切回 `main`，執行 `git fetch upstream` 觀察 `upstream/main` 是否有新進度，並比較 `git merge` 與 `git pull --rebase` 在歷史圖形上的差異（可用 `git log --oneline --graph` 查看）。接著故意重現一個本機環境錯誤（例如在不存在的目錄執行 `git status`，或故意用錯遠端 push），不看解答，依「位置 → 版本 → 相依 → 設定 → 權限」的順序自行排查並寫下診斷過程。
:::

:::key[🔑 名詞卡]
**Fork**：在 GitHub 上建立一份屬於自己帳號的遠端倉庫副本。**上游倉庫（upstream）**：原專案的權威倉庫，是Pull Request 的合併目標。**origin**：clone 時自動建立的遠端別名，對貢獻者而言指向自己的 Fork。**Clone**：把遠端倉庫下載到本機，取得工作目錄與完整歷史。**remote**：本機記錄的遠端倉庫別名。**fetch**：只下載遠端更新、不改動工作目錄。**pull**：fetch 加上自動合併。**rebase**：將本機 commit 重新接在另一個分支的最新進度之上。**分支（branch）**：隔離改動的平行開發線。**相依套件（dependency）**：專案執行所需的外部函式庫。**`.env.example`／`.env`**：環境變數範本與本機實際設定檔。**SSH key**：以金鑰對向 GitHub 驗證身分的方式。**non-fast-forward**：遠端有本機缺少的 commit，需先同步才能推送。
:::

:::exam[🏆 大測：第 3 章]
**1. 關於 Fork，下列敘述何者正確？**
- [x] 它會在個人帳號下建立一份含程式碼與歷史的遠端副本
- [ ] 它會自動授予原專案的 push 權限
- [ ] 它會把原專案的 Issue 與 Star 一併複製

> 解析：Fork 建立的是雲端副本，含程式碼與 commit 歷史，但不給予上游寫入權限，也不複製 Issue、PR、Star 等社群狀態。

**2. 上游倉庫、你的 Fork 與本機三者之間，改動要回到上游的正確路徑為何？**
- [x] 本機 push 到你的 Fork，再由你的 Fork 提出 Pull Request 給上游
- [ ] 本機直接 push 到上游
- [ ] 你的 Fork 會自動把 commit 同步到上游

> 解析：Fork 與上游不會自動同步；貢獻者把改動推到自己的 Fork，再以 Pull Request 請求上游合併。

**3. `git clone` 的網址應該指向哪一個倉庫，才能順利 push 自己的改動？**
- [x] 自己帳號下的 Fork
- [ ] 上游倉庫
- [ ] 任一位協作者的本機資料夾

> 解析：Clone 自己的 Fork 會讓 `origin` 指向具寫入權限的遠端；clone 上游會導致後續 push 被拒絕。

**4. 在本機要同時能抓取上游更新與推送自己的成果，遠端別名通常如何配置？**
- [x] `origin` 指向自己的 Fork，`upstream` 指向原專案
- [ ] `origin` 指向原專案，`upstream` 指向自己的 Fork
- [ ] 只需一個遠端，指向原專案即可

> 解析：`origin` 由 clone 自動建立並指向自己的 Fork，用來 push；`upstream` 手動加入並指向原專案，用來 fetch 同步。

**5. 下列哪一個指令只會下載上游更新，而不改動目前的工作目錄？**
- [x] `git fetch upstream`
- [ ] `git pull upstream main`
- [ ] `git merge upstream/main`

> 解析：`fetch` 只更新遠端追蹤分支，安全工作；`pull` 與 `merge` 都會改動目前分支與工作目錄。

**6. 若不小心 clone 了上游倉庫，最簡便的補救方式是什麼？**
- [x] 用 `git remote set-url origin` 改指向自己的 Fork，再新增 `upstream`
- [ ] 刪除本機磁碟並重灌系統
- [ ] 上游倉庫本身改網址

> 解析：遠端別名只是可修改的設定，用 `git remote set-url` 改 origin 並補上 upstream 即可，無須重來。

**7. 送出 Pull Request 之前，為什麼建議先同步 `main`？**
- [x] 讓改動基於上游最新進度，減少合併衝突
- [ ] 讓 CI 自動跳過測試
- [ ] 因為 Git 禁止在舊版 main 上開分支

> 解析：提前同步可避免基于過期程式碼開發，降低與其他已合併改動發生衝突的機會。

**8. 為議題建立獨立分支的主要好處是什麼？**
- [x] 隔離改動、保持 main 與上游一致，並讓 PR 差異聚焦
- [ ] 分支會自動合併到上游
- [ ] 分支可以取代測試

> 解析：分支讓每個任務互不干擾，主線隨時乾淨可同步，審查者也能清楚看見本次變更。

**9. 專案提供 `.env.example`，下列哪個做法是安全的？**
- [x] 複製為 `.env` 填本機值，並確認 `.env` 已列在 `.gitignore`
- [ ] 把真實金鑰填進 `.env.example` 後 commit
- [ ] 把 `.env` 強制加入版本控制以便團隊共用

> 解析：`.env.example` 只放變數名稱，實際機密放本機 `.env` 且不提交；提交機密需立刻撤換金鑰。

**10. 本機測試通過但 CI 紅燈，最合理的第一步是什麼？**
- [x] 讀 CI 錯誤日誌定位失敗階段，再檢查漏提交檔案與版本差異
- [ ] 不加查看就不斷重新推送，碰碰運氣
- [ ] 直接關閉 CI 檢查

> 解析：先從日誌判斷是安裝、Lint 還是測試失敗，再比對 `git status`、語言版本與作業系統差異，才能有根據地修正。
:::
