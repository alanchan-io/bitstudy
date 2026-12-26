---
title: '安全：Dependabot、secret scanning 與權限'
order: 7
level: 3
minutes: 26
summary: '學會管理 GitHub 儲存庫的安全風險：看懂 Dependabot 警示、設定版本更新、處理外洩的密鑰，並以最小權限原則管理 token、Actions 權限與雙重驗證。'
---

:::note[📌 本章重點]
專案的安全問題大多不是來自自己寫的程式碼，而是來自三個地方：用到的第三方套件有已知漏洞、密鑰不小心被提交進儲存庫、以及帳號與 token 的權限開得太大。這一章介紹 GitHub 內建的三道防線：Dependabot 負責盯住依賴套件，secret scanning 負責攔截與發現外洩的密鑰，最小權限原則則讓即使出事，損害也控制在最小範圍。
:::

## 7-1 依賴風險與 Dependabot 警示

現代專案很少從零寫起。一個網站可能用到數十個直接依賴的套件，而每個套件又再依賴其他套件，稱為**傳遞依賴（transitive dependencies）**。全部加起來，專案實際執行的第三方程式碼往往遠多於自己寫的程式碼。這些套件只要其中一個被發現安全漏洞，整個專案就可能受影響，這就是**依賴風險**，也稱為供應鏈風險的一部分。

GitHub 為此提供三個互相配合的功能：

- **Dependency graph（依賴圖）**：自動解析 `package.json`、`requirements.txt`、`Gemfile.lock` 等清單檔，列出專案用到的所有套件與版本，位置在儲存庫的「Insights → Dependency graph」。
- **Dependabot alerts（警示）**：把依賴圖與 GitHub 的漏洞資料庫（GitHub Advisory Database）比對，發現你用的版本有已知漏洞時，在「Security」分頁發出警示。
- **Dependabot security updates（安全更新）**：開啟後，Dependabot 會自動開 Pull Request，把有漏洞的套件升級到已修復的版本。

每一則警示包含幾個重要資訊，閱讀時要逐項確認：

| 欄位 | 意義 | 判斷方式 |
| --- | --- | --- |
| Severity（嚴重程度） | Critical／High／Moderate／Low | 先處理 Critical 與 High |
| Vulnerable versions | 受影響的版本範圍 | 確認自己是否落在範圍內 |
| Patched version | 已修復的版本 | 升級目標 |
| CVE／GHSA 編號 | 漏洞的公開識別碼 | 查閱詳情與影響範圍 |
| Dependency | 是直接依賴還是傳遞依賴 | 傳遞依賴通常要升級上層套件 |

處理警示的標準流程如下：

1. **先看嚴重程度與可利用條件**：漏洞描述會說明需要什麼條件才會被觸發，例如「處理不受信任的輸入時」。若你的專案根本沒有用到該功能，風險較低，但仍應排入修復計畫。
2. **升級到修復版本**：優先合併 Dependabot 開的安全更新 PR；若沒有自動 PR，手動更新清單檔並重新產生 lock 檔。
3. **跑測試再合併**：升級可能帶來不相容變更，CI 通過後才合併。
4. **無法立刻升級時先緩解**：例如暫時停用相關功能、限制輸入來源，並在警示上留下說明與期限。
5. **Dismiss（忽略）要有理由**：GitHub 允許以「誤報」「風險可接受」等理由關閉警示，但應寫明理由，不要為了讓清單變乾淨而隨手關閉。

還有一種情況要特別留意：**沒有修復版本**。這時可能需要換用其他套件、改用上層套件的新版本，或在自己程式碼中避開有問題的用法。警示頁面與漏洞公告通常會給出建議做法。

啟用方式：在儲存庫「Settings → Code security」中開啟 Dependency graph、Dependabot alerts 與 Dependabot security updates。公開儲存庫預設啟用警示；私人儲存庫需要手動開啟（部分進階功能依方案而定）。

:::tip[💡 小技巧]
把「Security」分頁加入每週例行檢查，並開啟警示的電子郵件或通知訂閱。漏洞公開後往往很快被利用，警示出現的第一天就處理，遠比一個月後一次清完安全。
:::

:::warning[⚠️ 常見錯誤]
看到警示就直接按 Dismiss，或只升級清單檔卻沒有更新 lock 檔。前者把風險藏起來而不是解決；後者會讓實際安裝的版本仍然停留在有漏洞的版本，警示也不會消失。
:::

:::example[📝 例題 1：先處理哪一則警示？]
**題目**：儲存庫同時出現三則警示：A. High 嚴重程度，套件負責處理使用者上傳的檔案；B. Low 嚴重程度，套件只用於本機開發工具；C. Critical 嚴重程度，但受影響的功能在專案中沒有啟用。應該先處理哪一則？

**步驟**：

1. 先看嚴重程度：C 是 Critical，A 是 High，B 是 Low。
2. 再看可利用條件：A 處理不受信任的輸入，實際暴露風險最高；C 的功能未啟用，短期風險較低；B 只在開發環境使用。
3. 因此先修 A，緊接著排程處理 C（避免日後啟用功能時忘記），B 隨一般更新處理。

**解答**：先處理 A，再處理 C，最後是 B。嚴重程度與實際暴露面要一起判斷。
:::

:::example[📝 例題 2：傳遞依賴有漏洞怎麼辦？]
**題目**：警示指出有漏洞的套件是傳遞依賴，你的 `package.json` 裡根本沒有它。應該怎麼做？

**步驟**：

1. 在警示頁面或依賴圖中查看它是由哪個直接依賴引入的。
2. 先檢查該直接依賴是否有新版本改用了已修復的傳遞依賴，有的話升級直接依賴。
3. 若沒有，可用套件管理工具的覆寫機制（例如 npm 的 `overrides`）指定安全版本，並在 PR 說明中記錄原因。
4. 升級後重新產生 lock 檔，確認警示消失並跑完測試。

**解答**：透過升級上層套件或覆寫版本來修復傳遞依賴，而不是因為「不是我直接裝的」就忽略。
:::

:::quiz[🧠 小測 7-1]
**1. Dependabot alerts 的資料來源與比對方式是？**
- [x] 把依賴圖中的套件版本與 GitHub 漏洞資料庫比對
- [ ] 掃描程式碼中的錯字
- [ ] 檢查 commit 訊息格式

> 解析：Dependabot 先由 dependency graph 得知你用了哪些套件與版本，再與 Advisory Database 比對，命中已知漏洞就發出警示。

**2. 下列哪一項是傳遞依賴？**
- [x] 你安裝的套件自己又依賴的套件
- [ ] 寫在 README 裡的套件
- [ ] 只在測試中使用的套件

> 解析：直接寫在清單檔的是直接依賴；由這些套件再引入的，就是傳遞依賴，一樣會帶來風險。

**3. 收到 High 嚴重程度的警示，較正確的第一步是？**
- [x] 查看受影響版本、修復版本與觸發條件，再安排升級
- [ ] 立刻 Dismiss 讓清單變乾淨
- [ ] 刪除整個儲存庫

> 解析：先理解影響範圍與修復版本，再升級並測試；Dismiss 只適用於誤報或已評估可接受的風險。

**4. 升級套件後警示仍未消失，最常見的原因是？**
- [x] lock 檔沒有更新，實際安裝版本仍是有漏洞的版本
- [ ] GitHub 伺服器故障
- [ ] 分支名稱不正確

> 解析：清單檔寫的是版本範圍，lock 檔才鎖定實際版本；兩者都要更新，警示才會解除。
:::

## 7-2 Dependabot 版本更新設定

上一節的安全更新只在「有漏洞」時才開 PR。**Dependabot version updates（版本更新）**則是定期檢查所有依賴，主動開 PR 把套件升級到最新版本，讓專案不要落後太多、日後升級更痛苦。設定檔放在儲存庫的 `.github/dependabot.yml`。

一個基本範例如下：

```yaml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 5
    labels:
      - "dependencies"
  - package-ecosystem: "github-actions"
    directory: "/"
    schedule:
      interval: "weekly"
```

逐項說明：

- **`package-ecosystem`**：套件生態系，例如 `npm`、`pip`、`bundler`、`cargo`、`github-actions`。一個專案用了幾種，就寫幾個項目；`github-actions` 能幫忙更新 workflow 裡用到的 action 版本，很容易被忘記。
- **`directory`**：清單檔所在目錄。monorepo 有多個子專案時，每個目錄各寫一項。
- **`schedule.interval`**：檢查頻率，可選 `daily`、`weekly`、`monthly`。大多數專案用 `weekly` 就足夠，太頻繁只會製造 PR 噪音。
- **`open-pull-requests-limit`**：同時開啟的更新 PR 上限，避免一次湧入幾十個 PR。
- **`labels`**：自動加上標籤，方便篩選與自動化處理。

進階設定能讓更新更可控：

```yaml
    groups:
      minor-and-patch:
        update-types:
          - "minor"
          - "patch"
    ignore:
      - dependency-name: "some-package"
        versions: [">= 3.0.0"]
    commit-message:
      prefix: "chore(deps)"
```

- **`groups`**：把多個套件的更新合併成一個 PR，例如把所有 minor／patch 更新打包，大幅減少 PR 數量；major 更新則保留獨立 PR 逐一審查。
- **`ignore`**：暫時忽略某個套件或某個版本範圍，例如已知新版不相容時。忽略應附上理由並定期檢視，不要永久放著。
- **`commit-message.prefix`**：讓 Dependabot 的 commit 符合團隊的訊息慣例。

處理更新 PR 的原則：

1. **靠 CI 把關**：更新 PR 必須通過測試才合併；沒有測試的專案，至少手動啟動一次確認主要功能正常。
2. **major 更新逐一審查**：閱讀套件的 release notes，確認有無破壞性變更。
3. **不要長期擱置**：擱置的 PR 會愈來愈舊、衝突愈來愈多；不想更新就用 `@dependabot ignore` 指令或設定 `ignore`，並記錄原因。
4. **可以在 PR 留言下指令**：例如 `@dependabot rebase` 讓它更新分支、`@dependabot recreate` 重新產生 PR。

注意：版本更新與安全更新是兩個獨立開關。即使沒有設定 `dependabot.yml`，只要開啟安全更新，有漏洞時仍會收到修復 PR；反之，只設定版本更新而不開警示，就少了漏洞通知。兩者應該一起啟用。

:::tip[💡 小技巧]
用 `groups` 把 minor 與 patch 更新打包成一個 PR，major 更新分開審查。這樣每週通常只多一兩個 PR，團隊才不會因為噪音而開始忽略 Dependabot。
:::

:::warning[⚠️ 常見錯誤]
把 `schedule.interval` 設成 `daily` 又不設 `open-pull-requests-limit`，結果 PR 塞爆儲存庫，團隊乾脆把 Dependabot 關掉。頻率與上限要配合團隊實際能審查的速度。
:::

:::example[📝 例題 1：寫出 Python 專案的設定]
**題目**：一個 Python 專案的 `requirements.txt` 在根目錄，希望每週檢查一次更新，同時最多開 3 個 PR。請寫出 `dependabot.yml`。

**步驟**：

1. 檔案位置固定是 `.github/dependabot.yml`，開頭寫 `version: 2`。
2. 生態系填 `pip`，目錄填 `/`。
3. 排程填 `weekly`，上限填 `3`。

**解答**：

```yaml
version: 2
updates:
  - package-ecosystem: "pip"
    directory: "/"
    schedule:
      interval: "weekly"
    open-pull-requests-limit: 3
```
:::

:::example[📝 例題 2：更新 PR 太多怎麼辦？]
**題目**：團隊抱怨每週有十幾個 Dependabot PR，看不完。有哪些調整方式？

**步驟**：

1. 用 `groups` 把 minor／patch 更新合併成一個 PR。
2. 把 `schedule.interval` 改為 `weekly` 甚至 `monthly`（安全更新不受影響，仍會即時開 PR）。
3. 設定 `open-pull-requests-limit` 控制同時開啟的數量。
4. 對暫時不能升級的套件用 `ignore` 並記錄原因。

**解答**：分組打包、降低頻率、設上限、忽略特殊套件，四者配合即可把噪音降到可管理的程度。
:::

:::quiz[🧠 小測 7-2]
**1. Dependabot 版本更新的設定檔放在哪裡？**
- [x] `.github/dependabot.yml`
- [ ] `README.md`
- [ ] `.gitignore`

> 解析：設定檔固定放在 `.github/dependabot.yml`，Dependabot 會自動讀取。

**2. `package-ecosystem: "github-actions"` 的用途是？**
- [x] 更新 workflow 中使用的 action 版本
- [ ] 更新 GitHub 帳號設定
- [ ] 刪除舊的 workflow

> 解析：actions 本身也是依賴，同樣會過時或有漏洞，應納入 Dependabot 管理。

**3. `groups` 設定主要解決什麼問題？**
- [x] 把多個更新合併成一個 PR，減少 PR 數量
- [ ] 把團隊成員分組
- [ ] 加密套件清單

> 解析：分組能把同類更新打包，例如所有 minor／patch 更新合成一個 PR 審查。

**4. 版本更新與安全更新的關係是？**
- [x] 兩個獨立功能，應一起啟用
- [ ] 只能二選一
- [ ] 版本更新會自動取代安全更新

> 解析：安全更新針對已知漏洞即時修復；版本更新定期追新。兩者互補，缺一不可。
:::

## 7-3 Secret scanning 與外洩處理（撤銷、輪換、清歷史）

**Secret（密鑰）**泛指不該公開的憑證：API key、存取 token、密碼、私鑰、資料庫連線字串等。一旦密鑰被提交進 Git，問題比一般檔案大得多，因為 Git 會保存完整歷史：即使下一個 commit 把它刪掉，任何人都能從舊 commit 把它找回來。公開儲存庫更要假設密鑰在推送的瞬間就已被自動化程式掃描並收集。

GitHub 的防線是 **secret scanning**，分成兩個時機：

- **Push protection（推送保護）**：在你 `git push` 的當下檢查內容，若偵測到已知格式的密鑰，直接拒絕推送並提示位置。這是最理想的攔截點，因為密鑰根本沒有進入遠端。
- **Secret scanning alerts（警示）**：持續掃描儲存庫的全部歷史與新提交，發現疑似密鑰時在「Security」分頁發出警示，包含密鑰類型、出現位置與是否仍有效（部分類型支援有效性檢查）。

它能辨識許多服務的密鑰格式，例如 GitHub token、雲端服務金鑰、支付服務金鑰等。偵測不到自訂格式的密碼，所以不能只依賴它；預防仍要靠習慣：密鑰一律放在環境變數或 GitHub 的 **Actions secrets**／**Codespaces secrets** 中，並把 `.env` 等檔案寫入 `.gitignore`。

萬一密鑰已經外洩，處理順序非常重要，**第一步永遠是撤銷，而不是刪檔案**：

1. **撤銷（revoke）**：立刻到發行該密鑰的服務把舊密鑰作廢。這一步完成後，外洩的密鑰就失去作用，爭取到後續處理的時間。
2. **輪換（rotate）**：產生新密鑰，更新到所有使用它的地方（本機 `.env`、Actions secrets、伺服器設定），確認服務正常。
3. **檢查使用紀錄**：查看該服務的存取日誌，確認舊密鑰在外洩期間有沒有異常使用；若有，依服務的流程通報並擴大檢查。
4. **清除歷史（purge history）**：用 `git filter-repo` 等工具從所有 commit 中移除密鑰，再 force push。這一步是為了避免密鑰繼續散布、也讓警示能關閉，但要注意：它會改寫全部 commit 的雜湊值，所有協作者必須重新 clone 或仔細同步；已經被 fork 或下載的副本也無法收回。
5. **關閉警示並記錄**：在 secret scanning 警示上標記處理結果，寫下發生原因與預防措施。

為什麼順序不能顛倒？因為清歷史需要時間，而且無法保證副本不存在；只要舊密鑰還有效，任何拿到它的人都能使用。撤銷是唯一能立刻止血的動作。

另外要分清 **secrets 與 variables**：Actions 的 variables 是明文設定（例如部署環境名稱），secrets 才是加密儲存、執行時遮罩顯示的敏感值。把密鑰放進 variables 或直接寫在 workflow 檔案裡，等於公開。

:::tip[💡 小技巧]
新儲存庫建立時就先寫好 `.gitignore`（包含 `.env`、`*.pem`、憑證檔），並在「Settings → Code security」開啟 push protection。攔截在推送當下，遠比事後清歷史輕鬆。
:::

:::warning[⚠️ 常見錯誤]
發現密鑰外洩後，只做一個新 commit 把它刪掉就以為沒事。舊 commit 裡的密鑰依然存在且可能仍有效；正確做法是先撤銷與輪換，再視情況清除歷史。
:::

:::example[📝 例題 1：API key 被推上公開儲存庫]
**題目**：你不小心把含有 API key 的 `.env` 提交並推送到公開儲存庫，五分鐘後才發現。請列出處理步驟。

**步驟**：

1. 立刻到該 API 服務的後台撤銷這把 key。
2. 產生新 key，更新本機與 Actions secrets，確認程式正常。
3. 查看服務的使用紀錄，確認有無異常呼叫。
4. 把 `.env` 加入 `.gitignore`，從儲存庫移除檔案；評估是否需要用 `git filter-repo` 清除歷史並通知協作者。
5. 在 secret scanning 警示上記錄處理結果。

**解答**：撤銷 → 輪換 → 查紀錄 → 清除檔案與歷史 → 記錄。刪除檔案排在撤銷之後，因為止血最優先。
:::

:::example[📝 例題 2：push protection 擋下推送]
**題目**：`git push` 時 GitHub 拒絕推送，訊息指出某個檔案含有疑似 token。應該怎麼做？

**步驟**：

1. 先不要急著繞過保護；打開訊息指出的檔案與行號確認。
2. 若真的是密鑰：從檔案中移除，改用環境變數或 secrets，並修正相關 commit（例如用 `git commit --amend` 或互動式 rebase），再重新推送。同時考慮這把密鑰是否曾出現在其他地方，必要時直接輪換。
3. 若確定是誤報（例如範例用的假字串），才依提示連結說明理由並允許推送。

**解答**：先確認、移除密鑰並改用 secrets；只有確認誤報時才繞過保護，不要養成無條件略過的習慣。
:::

:::quiz[🧠 小測 7-3]
**1. 密鑰外洩後，第一件要做的事是？**
- [x] 到發行服務撤銷舊密鑰
- [ ] 刪除含有密鑰的檔案再 commit
- [ ] 把儲存庫改成私人

> 解析：撤銷能立刻讓外洩密鑰失效；刪檔案或改私人設定都無法阻止已取得密鑰的人使用它。

**2. 為什麼只刪除檔案無法解決密鑰外洩？**
- [x] Git 歷史的舊 commit 中仍保存著密鑰
- [ ] 檔案會自動復原
- [ ] GitHub 不允許刪除檔案

> 解析：Git 保存完整歷史，任何人都能從舊 commit 取回密鑰；必須撤銷輪換，必要時再清除歷史。

**3. Push protection 的作用時機是？**
- [x] 在 `git push` 當下檢查並攔截含有密鑰的推送
- [ ] 每個月掃描一次
- [ ] 只在合併 PR 時檢查

> 解析：Push protection 在密鑰進入遠端之前就攔截，是成本最低的防線。

**4. Actions secrets 與 variables 的差別是？**
- [x] secrets 加密儲存並遮罩顯示，variables 是明文設定
- [ ] 兩者完全相同
- [ ] variables 比較安全

> 解析：密鑰必須放 secrets；variables 適合放非敏感的設定值，放密鑰等於公開。
:::

## 7-4 權限最小化：token、Actions 權限與雙重驗證

**最小權限原則（principle of least privilege）**是整章的總結：每個帳號、token 與自動化流程，只給完成工作所必需的最小權限。這樣即使某個憑證外洩或某個流程出錯，損害也被限制在小範圍內。

**Personal access token（PAT）**是程式存取 GitHub 的憑證，有兩種：

| 類型 | 特點 | 建議 |
| --- | --- | --- |
| Fine-grained PAT | 可限定儲存庫範圍與逐項權限（唯讀／讀寫），必須設到期日 | 優先使用 |
| Classic PAT | 以 scope 為單位，範圍較粗（例如 `repo` 涵蓋所有儲存庫） | 只在工具不支援 fine-grained 時使用 |

建立 token 時的原則：只選需要的儲存庫、權限能唯讀就不要給讀寫、到期日設短一點（例如 30 至 90 天）、每個用途各建一個 token 方便個別撤銷。token 只在建立時顯示一次，應存放在密碼管理器或 secrets 中，絕不寫進程式碼。長期不用或用途結束的 token 立刻刪除。

**GitHub Actions 的 `GITHUB_TOKEN`** 是每個 workflow 執行時自動產生的臨時 token，結束即失效。它的預設權限可能偏寬，應在 workflow 中明確宣告：

```yaml
permissions:
  contents: read
  pull-requests: write
```

只列出需要的權限，其餘自動為 `none`。例如只跑測試的 workflow 給 `contents: read` 就夠了；需要留言 PR 的才加 `pull-requests: write`。也可以在儲存庫「Settings → Actions → General」把預設權限改為唯讀，讓每個 workflow 必須主動申請寫入權限。另外注意：來自 fork 的 PR 預設拿不到 secrets，`GITHUB_TOKEN` 也是唯讀，這是保護儲存庫的設計，不要為了方便而放寬。

**帳號層面的防護**同樣重要，因為帳號被入侵等於所有儲存庫一起出事：

- **雙重驗證（2FA）**：在「Settings → Password and authentication」啟用，優先使用驗證器 app 或通行金鑰（passkey），並妥善保存復原碼。組織可以強制要求所有成員啟用 2FA（下一章介紹）。
- **定期檢視授權**：檢查已授權的 OAuth apps 與 GitHub Apps，移除不再使用的；安裝新 app 前先看它要求的權限是否合理。
- **SSH 金鑰管理**：每台裝置用獨立金鑰，裝置遺失或停用時逐一移除；私鑰設定密碼保護。
- **提交簽章（commit signing）**：用 GPG 或 SSH 金鑰簽署 commit，讓 GitHub 顯示 Verified，證明提交確實來自你。

把這些做法串起來，就是一套完整的防護：帳號有 2FA、token 範圍小且會到期、Actions 權限逐項宣告、密鑰不進儲存庫、依賴漏洞有人盯。任何一層被突破，其他層仍能限制損害。

:::tip[💡 小技巧]
在每個 workflow 檔案最上方就寫 `permissions:` 區塊，先給唯讀、需要時再逐項加。寫在檔案裡的好處是權限變更會經過 code review，不會有人默默放寬。
:::

:::warning[⚠️ 常見錯誤]
為了省事建立一個永不過期、擁有全部權限的 classic PAT，到處共用。一旦外洩，等於交出整個帳號；而且共用 token 無法判斷是哪個用途出問題，也無法只撤銷其中一個。
:::

:::example[📝 例題 1：幫部署腳本建立 token]
**題目**：一支部署腳本需要讀取某個私人儲存庫的內容並建立 release。應該如何建立 token？

**步驟**：

1. 選擇 fine-grained PAT。
2. 儲存庫範圍只選該儲存庫。
3. 權限只給 Contents 的讀寫（建立 release 需要），其餘不給。
4. 到期日設 90 天，並在行事曆記錄輪換時間。
5. 把 token 存入部署環境的 secrets，不寫進腳本。

**解答**：用限定儲存庫、限定權限、有限期限的 fine-grained PAT，並存放在 secrets 中。
:::

:::example[📝 例題 2：workflow 權限該給多少？]
**題目**：一個 workflow 只負責在 PR 上跑測試，另一個負責在合併後自動建立 release tag 並推送。兩者的 `permissions` 應如何設定？

**步驟**：

1. 測試 workflow 只需讀取程式碼：`contents: read`。
2. 發布 workflow 需要推送 tag：`contents: write`。
3. 兩者都不需要其他權限，未列出的自動為 `none`。

**解答**：測試給 `contents: read`，發布給 `contents: write`；依工作內容逐項給權限，而不是全部給寫入。
:::

:::quiz[🧠 小測 7-4]
**1. 最小權限原則的意思是？**
- [x] 只給完成工作必需的最小權限
- [ ] 所有人都給管理員權限比較方便
- [ ] 權限愈大愈安全

> 解析：權限愈小，憑證外洩或流程出錯時的損害範圍愈小。

**2. Fine-grained PAT 相較於 classic PAT 的優點是？**
- [x] 可限定儲存庫與逐項權限，並設定到期日
- [ ] 永遠不會過期
- [ ] 不需要保管

> 解析：fine-grained PAT 能把範圍縮到單一儲存庫與必要權限，是目前建議的選擇。

**3. workflow 中宣告 `permissions: contents: read` 後，其他未列出的權限會？**
- [x] 自動變成 none
- [ ] 維持預設的寫入權限
- [ ] 全部變成管理員

> 解析：只要宣告了 permissions 區塊，未列出的權限一律為 none，必須逐項申請。

**4. 下列哪一項是帳號層面的基本防護？**
- [x] 啟用雙重驗證（2FA）並保存復原碼
- [ ] 把密碼寫在 README 裡方便查詢
- [ ] 所有裝置共用同一把 SSH 私鑰

> 解析：2FA 讓即使密碼外洩，攻擊者仍難以登入；復原碼則保障自己不會被鎖在門外。
:::

:::try[🧪 試試看]
1. 打開一個自己的儲存庫，到「Settings → Code security」確認 dependency graph、Dependabot alerts、secret scanning 與 push protection 是否已開啟。
2. 新增 `.github/dependabot.yml`，為專案的生態系設定每週更新，並加上 `github-actions`。
3. 檢查帳號的「Settings → Developer settings」，刪除不再使用的 token，把長期 token 改成 fine-grained 並設到期日。
4. 為一個 workflow 加上 `permissions:` 區塊，只保留它真正需要的權限。
5. 確認帳號已啟用雙重驗證，並把復原碼存放在安全的地方。
:::

:::challenge[🔥 挑戰題]
1. 為 Dependabot 設定 `groups`，把 minor／patch 更新打包、major 更新分開，並觀察一週後 PR 數量的變化。
2. 盤點儲存庫的 Actions secrets 與 variables，確認沒有密鑰誤放在 variables，workflow 檔案中也沒有寫死的憑證。
3. 想想看：如果一個擁有 `contents: write` 的 workflow 會執行來自 PR 的程式碼，可能有什麼風險？可以用哪些設定降低風險？
:::

:::key[🔑 名詞卡]
**依賴風險**：第三方套件的漏洞連帶影響專案。**Dependency graph**：GitHub 自動整理的套件清單。**Dependabot alerts**：發現已知漏洞時的警示。**Security updates**：自動開 PR 修復有漏洞的套件。**Version updates**：依 `dependabot.yml` 定期追新版本。**傳遞依賴**：套件再引入的套件。**Secret scanning**：掃描儲存庫中的外洩密鑰。**Push protection**：推送當下攔截密鑰。**撤銷／輪換**：作廢舊密鑰並換發新密鑰。**最小權限原則**：只給必需的最小權限。**Fine-grained PAT**：可限定範圍與期限的個人存取 token。**`GITHUB_TOKEN`**：Actions 執行時的臨時 token。**雙重驗證（2FA）**：密碼之外再加一層驗證。
:::

:::exam[🏆 大測：第 7 章]
**1. 專案依賴風險主要來自哪裡？**
- [x] 第三方套件（包含傳遞依賴）存在已知漏洞
- [ ] commit 數量太多
- [ ] 分支名稱太長

> 解析：專案執行的第三方程式碼往往多於自己寫的，任一套件的漏洞都可能影響整個專案。

**2. Dependabot security updates 的作用是？**
- [x] 自動開 PR 把有漏洞的套件升級到修復版本
- [ ] 自動刪除有漏洞的檔案
- [ ] 封鎖所有 PR

> 解析：安全更新針對警示自動產生修復 PR，審查與測試通過後合併即可。

**3. 警示顯示嚴重程度 Critical，但受影響功能未啟用，較正確的處理是？**
- [x] 排程升級並記錄原因，而不是直接忽略
- [ ] 立刻 Dismiss 且不留說明
- [ ] 刪除儲存庫

> 解析：功能未啟用只是短期風險較低；日後啟用或升級其他套件時仍可能暴露，應排程修復。

**4. `dependabot.yml` 中 `open-pull-requests-limit` 的用途是？**
- [x] 限制同時開啟的更新 PR 數量
- [ ] 限制儲存庫成員人數
- [ ] 限制 commit 大小

> 解析：控制 PR 數量能避免更新噪音塞爆儲存庫，讓團隊願意持續審查。

**5. 想把 minor／patch 更新合併成一個 PR，應使用哪個設定？**
- [x] `groups`
- [ ] `ignore`
- [ ] `schedule`

> 解析：`groups` 能把同類更新打包；`ignore` 是忽略、`schedule` 是頻率。

**6. 密鑰外洩後，正確的處理順序是？**
- [x] 撤銷 → 輪換 → 查紀錄 → 清除歷史
- [ ] 清除歷史 → 撤銷 → 輪換
- [ ] 刪除檔案 → 什麼都不用做

> 解析：撤銷先止血，輪換恢復服務，查紀錄確認影響，最後才清除歷史避免繼續散布。

**7. 為什麼清除 Git 歷史無法完全收回外洩的密鑰？**
- [x] 已被 fork 或下載的副本無法收回
- [ ] GitHub 不允許 force push
- [ ] 歷史清除會刪除整個儲存庫

> 解析：副本一旦散布就無法回收，所以撤銷密鑰本身才是關鍵，清歷史只是輔助。

**8. Push protection 攔截推送時，第一步應該？**
- [x] 確認被指出的內容是否真的是密鑰
- [ ] 無條件繞過保護
- [ ] 關閉 secret scanning

> 解析：先確認真偽；是密鑰就移除並改用 secrets，確認誤報才說明理由後允許推送。

**9. 建立 personal access token 時，較安全的做法是？**
- [x] 使用 fine-grained PAT，限定儲存庫、權限與到期日
- [ ] 建立永不過期的 classic PAT 共用到所有工具
- [ ] 把 token 寫進程式碼方便使用

> 解析：限定範圍與期限能把外洩損害降到最低；共用且永不過期的 token 風險最高。

**10. 只跑測試的 workflow，`permissions` 應如何設定？**
- [x] `contents: read` 即可
- [ ] 給予全部寫入權限
- [ ] 不需要設定，預設最安全

> 解析：測試只需讀取程式碼；明確宣告唯讀能避免預設權限過寬。
:::
