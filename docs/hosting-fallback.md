# 免費額度與備援部署（GitHub Pages 靜態鏡像）

> 2026-12-15 新增。目的：當 Cloudflare 免費方案額度用盡或 Worker 暫時不可用時，仍可透過純靜態鏡像閱讀全部教材。

## 1. Cloudflare 免費方案額度（以官方公告為準）

| 服務 | 免費額度 | 用盡時的現象 |
| --- | --- | --- |
| Workers | 每日 100,000 次請求 | `/api/*` 與 Workers 路由請求受限制，API 回傳錯誤 |
| D1 | 每日 500 萬次 rows read、10 萬次 rows written | 登入、同步與回饋寫入失敗 |
| Static Assets | 免費提供靜態檔案 | 靜態頁面可正常閱讀 |

本站僅在以下情況呼叫 API：登入（`/api/auth/*`、`/api/me`）、雲端同步（`/api/sync`）、匿名回饋（`/api/feedback`）、在線心跳（`/api/presence`，每分頁每 2 分鐘一次）與站長後台（`/api/admin/*`）。一般閱讀、測驗、讚、收藏與閱讀進度（localStorage）均不消耗 Worker 額度。

> 若 D1 寫入額度用盡：匿名回饋與在線心跳會失敗（心跳失敗不會顯示錯誤提示，閱讀不受影響）；此時可立即改用下方 GitHub Pages 靜態鏡像。後台儀表板在線上人數旁亦有鏡像連結提示。

## 2. 備援方案：GitHub Pages 靜態鏡像

- 網址：<https://alanchan20121201-prog.github.io/bitstudy/>
- 建置方式：`npm run build:mirror`（等於 `MIRROR=1` 與 `PUBLIC_NO_API=1` 的 Astro build）。
  - `astro.config.mjs` 會將 `base` 設為 `/bitstudy/`、`site` 設為 `https://alanchan20121201-prog.github.io`。
  - 所有站內連結、資源與語言切換均透過 `src/config.ts` 的 `withBase()` 加上基底路徑。
  - `public/.nojekyll` 確保 `_astro/` 目錄不會被 GitHub Pages 的 Jekyll 忽略。
- 鏡像模式為**純閱讀版**：
  - 登入、雲端同步與匿名回饋停用（頁面會顯示提示文字）。
  - 測驗、深色模式、讚、收藏與閱讀進度（儲存於瀏覽器）仍可正常使用。
  - 頁尾的 GitHub 連結與教材內容完整保留。
- 自動部署流程：`.github/workflows/pages-mirror.yml`
  - 推送到 `main` 或手動執行 `workflow_dispatch` 時，會執行 `npm ci`、`npm run build:mirror`，並以 GitHub Pages Actions 部署 `dist/`。
  - 首次使用請在 GitHub repo 的 **Settings → Pages → Build and deployment → Source** 選擇 **GitHub Actions**。
- 本機驗證：

```bash
npm run build:mirror
node node_modules/astro/astro.js preview   # 開啟 http://localhost:4321/bitstudy/
```

## 3. 切換方式

| 情境 | 做法 |
| --- | --- |
| Cloudflare 正常 | 對外公布 Workers 網址（目前為 <https://bitstudy.friendly-stretch-f9e.workers.dev>） |
| Cloudflare 額度用盡或 Worker 故障 | 改為公布 GitHub Pages 鏡像網址；或於 DNS／反向代理將流量導向鏡像站 |
| 修復後切回 | 重新執行 `npm run build && npx wrangler deploy`，確認 `/api/health` 正常後再切回 |

> 備註：GitHub Pages 鏡像只提供閱讀；若需要匿名回饋或雲端同步，請使用 Cloudflare 站點。

## 4. 其他靜態備援選項

- Cloudflare Pages（靜態部署 `dist/`）：可搭配 `MIRROR=1` 使用不同網域，但同樣沒有 Worker API。
- 任何支援靜態網站的空間（Netlify、Vercel、物件儲存 + CDN）：以 `npm run build:mirror` 的產物部署即可。

## 5. 降低額度消耗的習慣

- 不改用外部字型 CDN、不引入重型前端框架，維持小體積 JS。
- 同步請求已以 800ms debounce 合併；回饋表單以文字為主，不提供檔案上傳。
- 定期檢查 Cloudflare 儀表板的 Workers 與 D1 用量。
