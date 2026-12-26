---
title: 'GitHub Actions 深入'
order: 3
level: 3
minutes: 26
summary: '深入設計 GitHub Actions workflow：精準設定觸發條件、拆分 job 與 step、用 matrix 與 cache 加速、用 artifact 傳遞產物、安全管理 secrets 與部署環境，並控制權限、成本與除錯流程。'
---

:::note[📌 本章重點]
這一章假設讀者已經知道 workflow 檔案放在 `.github/workflows/`，也寫過最基本的 CI。重點不再是「怎樣讓它跑起來」，而是「怎樣設計得可靠、快速、安全又便宜」：觸發條件要精準，job 之間的依賴要清楚，重複工作要用 matrix 與 cache 處理，機密資料要用 secrets 與環境保護，權限要收緊到最小範圍，出錯時要能從 log 快速定位問題。
:::

## 3-1 Workflow 設計：觸發、job 與 step

一個 workflow 由三層組成：**觸發（trigger）**決定何時執行，**job** 是在獨立虛擬機上執行的一組工作，**step** 是 job 內依序執行的單一步驟。設計時先想清楚這三層，檔案就不會越寫越亂。

**觸發條件要寫得精準。** 常見觸發包括 `push`、`pull_request`、`workflow_dispatch`（手動觸發）與 `schedule`（排程，cron 使用 UTC 時間）。可以再用 `branches`、`paths`、`types` 縮小範圍，避免改一份文件也觸發整套昂貴的測試：

```yaml
name: CI
on:
  push:
    branches: [main]
    paths: ['src/**', 'package.json', '.github/workflows/ci.yml']
  pull_request: {branches: [main]}
  workflow_dispatch:   # 手動觸發，可再加 inputs 讓操作者選參數
  schedule: [{cron: '0 2 * * 1'}]   # 每週一 UTC 02:00

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: 20, cache: npm}
      - run: npm ci && npm test
```

- `paths` 過濾要小心：如果某個檢查被設為分支保護的必要檢查（required check），而它因為路徑不符沒有執行，PR 可能會一直等不到該檢查而無法合併。這種情況可以讓 workflow 永遠觸發，在 job 內用條件判斷跳過重工作。
- `pull_request` 預設在 PR 開啟、推送新提交、重新開啟時觸發；其他時機（例如加上標籤）要用 `types` 明確列出。`schedule` 只在預設分支執行且可能延遲，不適合需要精確到分鐘的工作。`workflow_dispatch` 配合 `inputs` 可做成手動操作面板，適合部署、資料修復等需要人決定參數的工作。

**job 之間用 `needs` 表達依賴。** 沒有依賴關係的 job 會平行執行；寫了 `needs` 的 job 會等前置 job 全部成功才開始。把「測試」與「建置」平行跑、最後才部署，可以大幅縮短總時間：

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm ci && npm test}]
  deploy:
    needs: [lint, test]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "lint 與 test 都通過，開始部署"}]
```

每個 job 都在全新的虛擬機上執行，彼此不共享檔案系統；要傳遞資料必須用 artifact（3-2 節）或 job outputs。job outputs 適合傳少量字串，例如建置產生的版本號：

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    outputs: {version: "${{ steps.meta.outputs.version }}"}
    steps:
      - id: meta
        run: echo "version=1.2.3" >> "$GITHUB_OUTPUT"
  release:
    needs: build
    runs-on: ubuntu-latest
    steps: [{run: 'echo "發布版本 ${{ needs.build.outputs.version }}"'}]
```

**step 有兩種：`uses` 與 `run`。** `uses` 引用現成的 action（例如 `actions/checkout@v4`），`run` 直接執行 shell 指令。step 可以用 `if` 加條件、用 `env` 設定環境變數、用 `working-directory` 指定工作目錄。多行指令用 `run: |` 區塊寫法。**運算式與 context**（`${{ github.ref }}`、`${{ github.event_name }}`、`${{ runner.os }}`）可在執行時取得資訊；`if:` 後面可省略 `${{ }}`。

設計原則有三：**一個 workflow 只做一件事**（CI、部署、排程清理分開）；**快速失敗**，便宜的檢查放前面或平行執行；**可重現**，action 版本要固定（嚴格時固定到 commit SHA），不依賴未宣告的預裝工具版本。
:::tip[💡 小技巧]
把常用的 step 組合抽成 composite action（放在 `.github/actions/` 下），或把整個 workflow 抽成 reusable workflow（用 `workflow_call` 觸發），多個儲存庫就能共用同一套 CI 邏輯，修改時只改一處。
:::
:::warning[⚠️ 常見錯誤]
在 `if` 條件裡把字串寫錯或忘記引號，是 workflow「靜默不執行」的常見原因。例如 `if: github.ref == 'refs/heads/main'` 才正確；寫成 `refs/head/main` 或漏掉 `refs/heads/` 前綴，條件永遠不成立，job 會被跳過而不會報錯。排查時先到 Actions 頁面看 job 是否顯示為 skipped。
:::
:::example[📝 例題 1：設計觸發條件]
**題目**：某專案希望：推送到 `main` 時跑 CI；開 PR 時跑 CI；每晚 UTC 18:00 跑一次完整回歸測試；維護者也能手動觸發。請寫出 `on` 區塊。

**步驟**：

1. `push` 與 `pull_request` 都限定 `branches: [main]`。
2. `schedule` 用 cron 表達每天 18:00 UTC：`'0 18 * * *'`，再加上 `workflow_dispatch` 提供手動觸發。

**解答**：

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 18 * * *'
  workflow_dispatch:
```
:::
:::example[📝 例題 2：平行與依賴]
**題目**：workflow 有 `lint`、`test`、`build`、`deploy` 四個 job。要求：前三者平行執行，`deploy` 必須等三者全部成功，且只在 `main` 分支執行。請寫出 job 骨架。

**步驟**：

1. `lint`、`test`、`build` 不寫 `needs`，自然平行。
2. `deploy` 寫 `needs: [lint, test, build]`，並加上 `if: github.ref == 'refs/heads/main'`。

**解答**：

```yaml
jobs:
  lint:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run lint}]
  test:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm test}]
  build:
    runs-on: ubuntu-latest
    steps: [{uses: actions/checkout@v4}, {run: npm run build}]
  deploy:
    needs: [lint, test, build]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps: [{run: echo "deploy"}]
```
:::
:::quiz[🧠 小測 3-1]
**1. 兩個 job 之間沒有寫 `needs` 時，執行方式是？**
- [x] 平行執行，各自在獨立的虛擬機上
- [ ] 依檔案中出現的順序依序執行
- [ ] 只會執行第一個

> 解析：job 預設平行執行；要用 `needs` 明確宣告依賴，才會等待前置 job 成功。

**2. `schedule` 觸發的 cron 時間使用哪個時區？**
- [x] UTC
- [ ] 儲存庫擁有者的本地時區
- [ ] 虛擬機所在地區的時區

> 解析：GitHub Actions 的排程一律以 UTC 計算，換算本地時間時要注意時差。

**3. job 之間要傳遞一個版本號字串，最適合用什麼？**
- [x] job outputs 搭配 `$GITHUB_OUTPUT`
- [ ] 直接讀取另一個 job 的檔案系統
- [ ] 把版本號寫進 commit 訊息再解析

> 解析：每個 job 在全新虛擬機上執行，不共享檔案；少量字串用 outputs，大量檔案用 artifact。

**4. 某個必要檢查因為 `paths` 過濾沒有執行，PR 可能發生什麼事？**
- [x] 一直等不到該檢查，無法合併
- [ ] GitHub 會自動把該檢查標記為通過
- [ ] PR 會被自動關閉

> 解析：分支保護要求的檢查若未執行會處於等待狀態；解法是讓 workflow 永遠觸發、在 job 內條件跳過。
:::

## 3-2 Matrix、cache 與 artifact

當同一套測試要在多個版本、多個作業系統上跑，逐一複製 job 是最差的做法。**matrix** 讓你用一份定義展開成多個 job 組合：

```yaml
jobs:
  test:
    runs-on: ${{ matrix.os }}
    strategy:
      fail-fast: false
      max-parallel: 4
      matrix:  # 以下組合相乘展開
        os: [ubuntu-latest, windows-latest, macos-latest]
        node: [18, 20, 22]
        exclude: [{os: macos-latest, node: 18}]
        include: [{os: ubuntu-latest, node: 22, experimental: true}]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: {node-version: "${{ matrix.node }}", cache: npm}
      - run: npm ci && npm test
```

- `fail-fast: false` 表示某個組合失敗時其他組合繼續跑完（預設 `true` 會取消其餘組合）；`max-parallel` 限制同時執行的組合數；`exclude` 移除不需要的組合，`include` 新增或補充組合的額外欄位。
- 組合數會相乘：3 個作業系統 × 3 個版本 = 9 個 job。設計時要克制，只測真正支援的組合，否則成本與等待時間都會膨脹。

**cache 用來加速重複下載。** 每次執行都是全新虛擬機，重新下載相依套件往往是最慢的一步。許多 `setup-*` action 內建 cache 選項，例如 `actions/setup-node` 的 `cache: npm`；需要更細控制時用 `actions/cache`：

```yaml
      - uses: actions/cache@v4
        with:
          path: ~/.npm
          key: "${{ runner.os }}-npm-${{ hashFiles('package-lock.json') }}"
          restore-keys: "${{ runner.os }}-npm-"
      - run: npm ci
```

`key` 是快取的識別字串，常用 `hashFiles` 把鎖定檔內容納入：鎖定檔不變就命中完整快取；鎖定檔改變時 key 不同，會退而用 `restore-keys` 的前綴找最近的舊快取，再補齊差異。要注意三件事：第一，cache 是**加速手段而非正確性保證**，快取不存在時 workflow 仍必須能正確執行；第二，快取有容量上限與淘汰機制，久未使用的快取會被清除；第三，**不要把機密資料放進 cache**，因為能觸發 workflow 的人就可能讀到它。

**artifact 用來保存與傳遞檔案。** 建置產物、測試報告、覆蓋率報告這類「執行後想留下來看或交給下一個 job」的檔案，用 `actions/upload-artifact` 上傳、`actions/download-artifact` 下載：

```yaml
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run build
      - uses: actions/upload-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/, retention-days: 7}
  deploy:
    needs: build
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: {name: "dist-${{ github.sha }}", path: dist/}
      - run: echo "部署 dist/ 的內容"
```

cache 與 artifact 很容易混淆，記住分工：**cache 是給下一次執行加速用的（相依套件），artifact 是這一次執行的產物（建置結果、報告）**。artifact 也可以設定 `if: always()` 讓測試失敗時仍上傳報告，方便事後排查；`retention-days` 控制保留天數，避免無限制累積。
:::tip[💡 小技巧]
測試失敗時自動上傳 log 與截圖：給 upload-artifact 的 step 加上 `if: failure()`，平常不占空間，出事時證據齊全。
:::
:::warning[⚠️ 常見錯誤]
把 `key` 寫死成固定字串（例如 `key: npm-cache`）會讓快取永遠停留在第一次的內容，之後相依套件更新了也讀不到新版本，出現「本機正常、CI 怪異」的問題。key 必須包含能反映內容變化的成分，例如鎖定檔的 `hashFiles`。
:::
:::example[📝 例題 1：計算 matrix 組合數]
**題目**：matrix 定義 `os: [ubuntu-latest, windows-latest]`、`python: ['3.11', '3.12', '3.13']`，並 `exclude` 掉 `windows-latest` + `3.11` 一組。總共會產生幾個 job？

**步驟**：

1. 基本組合：2 × 3 = 6。
2. `exclude` 移除 1 組，6 − 1 = 5。

**解答**：5 個 job。
:::
:::example[📝 例題 2：cache 還是 artifact？]
**題目**：以下三種檔案各適合用 cache 還是 artifact？A. 下載好的 npm 套件快取；B. 建置完成的 `dist/`，要交給 deploy job；C. 測試失敗時的截圖報告。

**步驟**：

1. A 是為了下一次執行加速 → cache。
2. B、C 是這次執行的產物與證據，要跨 job 傳遞或保留查看 → artifact（C 可加 `if: failure()`）。

**解答**：A 用 cache，B 與 C 用 artifact。
:::
:::quiz[🧠 小測 3-2]
**1. `fail-fast: false` 的作用是？**
- [x] 某個 matrix 組合失敗時，其他組合繼續執行完
- [ ] 讓所有組合執行得更快
- [ ] 失敗時自動重跑一次

> 解析：預設 fail-fast 會取消其餘組合；設為 false 可以一次看清所有組合的結果。

**2. cache 的 `key` 為什麼要包含 `hashFiles('package-lock.json')`？**
- [x] 鎖定檔改變時產生新 key，避免讀到過期的相依套件快取
- [ ] 為了讓 key 看起來比較專業
- [ ] 因為 key 不能包含固定字串

> 解析：key 必須反映內容變化；鎖定檔一變就用新快取，配合 restore-keys 還能部分命中舊快取。

**3. 建置產物要交給下一個 job 部署，應該用什麼？**
- [x] `actions/upload-artifact` 與 `actions/download-artifact`
- [ ] cache，因為它比較快
- [ ] 把產物 commit 回儲存庫

> 解析：artifact 是跨 job 傳遞本次產物的機制；cache 是給未來執行加速用的。

**4. 下列哪一項不應該放進 cache？**
- [x] 部署用的存取權杖
- [ ] 下載好的相依套件
- [ ] 編譯器的中間產物

> 解析：cache 可能被能觸發 workflow 的人讀取，機密資料應放在 secrets，不要進 cache。
:::

## 3-3 Secrets、環境與部署批准

部署需要權杖、密碼、簽章金鑰這類機密資料。**secrets** 是 GitHub 提供的加密儲存：在儲存庫（或組織、環境）設定中建立，workflow 裡用 `${{ secrets.名稱 }}` 引用，執行 log 中會自動遮罩（mask）其值。

```yaml
    steps:
      - name: 部署
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

- **永遠不要把機密寫進程式碼或 workflow 檔案**，也不要用 `echo` 印出來測試；遮罩不是萬無一失，編碼或拆分後的值可能繞過遮罩。透過 `env` 傳給指令，不要直接內嵌在 `run` 字串裡。
- 區分 **secrets**（機密）與 **vars**（非機密設定，如部署區域、功能開關，用 `${{ vars.名稱 }}`，可公開檢視）。來自 fork 的 PR **拿不到 secrets**，這是刻意的安全設計，不要設計成「fork PR 也必須部署」的流程。

**環境（environment）把部署目標變成一等公民。** 在儲存庫設定中建立 `staging`、`production` 等環境後，job 可以宣告 `environment: production`，並獲得三種保護：

1. **必要審查者（required reviewers）**：job 執行前必須有人批准，適合正式環境部署。
2. **等待時間（wait timer）**與**部署分支限制**：批准後再等一段時間才執行（留出取消窗口），且只允許特定分支或標籤部署到該環境。

環境也有自己專屬的 secrets 與 vars，`production` 的權杖不會被 `staging` 的 job 讀到；環境還可以設定 URL，部署完成後在 PR 與儲存庫頁面顯示連結：

```yaml
  deploy-production:
    needs: build
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: {name: production, url: https://example.com}
    steps:
      - uses: actions/download-artifact@v4
        with: {name: dist}
      - name: 部署到正式環境
        env: {DEPLOY_TOKEN: "${{ secrets.DEPLOY_TOKEN }}"}
        run: ./deploy.sh
```

同名 secret 的優先順序：環境層級覆蓋儲存庫層級，儲存庫層級覆蓋組織層級。

更進階的做法是 **OIDC（OpenID Connect）**：workflow 向 GitHub 取得短效身分權杖，再向雲端供應商換取臨時憑證，完全不需要長期保存的雲端金鑰。啟用方式是在 job 的 `permissions` 中加上 `id-token: write`，再使用雲端供應商提供的登入 action。能用 OIDC 時優先用它，因為沒有長期金鑰就沒有金鑰外洩與輪替的煩惱。
:::tip[💡 小技巧]
把「建置」與「部署」拆成兩個 job，中間用 artifact 傳遞產物。這樣部署批准等待期間不需要重新建置，而且批准者看到的正是即將部署的那一份產物。
:::
:::warning[⚠️ 常見錯誤]
為了除錯而在 step 裡印出 secrets（哪怕只印一部分）是非常危險的習慣。正確做法是檢查「有沒有設定」而不是「值是什麼」，例如印出長度或只印出是否為空；真的懷疑值錯誤時，直接到設定頁重新填入。
:::
:::example[📝 例題 1：secrets 還是 vars？]
**題目**：以下設定各應放在 secrets 還是 vars？A. 部署權杖；B. 部署區域 `ap-east-1`；C. 資料庫密碼；D. 是否啟用新版介面的開關。

**步驟**：

1. A、C 是機密憑證 → secrets；B、D 是非機密設定，公開也無妨 → vars。

**解答**：A、C 用 secrets；B、D 用 vars。
:::
:::example[📝 例題 2：設計正式環境保護]
**題目**：團隊要求：只有 `main` 分支能部署到正式環境，部署前必須有一位維護者批准，且正式環境的權杖不能被其他 job 讀到。請說明設定方式。

**步驟**：

1. 建立 `production` environment，部署分支只允許 `main`，required reviewers 設為維護者。
2. 把權杖存為 `production` 環境專屬 secret，部署 job 宣告 `environment: production`。

**解答**：用 environment 的分支限制＋必要審查者＋環境專屬 secret 三者組合達成。
:::
:::quiz[🧠 小測 3-3]
**1. 來自 fork 的 PR 觸發的 workflow，為什麼拿不到 secrets？**
- [x] 避免陌生人藉 PR 取得儲存庫的機密憑證
- [ ] 因為 fork 的網路比較慢
- [ ] 因為 secrets 只能用在排程觸發

> 解析：這是刻意的安全設計；fork PR 的程式碼未經信任，不能接觸機密。

**2. 非機密的設定值（例如部署區域）應該放在哪裡？**
- [x] vars，用 `${{ vars.名稱 }}` 引用
- [ ] secrets，因為比較安全
- [ ] 直接寫死在每一支指令裡

> 解析：vars 專為非機密設定設計，可公開檢視；secrets 應只放真正的機密。

**3. environment 的 required reviewers 有什麼作用？**
- [x] job 執行前必須有人批准，適合正式環境部署
- [ ] 自動審查程式碼品質
- [ ] 讓 job 執行得更快

> 解析：必要審查者是部署批准機制，job 會暫停等待指定人員批准。

**4. OIDC 相比長期保存的雲端金鑰，優勢是什麼？**
- [x] 使用短效權杖換取臨時憑證，不需保存與輪替長期金鑰
- [ ] 執行速度比較快
- [ ] 不需要網路連線

> 解析：OIDC 讓 workflow 以短效身分換取臨時憑證，消除了長期金鑰外洩的風險。
:::

## 3-4 權限、成本與除錯

**權限要收緊到最小範圍。** 每個 job 都會拿到一個自動產生的 `GITHUB_TOKEN`，預設權限可能比需要的多。在 workflow 或 job 層級宣告 `permissions`，只給必要的權限：

```yaml
permissions: {contents: read}

jobs:
  release:
    runs-on: ubuntu-latest
    permissions: {contents: write, pull-requests: write}  # 建 release、留言
    steps: [{uses: actions/checkout@v4}, {run: echo "建立 release"}]
```

唯讀的 CI 只給 `contents: read`；需要留言、建 release、推套件時才在該 job 額外開通。權限越小，萬一某個第三方 action 出問題或被入侵，損害範圍越有限。同理，第三方 action 應固定版本，嚴格時固定到完整 commit SHA，避免標籤被移動時悄悄換上別的程式碼。

**concurrency 避免互相踩踏。** 同一個 PR 連續推送多次時，舊的 CI 還沒跑完、新的又開始，既浪費資源也可能讓部署互相覆蓋。用 `concurrency` 把同一組的執行序列化或取消舊的：

```yaml
concurrency: {group: "ci-${{ github.ref }}", cancel-in-progress: true}
```

`group` 是分組鍵：同一分支的執行歸同一組。`cancel-in-progress: true` 表示新執行開始時取消同組的舊執行，適合 CI；部署則通常設為 `false`，讓進行中的部署跑完、新的排隊等待，避免部署到一半被砍斷。
**timeout 防止無限等待。** job 預設最長可跑 6 小時，一個卡住的指令可能白白燒掉大量分鐘數。給 job 與關鍵 step 設定 `timeout-minutes`，讓異常及早失敗：
```yaml
jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - {run: npm test, timeout-minutes: 10}
```

**成本主要來自執行分鐘數。** 私有儲存庫的 Actions 分鐘數有配額與計費，不同作業系統的倍率不同（Linux 最便宜，Windows 與 macOS 依序更貴），因此：能用 Linux 跑的就不要用 macOS；matrix 組合要克制；用 `paths` 過濾跳過無關變更；用 cache 縮短每一次執行；用 concurrency 取消過時的執行。公開儲存庫使用標準 runner 通常免費，但仍應避免無意義的浪費，因為等待時間本身就是成本。

**除錯從 log 開始。** Actions 頁面可以逐 step 展開 log，失敗的 step 會標紅。實用的除錯手法包括：

- **重新執行失敗的 job**（Re-run failed jobs）：只重跑失敗部分，適合網路暫時故障；但若每次靠重跑才過，代表測試不穩定，要修測試而非養成重跑習慣。
- **開啟除錯 log 與檢查 context**：在 secrets 或 vars 加入 `ACTIONS_STEP_DEBUG: true` 取得詳細 log；暫時加 step 印出 `github.event_name`、`github.ref` 等非機密 context，確認條件判斷符合預期。
- **在本機重現並先驗證 YAML**：把 step 指令逐一在本機執行，區分指令錯誤與環境差異；縮排錯誤是 workflow 無法啟動的常見原因，推送前用編輯器 YAML 擴充套件或 `actionlint` 檢查。
:::tip[💡 小技巧]
給每個 step 取一個清楚的 `name`。log 裡看到「執行單元測試」比看到一長串指令更容易定位失敗位置，團隊成員也更容易看懂流程。
:::
:::warning[⚠️ 常見錯誤]
把 `permissions` 設成 `write-all` 或完全不宣告，是最常見的權限過寬問題。尤其是會處理外部輸入的 workflow（例如依 Issue 內容自動留言），過寬的權限可能被利用來竄改儲存庫。原則是：預設唯讀，需要寫入的 job 才逐項開通。
:::
:::example[📝 例題 1：選擇 concurrency 設定]
**題目**：A 是 PR 的 CI，B 是正式環境部署。兩者各適合怎樣的 `concurrency` 設定？

**步驟**：

1. CI 只關心最新提交，舊執行可取消 → `group` 用分支或 PR 編號，`cancel-in-progress: true`；部署不可中斷 → `group` 用環境名稱，`cancel-in-progress: false`。

**解答**：CI 用取消舊執行；部署用排隊等待。
:::
:::example[📝 例題 2：CI 跑了 5 小時才失敗]
**題目**：某 job 偶爾會卡住數小時才逾時失敗，浪費大量分鐘數。應該如何改善？

**步驟**：

1. 依正常執行時間（例如 8 分鐘）給 job 設定 `timeout-minutes: 15`，可疑 step 設定更短逾時。
2. 開啟除錯 log 或上傳失敗時的 log artifact，找出卡住的指令並修復根源。

**解答**：先用 timeout 止血，再從 log 找出卡住的原因。
:::
:::quiz[🧠 小測 3-4]
**1. `permissions: contents: read` 的用意是？**
- [x] 把 GITHUB_TOKEN 收緊為唯讀，降低第三方 action 出問題時的損害
- [ ] 讓 workflow 執行得更快
- [ ] 讓儲存庫變成唯讀，誰都不能推送

> 解析：permissions 控制的是該次執行所用權杖的權限；最小權限是基本安全原則。

**2. 正式環境部署的 concurrency 為什麼通常設 `cancel-in-progress: false`？**
- [x] 避免部署進行到一半被取消，新的部署排隊等待
- [ ] 因為部署不能使用 concurrency
- [ ] 為了讓部署跑得更快

> 解析：CI 可以取消舊執行，部署中斷卻可能留下不一致的狀態，因此應排隊。

**3. `timeout-minutes` 主要解決什麼問題？**
- [x] 指令卡住時及早失敗，避免白白消耗數小時的分鐘數
- [ ] 網路太慢時自動加速
- [ ] 讓排程更準時

> 解析：job 預設可跑長達 6 小時；設定合理的逾時能及早暴露異常並控制成本。

**4. workflow 完全沒有啟動、Actions 頁面也找不到紀錄，最先懷疑什麼？**
- [x] YAML 語法或縮排錯誤，檔案無法被解析
- [ ] 儲存庫的星星數太少
- [ ] 電腦的時區設定錯誤

> 解析：YAML 解析失敗時 workflow 不會被註冊；推送前用編輯器擴充套件或 actionlint 檢查可避免。
:::
:::try[🧪 試試看]
1. 在一個練習用儲存庫建立 CI workflow：`push` 到 `main` 與 `pull_request` 時觸發，包含 lint 與 test 兩個平行 job。
2. 把 test job 改成 matrix，至少涵蓋兩個版本，並設定 `fail-fast: false`。
3. 為相依套件加上 cache，key 包含鎖定檔的 `hashFiles`，比較兩次執行的時間差異。
4. 建立 `staging` environment 並設定 required reviewers 為自己，再加一個部署 job 宣告該 environment，推送後到 Actions 頁面完成批准流程。
5. 給 workflow 加上 `permissions: contents: read`、`concurrency` 與 `timeout-minutes`，連續推送兩次，觀察舊執行是否被取消。
:::
:::challenge[🔥 挑戰題]
1. 把 CI 的共同步驟抽成 composite action 或 reusable workflow，讓兩個儲存庫共用，並思考版本如何管理。
2. 設計一個「只在標籤推送時執行」的發布 workflow：建置、產生 artifact、建立 release，並說明權限要開通哪些項目。
3. 估算一個 matrix 為 3 個作業系統 × 4 個版本的 workflow 每次觸發會產生幾個 job；若每個 job 平均 5 分鐘，討論如何用組合刪減與 cache 降低成本。
:::
:::key[🔑 名詞卡]
**workflow**：一份自動化流程定義，放在 `.github/workflows/`。**trigger**：觸發 workflow 的事件，如 `push`、`pull_request`、`schedule`。**job**：在獨立虛擬機上執行的一組工作，可用 `needs` 宣告依賴。**step**：job 內依序執行的單一步驟，分 `uses` 與 `run` 兩種。**matrix**：用一份定義展開多個版本／作業系統組合的機制。**cache**：保存相依套件等內容以加速下一次執行。**artifact**：本次執行的產物檔案，可跨 job 傳遞與下載查看。**secrets**：加密保存的機密值，log 中自動遮罩。**vars**：非機密的設定值。**environment**：部署目標，可設定批准、等待時間與分支限制。**OIDC**：以短效身分權杖換取雲端臨時憑證，免保存長期金鑰。**permissions**：限制 `GITHUB_TOKEN` 權限範圍的宣告。**concurrency**：控制同組執行序列化或取消舊執行的機制。**timeout-minutes**：job 或 step 的最長執行時間。
:::
:::exam[🏆 大測：第 3 章]
**1. 下列哪一個觸發適合「維護者手動按下按鈕才部署」？**
- [x] `workflow_dispatch`
- [ ] `push`
- [ ] `schedule`

> 解析：`workflow_dispatch` 提供手動觸發，還可搭配 inputs 讓操作者選參數。

**2. job A 必須等 job B 成功後才執行，應該怎麼寫？**
- [x] 在 A 中宣告 `needs: B`
- [ ] 把 A 寫在 B 的後面就好
- [ ] 在 A 中宣告 `after: B`

> 解析：job 預設平行；依賴關係必須用 `needs` 明確宣告。

**3. matrix 為 2 個作業系統 × 3 個版本，未做刪減時產生幾個 job？**
- [x] 6 個
- [ ] 5 個
- [ ] 3 個

> 解析：matrix 組合數相乘：2 × 3 = 6。

**4. cache 與 artifact 的分工是？**
- [x] cache 加速下一次執行，artifact 保存本次產物
- [ ] cache 保存產物，artifact 加速下一次執行
- [ ] 兩者完全相同，只是名稱不同

> 解析：相依套件放 cache；建置結果與報告放 artifact。

**5. 機密權杖在 workflow 中最安全的傳遞方式是？**
- [x] 透過 `env` 傳入指令，不印出、不寫進檔案
- [ ] 直接寫在 `run` 指令字串裡
- [ ] 寫進程式碼再用 `.gitignore` 排除

> 解析：透過環境變數傳遞可避免被 shell 展開或出現在程序列表；機密永遠不進版控。

**6. 正式環境部署前需要人工批准，應該使用什麼？**
- [x] environment 的 required reviewers
- [ ] 在指令裡加 `sleep` 等待
- [ ] 把部署 job 寫成兩個

> 解析：environment 的必要審查者會讓 job 暫停等待批准，是標準的部署批准機制。

**7. 唯讀 CI 的 `permissions` 建議設定為？**
- [x] `contents: read`
- [ ] `write-all`
- [ ] 不宣告，預設最安全

> 解析：最小權限原則：預設唯讀，需要寫入時才在該 job 逐項開通。

**8. 同一 PR 連續推送，舊 CI 還沒跑完，最適合的處理是？**
- [x] 用 `concurrency` 分組並 `cancel-in-progress: true`
- [ ] 等舊 CI 跑完再說
- [ ] 刪除 PR 重新開

> 解析：CI 只關心最新提交，取消過時執行可省時間與分鐘數。

**9. 下列哪一項最能降低私有儲存庫的 Actions 成本？**
- [x] 用 Linux runner、克制 matrix 組合、善用 cache 與路徑過濾
- [ ] 全部改用 macOS runner
- [ ] 把所有 job 合併成一個超長 job

> 解析：分鐘數乘上作業系統倍率是主要成本；減少組合、縮短時間、跳過無關觸發最有效。

**10. 測試偶爾失敗、重跑就通過，正確的態度是？**
- [x] 視為不穩定測試，找出根源並修復
- [ ] 養成每次重跑的習慣即可
- [ ] 把該測試刪除

> 解析：重跑只能處理偶發的基礎設施故障；反覆不穩定代表測試或程式有問題，必須修復。
:::
