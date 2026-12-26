---
title: 'GitHub API 與自動化'
order: 4
level: 3
minutes: 26
summary: '用程式操作 GitHub：理解 REST API 與個人存取權杖的驗證方式、用 gh CLI 完成日常自動化、掌握 GraphQL 與分頁及速率限制，並認識 Webhook 與 GitHub App 的事件驅動整合方式。'
---

:::note[📌 本章重點]
網頁介面適合人操作，API 適合程式操作。當工作變成「每天檢查五十個儲存庫」「批次建立標籤」「把外部系統的事件同步到 Issue」，就該用 API 與自動化工具。這一章依序介紹 REST API 與驗證、gh CLI、GraphQL 與速率限制，最後是 Webhook 與 GitHub App 這兩種讓外部系統與 GitHub 互相通知、互相授權的機制。
:::

## 4-1 REST API 與驗證方式（PAT、fine-grained token）

**REST API** 把 GitHub 的資源（儲存庫、Issue、Pull Request、Release 等）對應到網址，用 HTTP 方法表達操作：`GET` 讀取、`POST` 建立、`PATCH` 部分更新、`DELETE` 刪除。基礎網址是 `https://api.github.com`，例如讀取某個儲存庫：

```bash
curl -H "Accept: application/vnd.github+json" \
     -H "X-GitHub-Api-Version: 2022-11-28" \
     https://api.github.com/repos/OWNER/REPO
```

回應是 JSON，包含名稱、描述、星星數、預設分支等欄位。兩個標頭值得養成習慣：`Accept` 指定回應格式，`X-GitHub-Api-Version` 固定 API 版本，避免未來版本變更時程式悄悄壞掉。公開資料可以不驗證就讀取，但速率限制很低（每小時 60 次，且以 IP 計算）；要讀取私有資料或進行寫入，就必須驗證身分。

**驗證方式以權杖（token）為主。** 密碼早已不能用於 API。常見的權杖有兩種：

| 種類 | 權限模型 | 適合情境 |
| --- | --- | --- |
| 傳統 PAT（classic personal access token） | 以 scope 授權，例如 `repo`、`workflow`、`read:org`；範圍較粗 | 需要舊有整合相容、或 fine-grained 尚未支援的操作 |
| Fine-grained token | 逐儲存庫授權，權限細分到 contents、issues、pull requests 等項目，可設到期日 | 日常自動化的首選，權限最小化 |

使用方式相同：在標頭帶上 `Authorization: Bearer <權杖>`。權杖本身是機密，實務紀律如下：

- **放在環境變數或 secrets 管理中**，不要寫進程式碼、不要 commit、不要貼在 Issue 或 log 裡。範例中一律用佔位符表示：

```bash
export GITHUB_TOKEN="<your-token>"
curl -H "Accept: application/vnd.github+json" \
     -H "Authorization: Bearer $GITHUB_TOKEN" \
     -H "X-GitHub-Api-Version: 2022-11-28" \
     https://api.github.com/user
```

- **權限最小化**：只讀公開資料就不要給寫入權限；只需要某個儲存庫就不要授權全部儲存庫。fine-grained token 正是為此設計：選定儲存庫、逐項勾選權限、設定到期日。
- **設定到期日並定期輪替**：權杖外洩時，影響範圍由權限與剩餘有效期決定。
- **外洩立刻撤銷**：在 GitHub 設定中刪除該權杖即可使其失效，不需要更改密碼。GitHub 也會掃描公開儲存庫中疑似外洩的權杖並自動撤銷，但不能依賴這道防線。

在 GitHub Actions 裡，通常不需要自備權杖：每個 job 都有自動產生的 `GITHUB_TOKEN`（第 3 章的 `permissions` 就是控制它的範圍），用完即棄。只有跨儲存庫操作或需要以個人身分行事時，才考慮把 fine-grained token 存入 secrets 使用。

REST API 的操作模式很一致：先查文件找到對應端點（endpoint），確認需要的參數與權限，送出請求，依狀態碼判斷結果——`200` 成功、`201` 建立成功、`401` 未驗證、`403` 權限不足或觸及速率限制、`404` 不存在（或無權限看見）、`422` 參數驗證失敗。寫自動化程式時，務必處理這些非成功狀態，而不是假設永遠成功。
:::tip[💡 小技巧]
先用 `gh api`（下一節介紹）或瀏覽器試打端點、看清回應結構，再把邏輯寫進程式；直接憑想像寫解析程式是最常見的浪費時間方式。
:::
:::warning[⚠️ 常見錯誤]
把權杖寫死在腳本裡再上傳到公開儲存庫，是最常見的機密外洩來源。即使之後刪除該行，權杖仍留在 Git 歷史中，必須視為已外洩並立即撤銷、重新建立。正確做法是從環境變數讀取，並把本機設定檔加入 `.gitignore`。
:::
:::example[📝 例題 1：選擇權杖種類]
**題目**：一支排程腳本只需要讀取單一私有儲存庫的 Issue 清單。應該建立哪種權杖、如何設定？

**步驟**：

1. 需求是單一儲存庫、唯讀 → fine-grained token 最合適。
2. 授權範圍只選該儲存庫，權限只給 Issues 的唯讀（以及必要的 Metadata 唯讀）。
3. 設定合理的到期日，權杖存入執行環境的 secrets 或環境變數。

**解答**：fine-grained token，限單一儲存庫、Issues 唯讀、附到期日。
:::
:::example[📝 例題 2：解讀狀態碼]
**題目**：腳本呼叫 API 建立 Issue，收到 `422` 回應。代表什麼？應該如何處理？

**步驟**：

1. `422` 是參數驗證失敗，不是權限或網路問題。
2. 讀取回應 JSON 中的錯誤訊息，通常會指出哪個欄位有問題（例如標題為空、標籤不存在）。
3. 修正參數後再送出；不要盲目重試同樣的請求。

**解答**：參數有誤，依錯誤訊息修正後再送。
:::
:::quiz[🧠 小測 4-1]
**1. REST API 中，建立新資源通常使用哪個 HTTP 方法？**
- [x] `POST`
- [ ] `GET`
- [ ] `DELETE`

> 解析：`GET` 讀取、`POST` 建立、`PATCH` 部分更新、`DELETE` 刪除。

**2. fine-grained token 相比傳統 PAT 的主要優勢是？**
- [x] 可逐儲存庫授權、權限細分、可設到期日
- [ ] 永遠不會過期
- [ ] 不需要驗證就能使用

> 解析：fine-grained token 讓權限最小化成為預設做法，是日常自動化的首選。

**3. 權杖不小心被 commit 到公開儲存庫，第一步應該做什麼？**
- [x] 立即撤銷該權杖，再建立新的
- [ ] 刪除那一行程式碼就好
- [ ] 把儲存庫改成私有

> 解析：權杖已留在 Git 歷史與他人可能取得的副本中，必須視為外洩並撤銷。

**4. API 回應 `401` 代表什麼？**
- [x] 未驗證或權杖無效
- [ ] 參數驗證失敗
- [ ] 資源建立成功

> 解析：`401` 是驗證問題；`422` 才是參數驗證失敗，`201` 是建立成功。
:::

## 4-2 gh CLI 日常自動化

**gh** 是 GitHub 官方命令列工具，把網頁上常見的操作搬到終端機，並且天生適合寫進腳本。登入一次後（`gh auth login`，權杖由系統鑰匙圈保管），就能操作儲存庫、PR、Issue、Release、Actions 等：

```bash
gh repo clone OWNER/REPO
gh issue list --label bug --limit 20
gh pr create --title "修正登入錯誤" --body "說明……" --draft
gh pr checks 123
gh pr merge 123 --squash
gh run list --limit 5
gh run watch
gh release create v1.2.0 --generate-notes
```

gh 的價值在於三個層次。第一層是**取代網頁點擊**：開 PR、看檢查狀態、合併，都不用離開終端機。第二層是**腳本化輸出**：加上 `--json` 指定欄位、再用 `--jq` 過濾，輸出就能被其他程式消費：

```bash
# 列出所有開啟中 PR 的編號與標題
gh pr list --json number,title --jq '.[] | "#\(.number) \(.title)"'

# 找出檢查失敗的 PR 編號
gh pr list --json number,statusCheckRollup \
  --jq '.[] | select(.statusCheckRollup[]?.conclusion == "FAILURE") | .number'
```

第三層是 **`gh api`**：直接呼叫任意 REST 或 GraphQL 端點，自動帶上驗證與正確標頭，省去自己處理權杖：

```bash
gh api repos/OWNER/REPO
gh api repos/OWNER/REPO/issues --method POST \
  -f title="自動建立的 Issue" \
  -f body="由腳本建立"
gh api user --jq .login
```

`gh api` 還有 `--paginate` 可以自動翻頁抓完所有結果（分頁觀念在 4-3 節詳述），以及 `--cache` 快取回應。對個人自動化而言，先用 gh 完成八成工作，只在需要複雜邏輯時才寫程式呼叫 API，是最有效率的路徑。

日常自動化的典型場景包括：

- **批次維護**：用迴圈為多個儲存庫建立相同標籤、同步設定、檢查預設分支保護。
- **狀態巡檢**：排程執行 `gh run list` 或 `gh pr list`，把失敗的 CI、久未處理的 PR 整理成摘要。
- **發布流程**：打標籤、建立 release、附上建置產物，一條指令完成。
- **別名（alias）**：把常用組合存成 `gh alias set`，例如把「列出我負責的 PR」存成短指令。

寫腳本時有兩個紀律：一是**先唯讀、後寫入**，批次寫入前先用唯讀指令列出將受影響的對象，確認無誤再執行；二是**讓腳本可重複執行**（idempotent），例如建立標籤前先檢查是否存在，避免第二次執行就報錯中斷。
:::tip[💡 小技巧]
`gh pr create --fill` 會用 commit 訊息自動填寫 PR 標題與內容；配合 `--draft` 先開草稿，檢查通過後再 `gh pr ready` 轉為正式 PR。
:::
:::warning[⚠️ 常見錯誤]
在腳本裡解析 gh 的人類可讀輸出（表格文字）非常脆弱，欄位寬度或語系一變就壞。凡是要給程式消費的輸出，一律加 `--json` 指定欄位，必要時再用 `--jq` 過濾。
:::
:::example[📝 例題 1：巡檢失敗的 CI]
**題目**：寫一條指令，列出目前儲存庫最近 10 次 workflow 執行中失敗的那些，顯示名稱與連結。

**步驟**：

1. 用 `gh run list --limit 10` 取得最近執行。
2. 加 `--json name,conclusion,url` 取得結構化欄位。
3. 用 `--jq` 篩選 `conclusion` 為 `failure` 的項目。

**解答**：

```bash
gh run list --limit 10 --json name,conclusion,url \
  --jq '.[] | select(.conclusion == "failure") | "\(.name) \(.url)"'
```
:::
:::example[📝 例題 2：批次建立標籤]
**題目**：要在目前儲存庫建立 `bug`、`enhancement`、`documentation` 三個標籤，且腳本重複執行不能報錯中斷。請寫出做法。

**步驟**：

1. 用迴圈逐一處理每個標籤名稱。
2. 建立時加上 `--force`，已存在時更新而非報錯，讓腳本可重複執行。
3. 執行後用 `gh label list` 確認結果。

**解答**：

```bash
for label in bug enhancement documentation; do
  gh label create "$label" --force
done
gh label list
```
:::
:::quiz[🧠 小測 4-2]
**1. 腳本要消費 gh 的輸出，應該怎麼做？**
- [x] 加 `--json` 指定欄位，必要時用 `--jq` 過濾
- [ ] 解析表格文字的欄位位置
- [ ] 把輸出截圖後辨識

> 解析：人類可讀格式不保證穩定；`--json` 才是給程式用的介面。

**2. `gh api` 相比自己用 curl 呼叫 API 的便利之處是？**
- [x] 自動帶上驗證與標頭，還能自動翻頁
- [ ] 不需要網路連線
- [ ] 可以繞過速率限制

> 解析：`gh api` 處理驗證、標頭與分頁，但速率限制依然適用。

**3. 批次寫入腳本的正確順序是？**
- [x] 先用唯讀指令列出受影響對象，確認後再寫入
- [ ] 直接寫入，出錯再說
- [ ] 先刪除所有資料再重建

> 解析：先唯讀確認範圍，能避免批次操作誤傷大量對象。

**4. 讓腳本可重複執行（idempotent）的意思是？**
- [x] 執行第二次不會報錯或造成重複結果
- [ ] 腳本執行速度很快
- [ ] 腳本不需要權限

> 解析：例如建立標籤前先檢查存在與否，重跑時得到相同結果而不中斷。
:::

## 4-3 GraphQL 與分頁、速率限制

REST API 每個端點回傳固定結構的資料；需要跨資源的組合資訊時，往往要打好幾次請求，再自己拼裝。**GraphQL API** 換一種方式：只有一個端點 `https://api.github.com/graphql`，由呼叫端在查詢中精確描述「我要哪些欄位」，伺服器只回傳那些欄位：

```graphql
query {
  viewer {
    login
    repositories(first: 5, orderBy: {field: UPDATED_AT, direction: DESC}) {
      nodes {
        name
        stargazerCount
        defaultBranchRef {
          name
        }
      }
    }
  }
}
```

用 gh 呼叫 GraphQL 時，變數用 `-F`（型別化）或 `-f`（字串）傳入：

```bash
gh api graphql -f query='
  query($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      name
      issues(states: OPEN) { totalCount }
      pullRequests(states: OPEN) { totalCount }
    }
  }' -F owner=OWNER -F name=REPO
```

GraphQL 的優勢是一次請求取得巢狀的組合資料、不多拿不需要的欄位；代價是查詢語法較複雜、錯誤訊息結構不同，而且某些操作只有 REST 有、某些只有 GraphQL 有。選擇原則：簡單的單一資源操作用 REST 或 gh 指令；需要跨資源彙總、或 REST 要打很多次才能拼出的資料，用 GraphQL。

**分頁是兩種 API 都必須面對的課題。** 清單類端點不會一次回傳全部結果：

- **REST** 用 `per_page`（每頁筆數，上限 100）與 `page` 參數，並在回應的 `Link` 標頭提供下一頁網址。寫程式時應跟隨 `Link` 標頭，而不是自己猜頁數。
- **GraphQL** 用游標（cursor）分頁：查詢時要求 `pageInfo { hasNextPage endCursor }`，下一頁把 `endCursor` 作為 `after` 參數傳入，直到 `hasNextPage` 為 `false`。

```graphql
query($cursor: String) {
  viewer {
    repositories(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { name }
    }
  }
}
```

只讀第一頁就假設拿到了全部資料，是自動化程式最常見的隱形錯誤：資料量小的時候看似正常，專案成長後就開始漏資料。用 `gh api --paginate` 可以自動處理 REST 分頁；自己寫程式時務必把分頁迴圈寫完整並測試多頁情境。

**速率限制（rate limit）保護平台不被濫用。** 已驗證的 REST 請求上限為每小時 5,000 次（以權杖計算）；未驗證請求每小時只有 60 次。GraphQL 則以點數（points）計算，每小時 5,000 點，查詢越複雜扣點越多。回應標頭會告訴你目前狀態：`x-ratelimit-limit`（上限）、`x-ratelimit-remaining`（剩餘）、`x-ratelimit-reset`（重置時間）。也可以隨時查詢：

```bash
gh api rate_limit --jq '.resources.core'
```

除了主要限制，還有**次要速率限制**（secondary rate limit）：短時間內大量請求、或大量寫入操作，可能收到 `403` 或 `429` 回應，並附帶 `retry-after` 標頭指示等待秒數。正確的應對方式是：讀取標頭、依指示等待後再重試（指數退避），而不是立刻瘋狂重打——那只會讓限制更嚴格，嚴重時權杖可能被暫時封鎖。

減少請求量的實用技巧：只請求需要的欄位（GraphQL）或每頁筆數開到上限減少往返次數；使用條件請求（conditional request）——帶上先前回應的 `ETag` 以 `If-None-Match` 標頭詢問，資料未變時伺服器回 `304` 且不消耗速率額度；把不常變的資料快取在本機；批次工作分散在時間上執行，不要集中在同一分鐘爆發。
:::tip[💡 小技巧]
在 GraphQL 查詢中加入 `rateLimit { cost remaining resetAt }` 欄位，就能直接看到這次查詢花了多少點數，方便調整查詢複雜度。
:::
:::warning[⚠️ 常見錯誤]
收到 `403` 就假設是權限不足、換一支權限更大的權杖重打，常常是誤判：`403` 也可能是速率限制。先檢查回應內容與 `x-ratelimit-remaining`、`retry-after` 標頭，確認是限制問題就等待，而不是擴大權限。
:::
:::example[📝 例題 1：REST 還是 GraphQL？]
**題目**：需要一份報表：某組織下每個儲存庫的名稱、開啟中 Issue 數、開啟中 PR 數、最近一次 Release 的標籤。用哪種 API 較合適？為什麼？

**步驟**：

1. 資料跨越儲存庫、Issue、PR、Release 四種資源。
2. REST 需要對每個儲存庫打多次請求再拼裝，請求數隨儲存庫數量線性成長。
3. GraphQL 可以在一次查詢中以巢狀結構取得全部欄位。

**解答**：用 GraphQL，一次查詢取得組合資料，請求數與點數都較省。
:::
:::example[📝 例題 2：處理速率限制]
**題目**：批次腳本執行到一半收到 `429` 回應，標頭帶有 `retry-after: 60`。腳本應該怎麼做？

**步驟**：

1. `429` 表示請求過於頻繁，`retry-after` 指示等待 60 秒。
2. 腳本應暫停至少 60 秒後再重試該請求，並降低後續請求速度。
3. 同時記錄進度，讓腳本中斷後能從斷點續跑，而不是從頭再來。

**解答**：依 `retry-after` 等待後重試並放慢速度，同時保存進度以便續跑。
:::
:::quiz[🧠 小測 4-3]
**1. GraphQL 相比 REST 的主要差異是？**
- [x] 單一端點，由呼叫端描述要取得的欄位
- [ ] 不需要驗證
- [ ] 回應格式是 XML

> 解析：GraphQL 用查詢語言精確指定欄位，一次取得巢狀的組合資料。

**2. GraphQL 分頁如何取得下一頁？**
- [x] 把上一頁的 `endCursor` 作為 `after` 參數傳入
- [ ] 把 `page` 參數加一
- [ ] 重新執行同一查詢就會自動給下一頁

> 解析：GraphQL 用游標分頁，依 `pageInfo` 的 `hasNextPage` 與 `endCursor` 逐頁取得。

**3. 已驗證的 REST API 速率上限大約是？**
- [x] 每小時 5,000 次
- [ ] 每小時 60 次
- [ ] 沒有上限

> 解析：已驗證為每小時 5,000 次；未驗證只有 60 次。

**4. 條件請求（帶 `If-None-Match`）收到 `304` 代表什麼？**
- [x] 資料未變更，可使用本機快取，且不消耗速率額度
- [ ] 伺服器故障
- [ ] 權杖已過期

> 解析：`304 Not Modified` 表示資料沒變，是節省速率額度的標準手法。
:::

## 4-4 Webhook 與 GitHub App 概念

前面三節都是「你的程式主動去問 GitHub」。**Webhook** 反過來：GitHub 在事件發生時主動通知你的伺服器。設定時指定一個接收網址（payload URL）、要訂閱的事件（例如 `push`、`pull_request`、`issues`）與一個密鑰（secret）；事件發生時，GitHub 向該網址送出 HTTP POST，內容是描述事件的 JSON。

典型用途包括：PR 合併後通知聊天工具、Issue 建立時同步到外部工單系統、推送標籤時觸發外部部署流程。接收端有三件必須做好的事：

1. **驗證簽章**：GitHub 用密鑰對內容計算 HMAC-SHA256，放在 `X-Hub-Signature-256` 標頭。接收端必須用同一密鑰重新計算並比對，確認請求真的來自 GitHub，而不是任何人偽造的：

```python
import hashlib
import hmac

def verify(secret: bytes, payload: bytes, signature: str) -> bool:
    expected = "sha256=" + hmac.new(
        secret, payload, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
```

注意使用 `hmac.compare_digest` 做常數時間比對，避免時序攻擊；密鑰只用佔位符示意，實際值存放在伺服器的 secrets 管理中，絕不寫進程式碼。

2. **快速回應、非同步處理**：先回 `2xx` 表示收到，再把耗時工作放進佇列慢慢做。回應太慢或失敗時 GitHub 會標記投遞失敗，事件可能遺失；設定頁面可以查看投遞紀錄（deliveries）並手動重新投遞（redeliver），除錯時非常有用。
3. **處理重複與亂序**：同一個事件可能被投遞多次，處理邏輯要能重複執行而不出錯（idempotent）；也不要假設事件一定依發生順序到達，必要時以事件內容中的時間與狀態為準。

**GitHub App 是正式整合的標準方式。** 它與個人權杖的差別在於身分與授權模型：

| 面向 | 個人權杖（PAT） | GitHub App |
| --- | --- | --- |
| 身分 | 代表某位使用者本人 | 獨立的機器人身分（`名稱[bot]`） |
| 安裝範圍 | 綁定個人帳號 | 可安裝到特定組織／儲存庫，逐一授權 |
| 權限 | 以 scope 或逐庫權限設定 | 宣告所需權限，安裝者批准 |
| 權杖 | 長期有效，需自行保管輪替 | 用私鑰換取短效的 installation token（約 1 小時） |
| 事件 | 需另外設定 webhook | 內建 webhook 訂閱，隨安裝自動生效 |

GitHub App 的運作流程是：開發者註冊 App 並宣告權限與訂閱事件；使用者把 App 安裝到自己的組織或儲存庫並批准權限；App 用自己的私鑰簽署 JWT，向 GitHub 換取該安裝專屬的短效權杖，再以該權杖呼叫 API；事件發生時，GitHub 透過 App 的 webhook 通知 App 的伺服器。

什麼時候該用哪一種？個人腳本與一次性自動化用 fine-grained token 或 gh 就夠了；要提供給其他人或團隊長期使用、需要獨立身分與細緻授權、或要即時回應事件時，應該做成 GitHub App。把個人權杖分享給整個團隊共用是最差的做法：權限過大、無法稽核是誰做的、人離職時還要到處換權杖。

最後把本章的工具放在一起看：**REST／GraphQL 是主動查詢與操作的介面，gh 是它們的命令列封裝，Webhook 是事件通知通道，GitHub App 是把身分、權限與事件打包好的正式整合方式。** 設計自動化時先問三個問題：誰的身分在操作？是主動查詢還是被動通知？權限最小範圍是什麼？答案自然會指向合適的工具。
:::tip[💡 小技巧]
開發 webhook 時，用投遞紀錄頁面的 redeliver 功能重送真實事件來除錯，比自己手工偽造 JSON 更接近真實情境；也可以先把接收網址指向一個請求檢視工具，確認事件內容結構再寫處理邏輯。
:::
:::warning[⚠️ 常見錯誤]
不驗證 webhook 簽章就直接處理內容，等於把接收網址變成任何人都能呼叫的公開介面：偽造的「PR 已合併」事件可能觸發部署。簽章驗證是必要步驟，不是可選的最佳實務。
:::
:::example[📝 例題 1：選擇整合方式]
**題目**：以下情境各適合哪種方式？A. 個人每週整理自己儲存庫的過期 Issue；B. 提供給多個團隊安裝、自動為 PR 加標籤的服務；C. PR 合併後即時通知外部聊天工具。

**步驟**：

1. A 是個人主動查詢與操作 → fine-grained token 或 gh 腳本。
2. B 要給他人安裝、獨立身分、長期運作 → GitHub App。
3. C 需要事件發生時即時通知 → Webhook（可由 GitHub App 內建提供）。

**解答**：A 用個人權杖／gh，B 用 GitHub App，C 用 Webhook。
:::
:::example[📝 例題 2：webhook 處理流程]
**題目**：某服務收到 webhook 後直接執行長達 5 分鐘的部署才回應，結果 GitHub 顯示投遞失敗，部署還被重複觸發。問題出在哪裡？如何修正？

**步驟**：

1. 回應太慢導致 GitHub 判定投遞失敗，之後重新投遞造成重複觸發。
2. 修正：收到請求先驗證簽章，立刻回 `2xx`，把部署放進背景佇列執行。
3. 部署邏輯做成可重複執行，並以事件識別碼去重，避免重複投遞造成重複部署。

**解答**：快速回應＋非同步處理＋去重，才能正確處理 webhook。
:::
:::quiz[🧠 小測 4-4]
**1. Webhook 的運作方向是？**
- [x] 事件發生時，GitHub 主動向你的伺服器送出 POST 通知
- [ ] 你的程式定時輪詢 GitHub 有沒有新事件
- [ ] 使用者在網頁上按下按鈕才送出

> 解析：Webhook 是事件驅動的推播機制，不需要輪詢。

**2. 驗證 webhook 簽章的目的是？**
- [x] 確認請求真的來自 GitHub，而非偽造
- [ ] 讓傳輸速度更快
- [ ] 壓縮 JSON 內容

> 解析：用密鑰計算 HMAC 並常數時間比對，才能信任事件內容。

**3. GitHub App 相比個人權杖的關鍵差異是？**
- [x] 獨立機器人身分、可逐庫安裝授權、使用短效權杖
- [ ] 不需要任何權限就能操作
- [ ] 只能讀取公開資料

> 解析：App 的身分、授權與短效權杖模型，適合正式的團隊整合。

**4. webhook 接收端正確的處理順序是？**
- [x] 驗證簽章 → 快速回 2xx → 非同步處理耗時工作
- [ ] 先做完所有工作 → 最後才回應
- [ ] 不驗證直接處理，速度最快

> 解析：快速回應避免投遞失敗與重複觸發，簽章驗證則不可省略。
:::
:::try[🧪 試試看]
1. 用 `gh api user --jq .login` 確認自己的登入身分，再用 `gh api rate_limit` 查看目前速率額度。
2. 用 `gh pr list --json number,title` 列出某個儲存庫開啟中的 PR，再練習用 `--jq` 只留下標題。
3. 建立一支 fine-grained token，只授權單一練習用儲存庫的 Issues 唯讀，用 curl 讀取該儲存庫的 Issue 清單，確認完成後刪除權杖。
4. 用 `gh api graphql` 查詢自己的帳號與最近更新的 5 個儲存庫名稱，比較與 REST 取得相同資料所需的請求次數。
5. 在練習用儲存庫設定一個 webhook，把接收網址指向請求檢視工具，建立一個 Issue 觀察送達的 JSON 結構，再到投遞紀錄頁面練習 redeliver。
:::
:::challenge[🔥 挑戰題]
1. 寫一支腳本，巡檢多個儲存庫的開啟中 PR 數量與失敗的 CI，輸出成一份 Markdown 摘要；要求正確處理分頁與速率限制。
2. 設計一個接收 `pull_request` webhook 的服務：驗證簽章、只處理合併事件、快速回應並非同步記錄，說明如何去重。
3. 比較「團隊共用一支傳統 PAT」與「建立 GitHub App」在權限、稽核、人員異動三方面的差異，寫出你的建議。
:::
:::key[🔑 名詞卡]
**REST API**：以網址對應資源、HTTP 方法表達操作的介面。**PAT**：個人存取權杖，分傳統（scope 授權）與 fine-grained（逐庫細分權限）兩種。**scope**：傳統 PAT 的權限範圍標籤，如 `repo`、`workflow`。**gh CLI**：GitHub 官方命令列工具，可腳本化操作 PR、Issue、Release 與 API。**`--json`／`--jq`**：gh 輸出結構化資料並過濾的選項。**GraphQL**：單一端點、由呼叫端描述所需欄位的查詢介面。**分頁（pagination）**：清單結果分批取得；REST 用頁碼與 Link 標頭，GraphQL 用游標。**速率限制**：單位時間內的請求上限，REST 以次數、GraphQL 以點數計算。**ETag／條件請求**：以 `If-None-Match` 詢問資料是否變更，未變更回 `304` 且不耗額度。**Webhook**：事件發生時 GitHub 主動 POST 通知外部伺服器的機制。**簽章驗證**：以密鑰計算 HMAC 比對 `X-Hub-Signature-256`，確認請求來源。**GitHub App**：具獨立身分、可安裝授權、使用短效權杖的正式整合方式。
:::
:::exam[🏆 大測：第 4 章]
**1. 讀取私有儲存庫資料呼叫 REST API 時，驗證標頭應如何寫？**
- [x] `Authorization: Bearer <權杖>`
- [ ] 把密碼放在網址參數裡
- [ ] 不需要任何驗證

> 解析：API 一律用權杖驗證，密碼不能用於 API。

**2. 只需要單一儲存庫唯讀權限時，最合適的權杖是？**
- [x] fine-grained token，限該儲存庫、唯讀、附到期日
- [ ] 傳統 PAT，勾選全部 scope
- [ ] 把帳號密碼交給腳本

> 解析：權限最小化是基本原則，fine-grained token 正為此設計。

**3. `gh pr list --json number,title` 的用途是？**
- [x] 以結構化 JSON 輸出 PR 編號與標題，供腳本消費
- [ ] 把 PR 轉換成圖片
- [ ] 刪除所有 PR

> 解析：`--json` 指定欄位輸出，配合 `--jq` 可進一步過濾。

**4. 下列哪個情境最適合用 GraphQL？**
- [x] 一次取得多個儲存庫及其 Issue、PR 數量的組合報表
- [ ] 建立單一 Issue
- [ ] 下載單一檔案

> 解析：跨資源巢狀彙總是 GraphQL 的強項；單一資源操作用 REST 或 gh 即可。

**5. REST 清單端點只回傳第一頁時，正確做法是？**
- [x] 跟隨 `Link` 標頭逐頁取得，或用 `gh api --paginate`
- [ ] 假設第一頁就是全部
- [ ] 把 `per_page` 設成一萬

> 解析：`per_page` 上限 100；必須完整處理分頁，否則資料成長後會漏資料。

**6. 收到 `429` 與 `retry-after` 標頭時應該？**
- [x] 等待指示的秒數後再重試，並放慢請求速度
- [ ] 立刻連續重打直到成功
- [ ] 換一支權限更大的權杖

> 解析：這是速率限制訊號；依指示等待與退避才是正確應對。

**7. 節省速率額度的有效方法是？**
- [x] 使用 ETag 條件請求與本機快取
- [ ] 同時開更多執行緒並行請求
- [ ] 每秒查詢一次剩餘額度

> 解析：資料未變更時 `304` 不耗額度；並行爆發反而容易觸發次要限制。

**8. Webhook 接收端必須驗證簽章的原因是？**
- [x] 確認請求來自 GitHub，避免偽造事件觸發後續動作
- [ ] 讓 JSON 更容易解析
- [ ] 減少網路流量

> 解析：未驗證的接收端等於公開介面，任何人都能偽造事件。

**9. GitHub App 使用的權杖特性是？**
- [x] 短效的 installation token，約一小時失效
- [ ] 永久有效、不需保管
- [ ] 與使用者密碼相同

> 解析：App 以私鑰換取短效權杖，降低外洩影響。

**10. 團隊長期共用的自動化整合，應該選擇？**
- [x] GitHub App，具獨立身分與逐庫授權
- [ ] 共用某位成員的個人權杖
- [ ] 共用管理員帳號密碼

> 解析：共用個人憑證無法稽核、權限過大、人員異動時難以收尾；App 是正式做法。
:::
