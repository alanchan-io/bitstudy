---
title: 'GitHub Actions：自動檢查與部署'
order: 8
level: 2
minutes: 24
summary: '認識 GitHub Actions 的 workflow、job、step 與 runner，學會讀懂一份 workflow YAML，並理解免費額度、secrets 與第三方 action 的安全原則。'
---

:::note[📌 本章重點]
GitHub Actions 是 GitHub 內建的自動化服務：當儲存庫發生某件事（例如有人推送新程式碼或開 Pull Request），GitHub 就會自動在一台臨時電腦上執行你事先寫好的步驟。本章會拆解它的四個核心名詞、帶你逐行讀懂一份 workflow 檔案，並說明免費額度與安全注意事項。
:::

## 8-1 Actions 是什麼：workflow、job、step、runner

想像你請了一位不知疲倦的助手：每次有人把新程式碼推上來，他就自動把專案下載下來、跑一遍測試、檢查連結有沒有壞掉，最後把結果貼回來告訴大家。**GitHub Actions** 就是這位助手，而你用一份設定檔告訴他要做什麼。

四個核心名詞，先一次分清楚：

| 名詞 | 是什麼 | 比喻 |
| --- | --- | --- |
| **workflow**（工作流程） | 一份自動化設定檔，定義「何時做、做什麼」 | 一張完整的任務單 |
| **job**（工作） | workflow 裡的一個工作單位，在一台機器上執行 | 任務單裡的一個大項目 |
| **step**（步驟） | job 裡依序執行的每一個小動作 | 大項目裡的每一步 |
| **runner**（執行器） | 實際執行 job 的電腦 | 負責做事的那台機器 |

它們的關係是層層包含：一個 workflow 包含一個或多個 job，每個 job 包含多個 step，job 在 runner 上執行。不同 job 預設會**平行**執行（同時開始），同一個 job 裡的 step 則**依序**執行，前一步失敗時，後面的步驟通常會停止。

workflow 放在儲存庫的 `.github/workflows/` 資料夾裡，副檔名是 `.yml` 或 `.yaml`。一個儲存庫可以有多份 workflow，例如一份負責跑測試、一份負責部署網站，互不干擾。

workflow 何時啟動，由**觸發條件（trigger）**決定，常見的有：

- **`push`**：有人把程式碼推到指定分支時。
- **`pull_request`**：有人開 Pull Request 或更新 PR 時，適合在合併前先檢查。
- **`workflow_dispatch`**：在 GitHub 網頁上按按鈕手動啟動。
- **`schedule`**：依排程定時執行（使用 cron 語法，時間以 UTC 計算）。

執行結果會出現在儲存庫的 **Actions** 分頁，也會顯示在 Pull Request 頁面下方：綠色勾號表示通過，紅色叉號表示某個步驟失敗，點進去可以看到每一步的完整紀錄（log）。這讓「程式碼能不能用」不再靠感覺，而是每次變更都有自動驗證。

:::tip[💡 小技巧]
先記住一句話就夠了：workflow 是任務單、job 是大項目、step 是小步驟、runner 是做事的電腦。之後看到任何設定檔，都能對號入座。
:::

:::warning[⚠️ 常見錯誤]
把 workflow 檔案放在儲存庫根目錄或隨意命名的資料夾。GitHub 只會讀取 `.github/workflows/` 裡的 `.yml`／`.yaml` 檔案，放錯位置就完全不會執行，也不會報錯提醒你。
:::

:::example[📝 例題 1：分清楚四個名詞]
**題目**：一份設定檔規定「推送到 main 時，先下載程式碼、再跑測試、最後上傳報告」，並在 Ubuntu 機器上執行。workflow、job、step、runner 各對應什麼？

**步驟**：

1. 整份設定檔就是一個 workflow。
2. 「在 Ubuntu 機器上執行的一整組工作」是一個 job，Ubuntu 機器是 runner。
3. 下載程式碼、跑測試、上傳報告，是 job 裡依序執行的三個 step。

**解答**：workflow 是設定檔、job 是整組工作、step 是三個小動作、runner 是 Ubuntu 機器。
:::

:::example[📝 例題 2：選哪一種觸發？]
**題目**：團隊希望「每個 Pull Request 在合併前都自動跑一次測試」，workflow 的觸發條件應該選什麼？為什麼不選 `push`？

**步驟**：

1. 需求的時機是「開 PR 或更新 PR 時」，對應 `pull_request` 觸發。
2. 若用 `push`，只會在程式碼推到分支時執行；來自 fork 的 PR 分支不在本儲存庫，檢查可能不會如預期發生。
3. 用 `pull_request`，檢查結果會直接顯示在 PR 頁面上，方便審查者判斷能否合併。

**解答**：選 `pull_request`，讓檢查跟著 PR 走並顯示在 PR 頁面。
:::

:::quiz[🧠 小測 8-1]
**1. workflow 檔案應該放在哪裡？**
- [x] `.github/workflows/` 資料夾
- [ ] 儲存庫根目錄
- [ ] 個人主頁的簡介裡

> 解析：GitHub 只讀取 `.github/workflows/` 中的 `.yml`／`.yaml` 檔案。

**2. runner 是什麼？**
- [x] 實際執行 job 的電腦
- [ ] 一種程式語言
- [ ] Pull Request 的審查者

> 解析：job 在 runner 上執行，GitHub 提供 Linux、Windows、macOS 等環境。

**3. 同一個 job 裡的 step 如何執行？**
- [x] 依序執行，前一步失敗時後面通常停止
- [ ] 全部同時執行
- [ ] 隨機挑一個執行

> 解析：step 有先後順序；不同 job 之間才預設平行執行。

**4. 想在 GitHub 網頁上按按鈕手動啟動 workflow，要用哪種觸發？**
- [x] `workflow_dispatch`
- [ ] `push`
- [ ] `schedule`

> 解析：`workflow_dispatch` 會在 Actions 分頁提供手動執行按鈕。
:::

## 8-2 讀懂一個 workflow YAML

workflow 用 **YAML** 格式撰寫：靠縮排表示層級，`鍵: 值` 表示設定。縮排必須用空格（不能用 Tab），同一層級要對齊。以下是一份最小但完整的範例，逐行看懂它：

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
      - name: 下載程式碼
        uses: actions/checkout@v4
      - name: 設定 Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.12'
      - name: 跑測試
        run: python -m pytest
```

逐段解釋：

- **`name: CI`**：workflow 的顯示名稱，會出現在 Actions 分頁；省略時用檔名。
- **`on:`**：觸發條件。這裡是「推送到 `main` 分支」或「任何 Pull Request」時啟動。
- **`jobs:`**：底下定義工作單位。`test` 是這個 job 的代號（自己取名）。
- **`runs-on: ubuntu-latest`**：指定 runner 作業系統。這裡用 GitHub 提供的最新 Ubuntu；也可以選 `windows-latest` 或 `macos-latest`。
- **`steps:`**：步驟清單，每個 `-` 是一個 step，依序執行。
- **`uses:`**：引用別人寫好的現成動作，稱為 **action**。`actions/checkout@v4` 負責把儲存庫程式碼下載到 runner——幾乎每個 workflow 的第一步都是它，否則 runner 上是空的。`@v4` 是版本號。
- **`with:`**：傳給 action 的參數，這裡指定 Python 版本。
- **`run:`**：直接在 runner 上執行指令，就像在終端機打字一樣。

所以這份 workflow 的意思是：有人推送到 main 或開 PR 時，GitHub 開一台 Ubuntu 電腦，下載程式碼、安裝 Python 3.12、跑測試；全部通過就顯示綠色勾號，任何一步失敗就顯示紅色叉號並留下紀錄。

讀 YAML 時最常見的絆腳石是縮排：多兩個空格或少兩個空格，意思就完全不同，甚至直接報錯。修改 workflow 後若沒有執行，先檢查縮排與冒號後的空格。

:::tip[💡 小技巧]
在 GitHub 網頁上編輯 workflow 檔案時，介面會提供語法提示；也可以先從 Actions 分頁的範本開始，改幾個地方就好，不必從零寫起。
:::

:::warning[⚠️ 常見錯誤]
忘記第一步 `actions/checkout` 就直接跑測試，結果 runner 上根本沒有你的程式碼，指令當然失敗。runner 是一台全新的空機器，每次執行都要重新下載程式碼。
:::

:::example[📝 例題 1：這份 workflow 何時執行？]
**題目**：某 workflow 的觸發設定是 `on: push: branches: [main]`。同事把程式碼推到 `feature/login` 分支，並開了一個 PR。workflow 會執行嗎？

**步驟**：

1. 觸發條件只有「推送到 main」。
2. 推送到 `feature/login` 不符合分支條件。
3. 開 PR 也不在觸發清單中（沒有 `pull_request`）。

**解答**：不會執行。若想在 PR 時檢查，需加上 `pull_request:` 觸發。
:::

:::example[📝 例題 2：`uses` 與 `run` 的差別]
**題目**：以下兩步有什麼不同？
A. `uses: actions/setup-python@v5`
B. `run: python -m pytest`

**步驟**：

1. `uses` 引用別人寫好的 action，幫你完成一整件事（安裝 Python）。
2. `run` 是直接在 runner 上執行你寫的指令（跑測試）。
3. 實務上常混用：用 action 準備環境，用 `run` 執行自己的指令。

**解答**：A 是借用現成動作，B 是自己下指令。
:::

:::quiz[🧠 小測 8-2]
**1. YAML 靠什麼表示層級關係？**
- [x] 縮排（空格）
- [ ] 大括號
- [ ] 句號

> 解析：YAML 用縮排表示層級，縮排錯誤是 workflow 失敗的常見原因。

**2. `actions/checkout@v4` 的作用是？**
- [x] 把儲存庫的程式碼下載到 runner
- [ ] 刪除儲存庫
- [ ] 寄出通知信

> 解析：runner 是全新空機器，必須先下載程式碼才能測試或建置。

**3. `runs-on: ubuntu-latest` 指定了什麼？**
- [x] job 執行的作業系統環境
- [ ] 儲存庫的分支
- [ ] 執行時間

> 解析：`runs-on` 決定 runner 的作業系統，如 Ubuntu、Windows 或 macOS。

**4. step 中 `run:` 後面寫的是什麼？**
- [x] 直接在 runner 上執行的指令
- [ ] 審查者的名字
- [ ] 網站網址

> 解析：`run` 執行指令，`uses` 則引用現成的 action。
:::

## 8-3 常見用途：跑測試、檢查連結、自動部署 Pages

Actions 的用途很廣，但入門階段最常見的是三種，正好對應「檢查品質」與「自動發布」。

**一、跑測試（CI）。** 每次推送或開 PR 就自動執行測試套件，確保新程式碼沒有弄壞舊功能。這種「頻繁整合、自動驗證」的做法稱為**持續整合（Continuous Integration，CI）**。第 6 章提過 PR 頁面下方的檢查結果，多半就是 Actions 跑出來的。把測試設為合併前的必要檢查，可以避免壞掉的程式碼進入 `main`。

**二、檢查連結與格式。** 文件站與部落格最怕連結失效。可以排程或在每次推送時，用現成的連結檢查 action 掃描所有 Markdown 檔案，發現死連結就讓 workflow 失敗並通知維護者。同理也能自動檢查程式碼格式、拼字或檔案結構，讓「規則」由機器執行，而不是靠人記得。

**三、自動部署 GitHub Pages。** 第 7 章介紹的 Pages 有兩種發布來源，其中「GitHub Actions」適合需要先建置的網站：workflow 先把原始檔案建置成最終網站（例如用靜態網站產生器），再把成品部署到 Pages。流程大致是：

```yaml
on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: 建置網站
        run: ./build.sh
      - name: 部署到 Pages
        uses: actions/deploy-pages@v4
```

（實際部署還需要上傳成品等步驟與權限設定，GitHub 在 Pages 設定頁提供現成範本，照著選即可。）這種「推送後自動建置並上線」的做法稱為**持續部署（Continuous Deployment，CD）**，CI 與 CD 合稱 CI/CD。

選擇用途時記得：Actions 適合「每次變更都要做、步驟固定」的工作。需要人工判斷的事（例如決定文章寫得好不好）不要硬塞給自動化；自動化負責檢查與發布，人負責決策。

:::tip[💡 小技巧]
從一個最小的 workflow 開始：只跑測試、只檢查一件事，確認它穩定通過後再慢慢加步驟。一次塞太多功能，失敗時很難找出是哪一步出問題。
:::

:::warning[⚠️ 常見錯誤]
workflow 失敗就直接忽略、照樣合併 PR。紅色叉號代表某項檢查沒通過，應該先點進紀錄看錯誤訊息、修正後再合併，否則自動檢查就失去意義。
:::

:::example[📝 例題 1：這屬於 CI 還是 CD？]
**題目**：以下兩個 workflow 分別屬於 CI 還是 CD？
A. 開 PR 時自動跑全部測試
B. 合併到 main 後自動建置並部署網站

**步驟**：

1. A 的目的是驗證程式碼品質，是持續整合（CI）。
2. B 的目的是把成品自動發布上線，是持續部署（CD）。

**解答**：A 是 CI，B 是 CD。
:::

:::example[📝 例題 2：文件站的自動檢查]
**題目**：一個文件站經常出現失效連結，維護者希望每次有人推送文件時就自動檢查，發現死連結就標記失敗。應該如何設計 workflow？

**步驟**：

1. 觸發條件選 `push`（可限制在 main 分支），也可以加上 `pull_request` 在合併前先檢查。
2. step 先 `actions/checkout` 下載文件，再用連結檢查 action 掃描 Markdown 檔案。
3. 檢查失敗時 workflow 顯示紅色叉號，維護者從紀錄中看到是哪個連結失效。

**解答**：以 push／PR 觸發，checkout 後執行連結檢查，讓死連結在合併前就被發現。
:::

:::quiz[🧠 小測 8-3]
**1. CI（持續整合）的核心想法是？**
- [x] 每次變更都自動驗證，及早發現問題
- [ ] 一年才整合一次程式碼
- [ ] 不寫測試也能保證品質

> 解析：CI 靠頻繁整合與自動測試，讓問題在出現當下就被發現。

**2. PR 頁面下方顯示的檢查結果，通常來自？**
- [x] GitHub Actions 執行的 workflow
- [ ] 訪客的留言
- [ ] 瀏覽器的書籤

> 解析：以 `pull_request` 觸發的 workflow，結果會顯示在 PR 頁面。

**3. 什麼情況下 Pages 適合用 Actions 部署？**
- [x] 網站需要先建置（例如用靜態網站產生器）再發布
- [ ] 網站只有一個現成的 HTML 檔案
- [ ] 不想讓任何人看到網站

> 解析：需要建置步驟時，用 Actions 建置後部署；現成檔案直接從分支發布即可。

**4. workflow 顯示紅色叉號時，正確做法是？**
- [x] 點進紀錄看錯誤訊息，修正後再合併
- [ ] 忽略它直接合併
- [ ] 刪除儲存庫

> 解析：紅色叉號代表檢查失敗，先看紀錄找出原因並修正。
:::

## 8-4 免費額度、安全與 secrets

Actions 好用，但有兩個面向必須先理解：**額度**與**安全**。

**免費額度。** 對公開儲存庫，GitHub 提供的標準 runner 通常免費且不計分鐘數；私有儲存庫則有每月免費分鐘數，超過後依方案計費（實際數字以 GitHub 官方定價頁為準，方案會調整）。不同作業系統的分鐘消耗倍率不同，macOS runner 通常最貴。另外，workflow 執行有時間上限，卡住的流程會被自動中止；也可以自己設定 `timeout-minutes`，避免失控的流程浪費額度。

**secrets（密鑰管理）。** 有些自動化需要金鑰，例如部署到其他服務的權杖、呼叫外部 API 的密碼。這些值**絕對不能直接寫進 workflow 檔案或任何儲存庫檔案**，因為儲存庫內容可能被任何人看到（公開儲存庫更是如此），而且寫進版本歷史後，即使刪掉檔案，舊紀錄裡仍然找得到。

正確做法是使用 **secrets**：到儲存庫 **Settings → Secrets and variables → Actions** 新增一筆 secret（名稱加值），workflow 裡用 `${{ secrets.名稱 }}` 引用：

```yaml
      - name: 部署
        env:
          DEPLOY_TOKEN: ${{ secrets.DEPLOY_TOKEN }}
        run: ./deploy.sh
```

secret 的值在執行紀錄中會被自動遮蔽（顯示為 `***`），儲存庫瀏覽者也看不到原文。來自 fork 的 Pull Request 預設拿不到 secrets，這是為了防止陌生人用你的金鑰做壞事，不要為了方便就放寬這個保護。

**第三方 action 的風險。** `uses:` 引用的 action 是別人寫的程式，會在你的 runner 上執行、能接觸你的程式碼與 secrets。使用前注意：

1. **優先選官方或知名維護者**的 action（例如 `actions/` 開頭的官方 action），並看它的儲存庫是否持續維護。
2. **鎖定版本**：寫 `@v4` 這類版本號；要求更高時可鎖定到完整的 commit SHA，避免上游被竄改時自動跟進。
3. **最小權限**：在 workflow 加上 `permissions: contents: read` 等設定，只給必要的權限，不要預設全開。
4. **小心危險觸發**：`pull_request_target` 等觸發會在「有權限」的情境執行外來程式碼，初學者應避免使用，或先完全理解風險再用。

:::warning[⚠️ 常見錯誤]
把 API 金鑰直接寫在 workflow 檔案裡，想說「之後再刪掉就好」。只要推送過，金鑰就進入版本歷史，公開儲存庫等於把金鑰公開給全世界；正確做法是放進 secrets，已經外洩的金鑰則要立刻作廢換新。
:::

:::try[🧪 試試看]
1. 在一個練習用儲存庫建立 `.github/workflows/ci.yml`，內容使用 8-2 的範例（把測試指令換成 `echo "Hello, Actions"` 也可以）。
2. 推送後到 Actions 分頁，觀察 workflow 執行過程，點開每個 step 看紀錄。
3. 故意把指令改成一個會失敗的指令（例如 `exit 1`），推送後觀察紅色叉號與錯誤紀錄。
4. 把 workflow 改回正確版本，並試著用 `workflow_dispatch` 在網頁上手動啟動一次。
:::

:::challenge[🔥 挑戰題]
1. 為你的 workflow 加上 `permissions: contents: read`，確認它仍能正常執行；想想看，哪些工作會需要更高的權限？
2. 新增一個排程觸發（`schedule`），讓 workflow 每週自動執行一次連結檢查或測試，並注意 cron 時間以 UTC 計算，換算成你所在時區是幾點。
3. 檢查你用過的第三方 action：維護者是誰、最近是否更新、版本是否鎖定？列出一份你願意信任的清單與理由。
:::

:::key[🔑 名詞卡]
**GitHub Actions**：GitHub 內建的自動化服務。**workflow**：一份自動化設定檔，放在 `.github/workflows/`。**job**：workflow 中的工作單位，在一台機器上執行。**step**：job 中依序執行的每個小動作。**runner**：實際執行 job 的電腦。**觸發條件（trigger）**：決定 workflow 何時啟動的事件，如 `push`、`pull_request`。**action**：別人寫好、可被 `uses:` 引用的現成動作。**YAML**：workflow 使用的設定格式，靠縮排表示層級。**CI**：持續整合，每次變更自動驗證。**CD**：持續部署，自動建置並發布。**secrets**：安全存放金鑰的機制，用 `${{ secrets.名稱 }}` 引用。**`permissions`**：限制 workflow 權限範圍的設定。**`workflow_dispatch`**：手動啟動 workflow 的觸發方式。
:::

:::example[📝 例題 1：金鑰應該放哪裡？]
**題目**：小華的部署 workflow 需要一組 API 金鑰。他把金鑰直接寫在 `.yml` 檔案裡並推送到公開儲存庫。這樣做有什麼問題？應該怎麼改？

**步驟**：

1. 公開儲存庫的檔案任何人都能看，金鑰等於直接公開。
2. 即使事後刪除，金鑰仍留在版本歷史中，必須立刻作廢並換新。
3. 正確做法：把新金鑰存入 Settings → Secrets and variables → Actions，workflow 用 `${{ secrets.名稱 }}` 引用。

**解答**：金鑰已外洩，要作廢換新，並改用 secrets 存放。
:::

:::example[📝 例題 2：評估第三方 action]
**題目**：小美找到兩個功能相同的 action：A 由官方 `actions` 組織維護、每月更新；B 由個人帳號發布、兩年沒更新、說明文件簡略。她應該選哪個？還要注意什麼？

**步驟**：

1. A 維護活躍且來源可信，風險較低。
2. B 長期未更新，可能有未修復的安全問題，也難以確認程式內容。
3. 無論選哪個，都應鎖定版本，並用 `permissions` 限制 workflow 權限。

**解答**：選 A，並鎖定版本、設定最小權限。
:::

:::quiz[🧠 小測 8-4]
**1. API 金鑰應該存放在哪裡？**
- [x] 儲存庫的 secrets（Settings → Secrets and variables → Actions）
- [ ] workflow 檔案裡直接寫明
- [ ] README 的最下方

> 解析：secrets 會遮蔽金鑰原文；寫進檔案等於公開並留在版本歷史中。

**2. 在 workflow 中引用 secret 的寫法是？**
- [x] `${{ secrets.名稱 }}`
- [ ] 直接貼上金鑰原文
- [ ] 用檔名代替

> 解析：用 `${{ secrets.名稱 }}` 引用，執行紀錄中會自動遮蔽實際值。

**3. 關於免費額度，下列敘述何者正確？**
- [x] 公開儲存庫的標準 runner 通常免費，私有儲存庫有每月免費分鐘數
- [ ] 所有儲存庫都完全免費無上限
- [ ] Actions 必須付費才能使用

> 解析：公開與私有儲存庫的計費方式不同，實際數字以官方定價頁為準。

**4. 使用第三方 action 前，下列哪一項是正確的安全習慣？**
- [x] 選可信維護者、鎖定版本、設定最小權限
- [ ] 隨便選一個能跑的就好
- [ ] 把所有 secrets 都開放給它

> 解析：第三方 action 會在你的 runner 上執行，來源、版本與權限都要把關。
:::

:::exam[🏆 大測：第 8 章]
**1. GitHub Actions 的 workflow 檔案放在哪裡？**
- [x] `.github/workflows/`
- [ ] 儲存庫根目錄
- [ ] 個人主頁

> 解析：GitHub 只讀取 `.github/workflows/` 中的 YAML 檔案。

**2. 下列哪一組對應正確？**
- [x] workflow 包含 job，job 包含 step，job 在 runner 上執行
- [ ] step 包含 workflow，workflow 在 job 上執行
- [ ] runner 包含 step，step 包含 job

> 解析：層級關係是 workflow → job → step，runner 是執行 job 的電腦。

**3. 哪種觸發會在開 Pull Request 時執行 workflow？**
- [x] `pull_request`
- [ ] `schedule`
- [ ] `workflow_dispatch`

> 解析：`pull_request` 在開 PR 或更新 PR 時觸發，結果顯示在 PR 頁面。

**4. YAML 格式靠什麼表示層級？**
- [x] 縮排
- [ ] 大括號
- [ ] 分號

> 解析：YAML 用空格縮排表示層級，縮排錯誤是常見失敗原因。

**5. 幾乎每個 workflow 第一步都要做的事是？**
- [x] 用 `actions/checkout` 下載程式碼到 runner
- [ ] 刪除 main 分支
- [ ] 寄信通知所有人

> 解析：runner 是全新空機器，必須先下載程式碼。

**6. `uses:` 與 `run:` 的差別是？**
- [x] `uses` 引用現成 action，`run` 直接執行指令
- [ ] 兩者完全相同
- [ ] `run` 只能用在 Windows

> 解析：`uses` 借用別人寫好的動作，`run` 執行自己寫的指令。

**7. CI 的意思是？**
- [x] 持續整合：每次變更自動驗證
- [ ] 取消所有測試
- [ ] 把程式碼印出來

> 解析：CI 靠頻繁整合與自動測試及早發現問題。

**8. 金鑰外洩到公開儲存庫後，正確處理是？**
- [x] 立刻作廢該金鑰並換新，之後改用 secrets
- [ ] 刪掉檔案就沒事了
- [ ] 把儲存庫改名

> 解析：金鑰已進入版本歷史並公開，必須作廢換新。

**9. 引用 secret 的正確寫法是？**
- [x] `${{ secrets.名稱 }}`
- [ ] 把金鑰寫在註解裡
- [ ] 用自己的密碼代替

> 解析：secrets 透過 `${{ secrets.名稱 }}` 引用，紀錄中會遮蔽原文。

**10. 使用第三方 action 的安全原則不包括下列哪一項？**
- [x] 給它所有權限以免出錯
- [ ] 優先選官方或知名維護者
- [ ] 鎖定版本並設定最小權限

> 解析：權限應最小化；來源可信與版本鎖定才是正確原則。
:::
