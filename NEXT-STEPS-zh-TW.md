# BitStudy 下一步指南（2026-12-16 v3.15）

## 現在狀態

- 主站 <https://bitstudy.plaid-seeker.workers.dev> 與鏡像 <https://alanchan20121201-prog.github.io/bitstudy/> 都已是最新版本 v3.15（Worker 0.8.0）。
- **測驗已搬出章節閱讀頁**：閱讀頁只留內文，章尾有一張「本章測驗」入口卡；測驗集中在章節測驗頁（`/books/<書>/<章>/quiz/`）與書本測驗總覽（`/books/<書>/quiz/`），作答互動不變，舊成績照樣保留。
- **每題解析**：在題目選項後寫一段 `> 解析：…`，按「核對答案」後才顯示（只顯示已作答的題目）。現有內容的解析待補（由寫書的 AI 負責）。
- **讀者登入功能已整組移除**：沒有帳號頁、Email 驗證碼、雲端同步。閱讀、收藏與閱讀進度只儲存在讀者的瀏覽器（localStorage）；匿名回饋照舊可用。
- **列印專用樣式已移除**：離線閱讀（PWA）與瀏覽器列印仍可使用。
- 站長後台 `/admin/` 照舊（以 `ADMIN_TOKEN` 登入，顯示在線人數、匿名回饋、使用者與操作紀錄）。
- 已修正：已安裝 PWA 的讀者更新後不會再看到舊封面（Service Worker 對 `covers/`、`icons/` 改為 network-first）。
- 更新日誌已補 v3.8.1、v3.9、v3.10、v3.11、v3.12、v3.13、v3.14。
- **新書《Python 專案實戰：自動化、資料與 API》已上架**（10 章 × 4 語，L2–L3）。
- **新書《電腦的第一堂課：從開機到上網》已上架**（10 章 × 4 語，L1；4 本書、271 頁）。
- v3.10：自訂 404 頁、分享預覽圖、章節標題「複製本節連結」、LICENSE（MIT＋CC BY-SA 4.0）。
- v3.12：《Python 入門》與《Python 進階》20 章各新增一則實用小技巧（四語）。
- v3.13：章節頁「建議修改」可在線上編輯 Markdown 並自動在 GitHub 開 Pull Request（免登入）；站長後台新增「修改建議（GitHub Pull Request）」區塊，可看 diff、合併或關閉。
- D1 每週備份已驗證（手動 dispatch 成功，Export D1＋artifact 上傳 OK）。

## 接下來（由你決定）

- 內容：下一本可考慮《用試算表做資料分析》（L1）或《安全上網、密碼與防詐入門》（L1）（見 `docs/book-plan.md`）。
- 可選功能（有空有需要再做）：Turnstile 防灌水、線上編輯書、即時按讚（Durable Objects）、PDF 下載。
