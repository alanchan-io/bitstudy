# 位元書房 BitStudy — 長期計畫（2026-12-15 交接版）

> 給接手的第二位 AI。先讀 `AGENTS.md`、`HANDOFF.md`，再讀本檔。
> 原則：保持輕量、先本地驗證後部署、不主動擴張功能、不碰書本內容除非使用者明確指示。
> **2026-12-16 v3.9**：已移除讀者登入（Email OTP／D1 同步）與列印樣式；Worker 0.7.0；`npm run build` = 182 頁。下列「啟用可選登入」等屬舊計劃，已作廢（見 `docs/planning.md` §22）。
> **2026-12-16 更新**：專案已到 v3.7（`npm run build` = 178 頁；主站已改用使用者自己的 Cloudflare 帳號，account「Plaid Seeker」）。`RESEND_API_KEY` 已設定，但 `MAIL_FROM` 仍是測試寄件者，只有站長信箱收得到驗證碼；其餘進度見 `docs/planning.md` §16–18。

## 1. 現況基線（2026-12-15，commit `b834fc9`）

- 靜態網站：Astro 5，4 語（zh-hant／zh-hans／en／ja），`astro build` = **162 頁**。
- 教材：《Python 入門》L1–L2 共 10 章（212 分鐘）；《Python 進階》L3–L4 共 10 章（278 分鐘）；四語同步。
- 程式與測試：`scripts/validate-content.py`、`validate-translations.py` 通過；`worker/index.js` 以 Node 模擬 D1 測過（回饋限流、在線心跳、後台 API）。
- 後端（Cloudflare Workers + D1 `bitstudy-db`）：
  - 可選登入／Email OTP／同步（未設 `RESEND_API_KEY`，登入目前停用）。
  - 匿名回饋 `POST /api/feedback`（同 IP 24 小時 100 則，D1 `feedback`）。
  - 在線心跳 `POST /api/presence`（D1 `presence`，5 分鐘窗，不公開前台）。
  - 站長後台 `/admin/`（`ADMIN_TOKEN` 登入）：在線人數、在線頁面、回饋狀態管理、使用者清單。
  - 全站錯誤提示：`window.BitStudyToast`（429／5xx／401／網路）。
- 鏡像備援：GitHub Pages <https://alanchan20121201-prog.github.io/bitstudy/>（`npm run build:mirror`；`base=/bitstudy/`；無 API，純閱讀；push `main` 自動部署）。
- 部署事實：主站目前為 temporary Cloudflare account「Plaid Seeker」<https://bitstudy.plaid-seeker.workers.dev>；未認領會過期，詳情見 `../HANDOFF.md` 與 `.secrets/cloudflare-temp.md`。
- 使用者偏好：全站書面語；新手不用終端機（先介紹 App／網站、適合對象、等級、教學）；先本地完成再部署；不做多餘功能；先告知功能上的下一步；回饋限流不要過嚴。

> **2026-12-16 教材規劃定案**：`docs/book-plan.md` 全面定案版——12 方向保留、6 大教材類型；核心表列 83 格／不重複約 82 本（T5 增《測試與品質工程》《軟體工程與架構》、T6 拆前端 6＋後端 3＋App 核心 3、T7 增《資料工程入門》、T9 增《LLM 應用開發入門》、T12 精簡為 5 本）；長期選修池約 25–30 本（含 App 語言分支 Kotlin／Java／Swift／Flutter／React Native／C#／C++／Python 桌面／PHP／Spring Boot／Go／Rust／Arduino 等）。角色分工：第二位 AI 撰寫教材，功能 AI 負責功能（待辦見 `docs/feature-backlog.md`）。
>
> **2026-12-16 更新（v3.5，第五輪）**：新增站內搜尋 `/[lang]/search/`（建置時靜態索引 `/<lang>/search-index.json`，文字＋程式碼搜尋、範圍篩選、高亮、小節錨點）；後台回饋加狀態篩選／關鍵字搜尋／筆數統計／一鍵複製；Python 兩本教材四語審查修正（技術錯誤、學習順序說明、題目與交叉引用）；下一本規劃 `docs/next-book-plan.md`；全站頁尾與「關於」頁新增 AI 生成內容聲明。`astro build` = **166 頁**。詳見 `docs/planning.md` §14。

## 2. 長期方向（優先順序）

### 階段 0：接手與穩定（立即，0–1 天）

1. 檢查主站與鏡像是否可用：`GET /api/health`、`/zh-hant/tools/`、`/zh-hant/books/python-intro/01-first-program/`、鏡像首頁。
2. 確認 Cloudflare 臨時帳戶是否已認領（期限 `2026-12-15T16:01:07Z`）：
   - 已認領：取得正式帳號權限，後續可直接 `wrangler deploy`。
   - 未認領／失效：主站改指向 GitHub Pages 鏡像，或依 `HANDOFF.md` 重新建立 temporary account、D1、secret 再部署。
3. 檢查 `../.secrets/`（`github_token`、`admin_token`、`auth_pepper`、`wrangler-secrets.env`、`cloudflare-temp.md`）；**任何密鑰不得提交到倉庫**。
4. 跑一次本機驗證：`python scripts/validate-content.py`、`python scripts/validate-translations.py`、（需要時）`astro build`。

### 階段 1：營運與後台完善（短期，1–2 週；每項先取得使用者同意）

- **正式部署／網域**：改用使用者本人的 Cloudflare 帳號（或 Cloudflare Pages），設定 `AUTH_PEPPER`、`ADMIN_TOKEN`、`RESEND_API_KEY`；更新 `astro.config.mjs` 的 `site` 與 `docs/optional-login.md`。
- **D1 備份與監控**：定期 `wrangler d1 export` 備份；檢查 Workers／D1 免費額度（100k req/日、500 萬 rows read／10 萬 rows written），必要時降低心跳頻率或縮短在線窗。
- **後台小步增強**（保持單頁、無框架）：
  - 回饋：分頁／篩選、複製、刪除、回覆聯絡方式（需明確欄位設計）。
  - 使用者：停權／恢復、角色調整（僅在使用者明確要求時）。
  - 顯示備援鏡像連結與額度狀態（已有鏡像連結）。
- **健康檢查與告警**：GitHub Actions 定時 curl 主站與鏡像（選配且輕量），失效時提醒；不引入重型監控。
- **鏡像切換演練**：確認 Cloudflare 不可用時，文件與對外連結能立即改指向 GitHub Pages（詳見 `docs/hosting-fallback.md`）。

### 階段 2：帳號、學習體驗與協作（中期，2–6 週；依使用者優先順序）

- **啟用可選登入**（2026-12-16 進度：`RESEND_API_KEY` 已設定、`emailLogin: true`，但 `MAIL_FROM` 仍為測試寄件者，只有站長信箱收得到驗證碼；尚餘 Resend 自有網域驗證 → 改 `MAIL_FROM` → 重新 deploy）。
- **學習路徑進度**：路徑頁勾選進度（localStorage，可選同步）；維持零外部依賴、小 JS。
- **工具指南維護**：新增或淘汰工具時四語同步更新 `src/data/tools.ts`，維持「適合對象／等級／安裝／費用／是否需要終端機／步驟」結構。
- **內容品質工具**：`validate-*.py` 維持為必跑；可加入簡單連結檢查、四語鍵缺漏檢查（不引入大型工具）。
- **搜尋／推薦（僅在使用者同意後）**：Pagefind 靜態搜尋優先（建置時索引、無外部服務）；推薦系統暫緩，避免增加後端成本。

### 階段 3：內容擴充與共筆（長期；需使用者明確給出優先順序）

- **書本內容**：依 `docs/book-plan.md` 全面定案版（12 方向、核心表列 83 格／不重複約 82 本＋長期選修池約 25–30 本；`docs/learning-map.md` 原表 91 本為原始藍圖）逐步補齊；一貫要求：四語同步、L1 極簡→L4 極深、每節至少 2 例題、小測、章末大測、常見錯誤、名詞卡、工具推薦。
- **新手體驗**：維持不使用終端機的入門路線；進階章節才引入終端機並標示為選項。
- **共筆流程**：匿名回饋 → 後台審核 →（未來）站長線上編輯 → GitHub commit；並排 diff 與直接編輯書屬於進階功能，先確認使用者需要。
- **多媒體與範例**：只加入輕量 SVG／程式碼範例，不引入外部字型 CDN 或重型框架。
- **即時按讚／在線即時廣播**：若未來需要 Durable Objects，先評估免費方案與現有 D1 心跳的成本，並提供降級方案。

## 3. 每次改動的驗收清單

- 內容有變更：四語同步；`python scripts/validate-content.py`、`python scripts/validate-translations.py` 通過。
- 程式有變更：`node --check worker/index.js`、Worker 模擬 D1 測試通過。
- 前端有變更：本地 `astro build` 成功（正常 162 頁以上；鏡像另計）；必要時檢查 `/admin/`、`/zh-hant/tools/`、章節頁。
- 部署順序：**本地驗證 → commit → push（觸發 GitHub Pages 鏡像）→ 部署 Cloudflare → 線上 curl 驗證**。
- 不在倉庫提交 `.secrets/`、`node_modules/`、`dist/`、`.astro/`、`.wrangler/`。
- 全站可見文字使用標準書面語；新增字串四語齊備。

## 4. 風險與應對

| 風險 | 影響 | 應對 |
| --- | --- | --- |
| Cloudflare 免費額度用盡（Workers／D1） | API 失敗、回饋／心跳寫入失敗，靜態閱讀仍可 | 發布 GitHub Pages 鏡像；降低心跳頻率；必要時升級方案（需使用者決定） |
| Temporary Cloudflare 帳戶過期未認領 | 主站失效 | 使用鏡像；依 `HANDOFF.md` 重新 `deploy --temporary`、建 D1、套遷移、設 secret |
| D1 寫入被在線心跳消耗 | 回饋等寫入額度增加 | 心跳已降為頁面載入＋可見時每 2 分鐘；5 分鐘窗；日後可改 Durable Objects 或縮短保存 |
| GitHub Pages 鏡像無 API | 無登入／同步／回饋 | 文件與後台標示清楚；主站恢復後切回 |
| Windows 建置環境（safe-delete shim、node_modules 平台） | build 卡住或清理失敗 | 先 `mv dist` 至暫存再建置；內容快取以 `mv .astro node_modules/.astro` 清；或於 Linux／CI 建置 |
| Resend 未設定 | 帳號頁登入停用 | 不影響閱讀與後台金鑰登入；取得金鑰後再啟用 |

## 5. 給接手 AI 的協作規則

1. 動手前先用一兩句話告知使用者「功能上的下一步」。
2. 一次只做使用者要求的範圍；先本地完成與驗證，再部署；避免大量零碎命令，可背景執行長任務並同時處理文件。
3. 不觸碰書本內容，除非使用者明確要求；不主動新增搜尋、推薦、即時功能等額外項目。
4. 全站文案一律標準書面語（繁體／簡體），不得使用粵語口語。
5. 維持輕量：不引入外部字型 CDN、重型框架或高設備要求。
6. 重要狀態變更（部署網址、D1 ID、帳號、待辦）即時更新 `HANDOFF.md`、`AGENTS.md`、`.workbuddy/memory/` 與本文件。
