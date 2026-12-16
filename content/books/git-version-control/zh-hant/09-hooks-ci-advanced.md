---
title: '自動化與進階：hooks、GitHub Actions、大檔案與金鑰安全'
order: 9
level: 3
minutes: 25
summary: '用 Git hooks 在提交前自動檢查、用 GitHub Actions 在雲端跑測試、用 Git LFS 與 submodule 處理大檔和外部專案，並學會避免把機密資料推上 GitHub。'
---

:::note[📌 本章重點]
到目前為止，所有動作都是你手動執行。這一章要看 Git 如何「自動化」：**hooks** 在你 commit 前自動檢查、**GitHub Actions** 在雲端幫每次推送跑測試；再認識處理大檔案的 **Git LFS** 與引入其他專案的 **submodule**，最後學會最重要的安全習慣——不讓密碼與金鑰進入版本控制。
:::

## 9-1 Git hooks：在關鍵時刻自動執行的腳本

**hook（鉤子）** 是一段放在 `.git/hooks/` 裡的腳本，Git 會在特定事件發生時自動執行它。常見的 hook：

| hook | 什麼時候執行 | 常見用途 |
| --- | --- | --- |
| `pre-commit` | `git commit` 執行前 | 執行檢查，發現問題就阻止提交 |
| `commit-msg` | 輸入完 commit 訊息後 | 檢查訊息格式是否符合慣例 |
| `pre-push` | `git push` 執行前 | 推送前先跑測試 |
| `post-commit` | commit 完成後 | 通知、記錄等 |

例如，你想防止不小心把含有 `API_KEY` 的檔案 commit 進去，可以建立 `.git/hooks/pre-commit`：

```bash
#!/bin/sh
if grep -rn "API_KEY=" --include="*.py" .; then
  echo "錯誤：檔案中出現 API_KEY，請移除後再提交"
  exit 1
fi
exit 0
```

`exit 1`（非 0）表示失敗，Git 會中止 commit。macOS／Linux 上要給執行權限：

```bash
chmod +x .git/hooks/pre-commit
```

Windows 上使用 Git for Windows 內建的 Git Bash 也可執行 shell 腳本。`.git/hooks/` 裡的檔案**不會被版本控制追蹤**，所以不能直接分享給隊友。團隊通常會：

- 把 hook 放在專案的 `.githooks/` 資料夾並 commit，再請每人設定 `git config core.hooksPath .githooks`；或
- 使用 Node 生態的 Husky、Python 的 pre-commit 等工具管理。

:::tip[💡 小技巧]
hooks 只在本機有效——它「防止你犯錯」，不是「保護伺服器」的機制。真正的品質關卡還是要靠 GitHub Actions 等伺服器端檢查（下一節）。
:::

:::warning[⚠️ 常見錯誤]
`pre-commit` 腳本的換行與編碼要正確，且要有執行權限；否則 Git 會忽略它而且不會告訴你。如果發現 hook 沒有生效，先確認檔案位於 `.git/hooks/`、名稱完全一致、而且 `chmod +x` 過。
:::

:::example[📝 例題 1：該用哪一個 hook？]
**題目**：小華想確保每次 commit 的訊息都符合 `type: 描述` 的格式。應該用哪一種 hook？

**步驟**：

1. 要檢查的是 commit 訊息，而不是檔案內容。
2. 訊息在 `commit-msg` 階段已經產生。
3. 所以使用 `commit-msg` hook，讀取訊息檔案並驗證格式。

**解答**：`commit-msg` hook。
:::

:::example[📝 例題 2：hook 擋下 commit 了]
**題目**：小美執行 `git commit` 時看到「錯誤：檔案中出現 API_KEY，請移除後再提交」，commit 沒有成功。她應該怎麼做？

**步驟**：

1. 這是 `pre-commit` hook 阻止了提交。
2. 她需要把檔案中的 `API_KEY` 改成從環境變數讀取，或把該檔案加進 `.gitignore`。
3. 修改後重新 `git add`、`git commit`。

**解答**：移除檔案中的金鑰（改用環境變數或加入 `.gitignore`），重新 `git add` 並 commit。
:::

:::quiz[🧠 小測 9-1]
**1. `pre-commit` hook 什麼時候執行？**
- [x] 執行 `git commit` 寫入提交之前
- [ ] 執行 `git push` 之後
- [ ] 開啟電腦時

> 解析：pre-commit 在 commit 實際發生前執行，可用 `exit 1` 阻止有問題的提交。

**2. 下列哪一個 hook 適合用來檢查 commit 訊息格式？**
- [x] `commit-msg`
- [ ] `pre-push`
- [ ] `post-commit`

> 解析：`commit-msg` 在訊息輸入完成後執行，正好可以驗證訊息格式。

**3. 為什麼 `.git/hooks/` 裡的腳本不適合直接分享給團隊？**
- [x] 它們不會被版本控制追蹤
- [ ] 因為 Git 禁止多人使用 hooks
- [ ] 因為它們只能執行一次

> 解析：`.git` 資料夾不會被 commit，因此團隊需把 hook 放在專案資料夾並設定 `core.hooksPath`，或用 Husky／pre-commit 等工具。

**4. 在 hook 腳本中要阻止這次操作繼續，應該怎麼做？**
- [x] 以非 0 的狀態碼結束（例如 `exit 1`）
- [ ] 刪除 `.git` 資料夾
- [ ] 輸出空白訊息

> 解析：Git 依 exit code 判斷成功或失敗；非 0 表示失敗，會中止該次操作。
:::

## 9-2 GitHub Actions：在雲端自動跑測試

**GitHub Actions** 是 GitHub 提供的自動化服務：你可以設定「檔案被推送時、或有人開 PR 時，自動在雲端的電腦上執行某些指令」。最常見的用途是**持續整合（CI）**：自動執行測試、程式碼檢查與建置。

Action 的設定檔案放在專案裡的 `.github/workflows/` 資料夾，副檔名為 `.yml`。例如 `.github/workflows/ci.yml`：

```yaml
name: CI

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: 取得程式碼
        uses: actions/checkout@v4
      - name: 安裝 Python
        uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - name: 安裝依賴
        run: pip install -r requirements.txt
      - name: 執行測試
        run: python -m pytest
```

逐段看：

- `on:`：什麼時候觸發。這裡設定「推到 main 時」與「任何 PR」。
- `jobs:`：要做的工作，每個 job 在獨立的雲端主機上執行。
- `runs-on: ubuntu-latest`：使用的作業系統。
- `steps:`：依序執行的步驟；`uses:` 表示使用現成的 action，`run:` 表示執行指令。

推送後到 GitHub 儲存庫的 **Actions** 分頁，就能看到每次執行的紀錄與結果（綠色勾勾或紅色叉叉）。若在分支保護規則中把這項檢查設為「Required」，檢查失敗時 PR 就無法合併——這是最有效的品質關卡。

:::tip[💡 小技巧]
從搜尋引擎或 GitHub 上的其他專案找到適合的 workflow 範例，修改名稱與指令就能用。常見的 `uses` 套件官方都在 GitHub Actions 的 Marketplace 說明頁有範例。
:::

:::warning[⚠️ 常見錯誤]
Actions 的隱藏成本是「用量」：免費帳戶每月有分鐘數上限（公開儲存庫通常免費）。另外，**不要把密碼或金鑰寫在 yml 裡**；需要機密時，使用儲存庫的 Settings → Secrets and variables 設定 Secrets，並在 workflow 用 `${{ secrets.名稱 }}` 讀取。
:::

:::example[📝 例題 1：什麼時候會跑？]
**題目**：小美的 workflow 設定了 `on: [push, pull_request]`。她在分支上 commit 並 push，Actions 會執行嗎？

**步驟**：

1. `on:` 列出的事件包含 `push` 與 `pull_request`。
2. 她 push 到分支，符合 `push` 事件。
3. 所以會執行一次；之後開 PR 時又會因為 `pull_request` 再執行一次。

**解答**：會。一次因為 push、一次因為 PR 事件。
:::

:::example[📝 例題 2：測試失敗了]
**題目**：小華的 PR 上顯示紅色叉叉，寫著「CI / test failed」。他該怎麼找原因？

**步驟**：

1. 點進 Actions 分頁或 PR 頁面的「Details」。
2. 展開失敗的 job 與步驟，查看錯誤訊息。
3. 到本機執行相同的指令（例如 `python -m pytest`），重現問題、修正、commit 後 push。

**解答**：點進失敗的 job 查看日誌，在本機重現並修正後重新推送。
:::

:::quiz[🧠 小測 9-2]
**1. GitHub Actions 的設定檔案應放在哪裡？**
- [x] `.github/workflows/` 資料夾
- [ ] `docs/` 資料夾
- [ ] `.git/hooks/` 而且命名為 workflow

> 解析：Actions 的 workflow 檔案放在 `.github/workflows/*.yml`，push 後 GitHub 才會讀到。

**2. workflow 檔案中 `on:` 這一段的用途是？**
- [x] 設定什麼事件會觸發這個 workflow
- [ ] 開啟哪一個編輯器
- [ ] 指定作者的名字

> 解析：`on:` 列出觸發事件（例如 push、pull_request）；觸發後才會執行 jobs。

**3. 為什麼要在 PR 上設定「檢查通過才能合併」？**
- [x] 確保測試失敗的變更不會進入 main
- [ ] 讓 PR 的速度變慢
- [ ] 這樣就不需要 commit

> 解析：把 CI 檢查設為 Required，就能在品質把關上擋住有問題的程式碼。

**4. workflow 需要用到密鑰時，正確的做法是？**
- [x] 把密鑰存在 GitHub 的 Secrets 中，在 yml 裡用 `${{ secrets.名稱 }}` 引用
- [ ] 直接把密鑰寫在 yml 檔案裡並 commit
- [ ] 把密鑰貼在 PR 說明中

> 解析：Secrets 會被安全保存，不會出現在日誌中；把密鑰寫進 repo 會公開外洩。
:::

## 9-3 大檔案、子模組與 .gitattributes

**Git LFS（Large File Storage）**：Git 擅長管理文字檔。圖片、影片、設計檔、資料檔等二進位檔很大，每次修改都存一份會讓儲存庫迅速膨脹。Git LFS 把大檔的內容另外存放，儲存庫裡只留下指標，可以妥善管理大檔。

使用方式：

```bash
git lfs install
git lfs track "*.psd"
git add .gitattributes
git commit -m "Configure Git LFS for PSD files"
```

第三行很重要：`.gitattributes` 會記錄哪些檔案由 LFS 管理，必須一起 commit。之後正常 `git add`、`git commit`、`git push` 即可；`git lfs ls-files` 可以查看目前被管理的檔案。

**Submodule（子模組）**：讓你的專案「引用」另一個 Git 儲存庫，例如共用的元件庫或文件。

```bash
git submodule add https://github.com/example/shared-lib.git libs/shared-lib
git commit -m "Add shared-lib as a submodule"
```

它會在專案裡產生 `.gitmodules`，記錄子模組的網址與路徑。別人 clone 時要加 `--recurse-submodules` 才會把子模組一起下載：

```bash
git clone --recurse-submodules <網址>
# 已經 clone 過的專案：
git submodule update --init --recursive
```

**`.gitattributes` 與換行符號**：Windows 用 CRLF 換行、macOS／Linux 用 LF，混用會讓 Git 以為每行都改了。`.gitattributes` 可以統一：

```gitattributes
* text=auto
*.sh text eol=lf
*.bat text eol=crlf
```

`* text=auto` 讓 Git 自動判斷文字檔並標準化換行。

:::tip[💡 小技巧]
上傳大檔案前先問：**這個檔案需要進版本控制嗎？** 如果它可以從別處重新下載（例如影片、套件的壓縮檔、資料庫傾印），通常適合放到雲端硬碟或發布頁，而不是放進 repo。
:::

:::warning[⚠️ 常見錯誤]
如果不小心先把大檔案 commit 了才設定 LFS，LFS 不會自動把歷史上的檔案轉過去，需要額外工具轉換。另外，submodule 對新手較容易困惑（clone 後少了子模組的內容），除非真的需要共用另一個 repo，否則用複製檔案或套件管理工具更簡單。
:::

:::example[📝 例題 1：該用 LFS 嗎？]
**題目**：小美的專案要放進 20 張高解析度的 PSD 設計檔，每張 50 MB。她應該用一般的 Git 還是 Git LFS？

**步驟**：

1. 這些是二進位的大型檔案，每次修改版本都會重新儲存。
2. 一般 Git 會讓儲存庫快速膨脹。
3. Git LFS 會把內容另存，只在 repo 留指標。

**解答**：使用 Git LFS：`git lfs track "*.psd"`，並 commit `.gitattributes`。
:::

:::example[📝 例題 2：為什麼換行變了？]
**題目**：小華在 Windows 上改了一個只有一行內容的程式檔，`git diff` 卻顯示整個檔案每一行都被修改。可能的原因是什麼？

**步驟**：

1. Windows 的編輯器可能把 LF 換成 CRLF。
2. Git 看到每一行的換行符號都不同，就顯示全部修改。
3. 設定 `.gitattributes` 的 `* text=auto`，並統一編輯器換行設定，可以改善。

**解答**：換行符號（CRLF／LF）不一致；用 `.gitattributes` 的 `* text=auto` 標準化。
:::

:::quiz[🧠 小測 9-3]
**1. Git LFS 的主要用途是？**
- [x] 管理大型二進位檔案，避免儲存庫膨脹
- [ ] 加速網路下載
- [ ] 檢查 commit 訊息格式

> 解析：Git LFS 會把大檔內容分開存放，repo 只留指標，適合圖片、影片等檔案。

**2. 使用 Git LFS 之後，必須一起 commit 的檔案是？**
- [x] `.gitattributes`
- [ ] `node_modules`
- [ ] `README.md`

> 解析：`.gitattributes` 記錄哪些檔案型態由 LFS 管理，要一起進版本控制。

**3. 別人要取得含有 submodule 的專案，clone 時應該加什麼選項？**
- [x] `--recurse-submodules`
- [ ] `--all-tags`
- [ ] `--force`

> 解析：加上 `--recurse-submodules` 才會把子模組的內容一併下載；已 clone 的可用 `git submodule update --init`。

**4. `.gitattributes` 中的 `* text=auto` 是做什麼的？**
- [x] 讓 Git 自動判斷文字檔並標準化換行符號
- [ ] 把所有檔案改成二進位
- [ ] 自動建立新的分支

> 解析：`text=auto` 告訴 Git 自動處理文字檔的換行，避免 CRLF 與 LF 混用造成假差異。
:::

## 9-4 安全使用 Git：不要把機密推上 GitHub

這一節是最重要的安全習慣。**commit 不是私人的**：一旦 push 到 GitHub（尤其是公開儲存庫），任何人都能看到你的所有檔案與每一次修改的歷史。

**絕對不能進版本控制的東西：**

- `.env`、設定檔中的密碼、API 金鑰、Token
- 私鑰檔案（例如 `id_rsa`、`id_ed25519`、`.pem`、`.p12`）
- 資料庫備份、客戶個資
- 內部網址或主機登入資訊

**事先預防**（比事後補救容易得多）：

1. 專案一開始就把這些檔案寫進 `.gitignore`。
2. 用 `git status` 與 `git diff --staged` 檢查後再 commit。
3. 程式裡不要把金鑰寫死，改從環境變數讀取：

```python
import os
api_key = os.environ["API_KEY"]
```

4. 加上 `pre-commit` hook 或 GitHub 的 Secret scanning / Push protection，在推送前阻擋。

**如果不小心 commit 了怎辦？** 依這個順序處理：

1. **立刻到該服務的後台撤銷（revoke）並更換那把金鑰**。這是最重要的一步——即使你刪了檔案，金鑰仍然可能被別人使用。金鑰一旦外洩，就當它已經不安全了。
2. **把檔案從最近的提交移除**（若尚未 push）。若已 push，則需要**改寫歷史**：

```bash
# 需要先安裝 git-filter-repo（https://github.com/newren/git-filter-repo）
git filter-repo --path .env --invert-paths
git push --force
```

3. **通知團隊與平台**：讓大家知道要重新拉取，並確認是否有異常使用紀錄。
4. **加上 `.gitignore`**，避免再次發生。

GitHub 也提供 **secret scanning** 與 **push protection**（在公開儲存庫免費），能在你推送前偵測到常見格式的金鑰並阻止。另外，像 `git rm secret.txt` 再加一個新提交，只是把檔案從「最新版」移除，**舊的提交裡依然看得到內容**，所以第 1 步（更換金鑰）永遠是首要動作。

:::tip[💡 小技巧]
外洩時的優先順序請記住：**先更換金鑰，再清理歷史。** 即使清理失敗、歷史仍留著，只要金鑰已經失效，別人也無法再使用它。
:::

:::warning[⚠️ 常見錯誤]
把金鑰 commit 後立刻 `git rm` 再 push，然後就放心了——這很危險。舊 commit 裡的金鑰依然存在。刪除檔案不等於刪除歷史，也不等於金鑰失效。
:::

:::example[📝 例題 1：第一步做什麼？]
**題目**：小華不小心把含有資料庫密碼的 `.env` 推上公開的 GitHub 儲存庫。他第一步應該做什麼？

**步驟**：

1. 金鑰已經公開，任何看到的人都可能使用它。
2. 第一步必須立刻到資料庫服務後台更換密碼（讓舊密碼失效）。
3. 之後再清理 Git 歷史並加上 `.gitignore`。

**解答**：立刻更換該密碼／金鑰，讓舊密碼失效；然後才處理清理歷史。
:::

:::example[📝 例題 2：刪了檔案就安全了嗎？]
**題目**：小美把 `secret.txt` commit 並 push 後，隨即 `git rm secret.txt`、commit、push。她說「檔案已經刪了，裡面的大寫金鑰沒事了」。這樣說對嗎？

**步驟**：

1. `git rm` 只是建立一個新提交把它刪除。
2. 舊的提交仍在歷史中，任何人都能用 `git log` 或 `git show` 看到原本的內容。
3. 因此必須把該金鑰視為已外洩並更換它。

**解答**：不對。歷史裡還有原始檔案，必須立即更換金鑰，再用工具改寫歷史。
:::

:::quiz[🧠 小測 9-4]
**1. 下列哪一種檔案最不該被 commit？**
- [x] 含有 API 金鑰的 `.env`
- [ ] 專案的 `README.md`
- [ ] 程式的原始碼

> 解析：`.env` 等設定檔常含有密碼和金鑰，一旦推送就公開外洩。

**2. 不小心把金鑰 push 到公開儲存庫，第一步應該做什麼？**
- [x] 立刻到服務後台撤銷（revoke）金鑰並更換新的
- [ ] 假裝沒發生
- [ ] 把儲存庫改名

> 解析：撤銷金鑰是最重要也最有效的補救；清理歷史是之後的事。

**3. 用 `git rm secret.txt` 再 commit，是否就能讓舊金鑰從歷史消失？**
- [x] 不行，舊提交仍保留檔案內容
- [ ] 可以，Git 會自動清除所有紀錄
- [ ] 只有私有儲存庫可以

> 解析：`git rm` 只影響最新版本；歷史中的提交仍看得到內容，需要用 filter-repo 等工具改寫歷史。

**4. 避免把機密寫進專案，最好的做法是？**
- [x] 把密碼放在環境變數，並將相關檔案加入 `.gitignore`
- [ ] 把密碼寫在程式碼註解裡
- [ ] 把密碼放在 README 最後一行

> 解析：用環境變數儲存機密，搭配 `.gitignore` 與檢查工具，才能從源頭避免外洩。
:::

:::try[🧪 試試看]
1. 在你的儲存庫建立 `.git/hooks/pre-commit`，內容印出一行「檢查中…」並 `exit 0`，執行 commit 觀察它是否被觸發（記得 `chmod +x`）。
2. 在 GitHub 儲存庫新增 `.github/workflows/hello.yml`，`on: [push]`，用 `actions/checkout@v4` 後 `run: echo "Hello Actions"`，push 後到 Actions 分頁看結果。
3. 在你的專案加入 `.gitattributes`，寫 `* text=auto` 並 commit。
4. 檢查你的專案是否已有 `.gitignore` 包含 `.env`、`*.key` 等規則。
:::

:::challenge[🔥 挑戰題]
1. 寫一個 `pre-commit` hook，如果暫存區的檔案中出現 `TODO` 就先印出提示（但不阻止提交），並嘗試在 `.githooks` 版本控制資料夾保存它、以 `git config core.hooksPath .githooks` 啟用。
2. 在 GitHub Actions workflow 加一個步驟自動執行你的程式（例如 `python3 hello.py`），看看 log 的輸出。
3. 上 GitHub 的 Settings → Code security，看看 secret scanning 與 push protection 的選項，並討論為什麼「事前阻止」比「事後清理」容易。
:::

:::key[🔑 名詞卡]
**hook（鉤子）**：Git 在特定事件時自動執行的腳本。**`pre-commit`**：commit 前執行的 hook，可阻擋有問題的提交。**`commit-msg`**：檢查提交訊息的 hook。**`git config core.hooksPath`**：指定自訂 hooks 資料夾。**GitHub Actions**：GitHub 提供的自動化服務。**workflow**：放在 `.github/workflows/` 的 yml 設定。**持續整合（CI）**：每次推送自動執行測試與檢查。**Secrets**：GitHub 儲存敏感資訊的機制。**Git LFS**：管理大檔案的工具。**submodule**：在專案中引用另一個 Git 儲存庫。**`.gitattributes`**：設定檔案屬性的檔案，例如換行符號。**`git filter-repo`**：改寫歷史、移除敏感檔案的工具。**secret scanning／push protection**：GitHub 偵測並阻止金鑰外洩的功能。
:::

:::exam[🏆 大測：第 9 章]
**1. `pre-commit` hook 的用途是什麼？**
- [x] 在 commit 之前執行檢查，可阻止有問題的提交
- [ ] 在 push 之後送出通知
- [ ] 自動建立新的儲存庫

> 解析：pre-commit 在提交前執行，常用來自動檢查格式、防止機密資料被提交。

**2. 想把 hook 分享給團隊，較好的做法是？**
- [x] 放在專案的資料夾（例如 `.githooks`）並設定 `core.hooksPath`
- [ ] 直接放在 `.git/hooks`，因為它會自動同步
- [ ] 用電子郵件寄給每個人手動複製

> 解析：`.git/hooks` 不會被版本控制，團隊需把腳本納入 repo 並設定 hooks 路徑。

**3. GitHub Actions 的設定檔放在哪個資料夾？**
- [x] `.github/workflows/`
- [ ] `.git/hooks/`
- [ ] `docs/`

> 解析：workflow 檔案需放在 `.github/workflows/`，副檔名為 `.yml`。

**4. workflow 中的 `on: pull_request` 表示什麼？**
- [x] 有人開或更新 PR 時觸發執行
- [ ] 有人按讚時觸發
- [ ] 只在使用者手動按下按鈕時觸發

> 解析：`on:` 設定觸發事件，`pull_request` 表示 PR 相關動作時執行。

**5. 為什麼大型二進位檔案適合用 Git LFS？**
- [x] 避免每次修改都把整份大檔存進歷史，讓儲存庫膨脹
- [ ] 因為 Git 不支援文字檔
- [ ] 因為 LFS 可以自動加密

> 解析：LFS 把大檔內容另外儲存，repo 只留指標，可控制儲存庫大小。

**6. submodule 的使用情境是什麼？**
- [x] 在專案中引用另一個 Git 儲存庫
- [ ] 把專案備份到 USB 隨身碟
- [ ] 自動產生文件

> 解析：submodule 讓專案可以指向另一個 repo 的特定提交，常用於共用元件或文件。

**7. `.gitattributes` 的 `*.sh text eol=lf` 代表什麼？**
- [x] 強制 `.sh` 檔使用 LF 換行
- [ ] 刪除所有的 `.sh` 檔
- [ ] 把 `.sh` 檔設為二進位

> 解析：`eol=lf` 指定該類檔案使用 LF 換行符號，避免跨平台造出假的差異。

**8. 下列哪一項最不應該出現在 Git 儲存庫裡？**
- [x] 自己的私鑰檔案
- [ ] 專案的建置設定檔
- [ ] 專案的 README

> 解析：私鑰必須保密；一旦推送就應視為外洩並立即更換。

**9. 不小心把 API 金鑰推到公開 repo，處理的優先順序是？**
- [x] 先撤銷並更換金鑰，再清理 Git 歷史
- [ ] 先清理歷史，金鑰不必換
- [ ] 等別人發現再說

> 解析：撤銷金鑰才是阻止損害的關鍵；清理歷史避免未來被翻出來，但兩者不能顛倒。

**10. 用 `git filter-repo` 改寫歷史後，為什麼需要強制 push？**
- [x] 因為歷史被改寫，本機與遠端的歷史不一致
- [ ] 因為 filter-repo 會自動刪除遠端
- [ ] 因為要清除所有標籤

> 解析：改寫歷史會產生新的提交 id，必須強制推送才能覆蓋遠端的舊歷史；也要通知團隊重新拉取。

**11. GitHub 的 push protection 功能是什麼？**
- [x] 在你推送前偵測到機密金鑰就阻止推送
- [ ] 自動幫你寫 commit 訊息
- [ ] 自動產生分支

> 解析：secret scanning 與 push protection 會在推送前檢查是否含有外洩的金鑰，從源頭阻擋。
:::
