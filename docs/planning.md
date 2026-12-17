# 位元書房（BitStudy）— 網站規劃方案書 v3.1

> 版本 v3.1 ｜ 日期 2026-12-15 ｜ 狀態：**MVP 已建立（Astro 靜態站＋6 章×4 語）**
>
> **v2.0 變更**：依回覆定名為「**位元書房**」；**取消帳號系統（免登入）**；託管改為 **Cloudflare**；內容、修改建議與回報全面走 **GitHub**（Pull Request／Issue）；技術棧由 Next.js + Supabase 改為 **Astro + Cloudflare Workers + Durable Objects**。
>
> **v3.0 變更**：加入 **4 種語言**（繁中／簡中／英文／日文）；確立**極端難度光譜**（L1 極簡 → L4 極難）與**挑戰題**；新增**小技巧等提示框**格式；內容與程式碼**全部公開並授權**（CC BY-SA 4.0／MIT）；第一本書定為 **《Python 入門》**。
>
> **v3.1 變更**：改為 **可選登入**（登入才用 Cloudflare D1 資料庫；不登入也能看完所有書）；新增**站長專屬後台網站**（全部數據、修改提案、註冊數、直接編輯書）；加入**一人多帳號對策**；內容深度提升（完整版一本書 200–300 頁等級）；MVP 範圍與進度見第 10 節。

---

## 0. 一頁摘要

| 項目 | 內容 |
| --- | --- |
| 網站名稱 | **位元書房**（英文：BitStudy） |
| 標語 | 從入門到專業，一本一本讀懂電腦 |
| 定位 | 多書、多方向、分級的電腦知識電子書網站，從軟體、硬體到最新科技 |
| 讀者 | 分級混合：L1 入門 → L2 基礎 → L3 進階 → L4 專業，另設跨書「學習路徑」 |
| 內容結構 | 方向（Track）→ 書（Book）→ 章（Chapter）→ 節（Section） |
| 語言 | **4 種**：繁體中文／簡體中文／English／日本語 |
| 難度 | L1 極簡（例：`print("Hello, world!")`）→ L4 極難（非同步、GIL、直譯器） |
| 授權 | 內容 **CC BY-SA 4.0**、程式碼 **MIT**；一切公開 |
| 第一本書 | **《Python 入門》**（11 章，L1 → L4，四語） |
| 帳號 | **可選登入**：不登入也能看完全部內容（按讚／收藏存本機）；登入後用 Cloudflare D1 資料庫同步 |
| 核心體驗 | 電子書閱讀器、書架、全站搜尋、分級篩選、收藏、點讚、推薦書、學習進度 |
| 最大特色 | 讀者可直接提出**修改建議** → 系統自動在 GitHub 開 Pull Request → 站長看 diff 決定**是否合併（納入）** → 合併即上線並留下貢獻紀錄 |
| 即時性 | 全站與每本書的「目前線上人數」、每本書的「按讚數」即時更新 |
| 技術 | Astro（靜態）＋ Cloudflare Workers＋Durable Objects ＋ GitHub（內容／PR／Issue）＋ Pagefind |
| 成本 | 約 **US$0／月**（免費額度內），另加網域年費 |
| 開發 | Phase 0 準備 → Phase 1 閱讀 MVP → Phase 2 點讚／在線／GitHub 共筆 → Phase 3 推薦與數據 → Phase 4 擴充 |

---

## 1. 願景與定位

### 1.1 問題與機會

電腦知識散落在無數網站、影片與論壇中：內容深淺不一、沒有順序、學完不知道下一步。位元書房的目標是把「從零到進階」的電腦知識整理成**有結構、有分級、可以照著走**的電子書庫，並讓讀者能參與修訂，讓教材隨社群一起變好。

### 1.2 目標讀者與使用情境

- 零基礎的學生或成人：從「開機到上網」開始，按 L1 路徑閱讀。
- 有興趣的人：挑單一方向（硬體 DIY、網頁開發、資安、AI 等）深入。
- 轉職或進修者：依「學習路徑」跨書循序學習。
- 站長：在 GitHub 或站內後台管理內容、審核修改提案、看數據。
- 所有讀者都不需要註冊帳號，開啟網站就能閱讀、按讚、收藏、提出建議。

### 1.3 設計原則

1. **分級不迷路**：每本書、每章都有等級與先修連結，隨時知道自己在哪、下一步讀什麼。
2. **零門檻**：免登入、免註冊，所有功能直接可用；個人資料只存在自己的瀏覽器。
3. **四語並行**：繁中、簡中、英文、日文同一套內容；介面、目錄、提示框都翻譯。
4. **極端光譜**：L1 簡單到不用看螢幕也懂，L4 難到值得反覆重讀；不把任何一層寫得不上不下。
5. **內容為王**：閱讀體驗優先，版面乾淨、字級可調、深淺色切換、行動裝置好讀。
6. **可共筆、可回溯**：修改走 GitHub Pull Request，有 diff、有審核、有版本、可還原。
7. **公開授權**：內容 CC BY-SA 4.0、程式碼 MIT，任何人都能讀、改、再分享。
8. **先小後大**：先做能用的 MVP，再逐階段加功能。

### 1.4 成功指標（KPI）

- 內容：12 個方向皆有書，每個方向至少 3 本；每本書至少 5 章。
- 讀者：每月活躍讀者數、章節完成率、按讚率、收藏率。
- 共筆：每月提案數、合併率、平均審核時間（目標 48 小時內回應）。
- 品質：Lighthouse 效能 ≥ 95、無障礙（WCAG 2.1 AA）達標。

---

## 2. 內容架構與知識地圖

### 2.1 四層結構

```
方向 Track（12 個）          例：程式設計
 └ 書 Book                  例：Python 入門（L1）
    └ 章 Chapter            例：第 2 章 變數與資料型別
       └ 節 Section         例：2-3 字串與格式化
```

- **方向**：內容大分類，也是書架的分區。
- **書**：一個完整主題，有封面、簡介、等級、標籤、目錄、按讚與收藏。
- **章／節**：閱讀單位；每節 800–1,500 字，附圖表、範例、小測驗。
- 一本書可以是「單章短書」或「多章長書」，結構統一，方便擴充。

### 2.2 分級制度

| 等級 | 名稱 | 適合對象 | 內容風格 | 例子 |
| --- | --- | --- | --- | --- |
| L1 | 入門 | 零基礎 | **極簡**：一步一步、每步都解釋；不用術語開場；大量圖解 | `print("Hello, world!")` |
| L2 | 基礎 | 會基本電腦操作 | 建立觀念與名詞，開始有實作練習 | 寫一個猜數字遊戲 |
| L3 | 進階 | 有先修知識或實作經驗 | 原理說明、系統性架構、專案實作 | 用類別與裝飾器設計框架 |
| L4 | 專業 | 想深入特定領域 | **極難**：深入原理、原始資料、研究與工程實務 | 實作事件迴圈、讀 CPython 位元組碼 |

- **極端難度光譜**：每一本書、甚至同一本書，都要從「完全不用腦也能懂」一路走到「需要認真啃」；L1 不能出現沒解釋的名詞，L4 不能膚淺帶過。
- 每本書有一個**主等級**（通常是起點等級）；每章另有自己的等級與星級（★～★★★）；書卡會顯示這本書的等級範圍（例：L1–L4）。
- 等級 ≠ 年齡，書的簡介會寫明「先修要求」。
- 同一主題可出不同等級的書（如「AI 是什麼（L1）」與「機器學習入門（L3）」互相連結）。
- **每個章節都有「🔥 挑戰題」**：給已經會的人再加壓；L3／L4 的挑戰題可以非常難（例如：實作一個小直譯器、解釋為什麼 GIL 存在）。

### 2.3 方向（Track）規劃 — 12 個方向

| # | 方向 | 內容範圍 |
| --- | --- | --- |
| 1 | 數位入門與電腦素養 | 電腦基本操作、檔案、上網、防詐、數位生活 |
| 2 | 硬體與電腦組成 | CPU、記憶體、儲存、主機板、電源、散熱、周邊、組裝選購 |
| 3 | 作業系統與檔案管理 | Windows／macOS／Linux、行程、檔案系統、命令列、重灌維護 |
| 4 | 網路與網際網路 | IP、DNS、TCP/IP、HTTP、路由器、Wi-Fi、瀏覽器、VPN |
| 5 | 程式設計基礎 | 程式思維、Python、JavaScript、Git、除錯、C 與記憶體 |
| 6 | 網頁與應用開發 | HTML/CSS、前後端、API、框架、資料庫、部署、App 概論 |
| 7 | 資料與資料庫 | 資料分析、試算表、SQL、資料模型、NoSQL、大數據、視覺化 |
| 8 | 資訊安全與隱私 | 密碼、加密、釣魚與惡意程式、網路攻防、Web 安全、隱私與法規 |
| 9 | 人工智慧與新科技 | AI 素養、機器學習、大型語言模型、雲端、物聯網、區塊鏈、量子運算 |
| 10 | 軟體應用與生產力 | 文書、試算表、簡報、協作工具、影音編輯、無障礙科技 |
| 11 | 系統管理與雲端 | 伺服器、Linux 管理、網路管理、容器、CI/CD、雲端平台、監控備份 |
| 12 | 電腦科學核心 | 二進位與資料表示、演算法與資料結構、計算理論、編譯器、密碼學數學、電腦與社會 |

> **每個方向都必須有 L1、L2、L3、L4 四個等級的書**，不能只有入門（書目草案已於 v3.0 補齊）。

### 2.4 書目草案（書名暫定，示範規模）

**1. 數位入門與電腦素養**：電腦的第一堂課：從開機到上網（L1）／打字、滑鼠與視窗操作（L1）／檔案、資料夾與雲端硬碟（L1）／安全上網與防詐入門（L1）／相片、影音與文件：數位生活入門（L1）／資訊素養與著作權（L2）／網路素養進階：媒體、演算法與事實查核（L3）／數位社會與資訊政策（L4）

**2. 硬體與電腦組成**：拆開一台電腦：零件總覽（L1）／CPU 如何思考：從電晶體到處理器（L2）／記憶體與儲存裝置（L2）／主機板、電源與散熱（L2）／DIY 組裝與選購指南（L2）／筆電、手機與嵌入式裝置（L3）／現代處理器架構：管線、快取與多核（L4）

**3. 作業系統與檔案管理**：Windows／macOS／Linux 入門操作（L1）／作業系統是什麼：開機流程與核心（L2）／行程、執行緒與資源管理（L3）／檔案系統與磁碟管理（L2）／命令列入門：PowerShell 與 Bash（L2）／安裝、重灌與系統維護（L1–L2）／Linux 系統管理（L3）／作業系統核心入門：系統呼叫、排程與驅動程式（L4）

**4. 網路與網際網路**：網路是怎麼回事：從 Wi-Fi 到雲端（L1）／IP、DNS、TCP/UDP 與 HTTP（L2）／路由器、交換器與家庭網路設定（L2）／瀏覽器如何運作（L2）／VPN 與網路安全入門（L2）／無線通訊與行動網路（L3）／網路協定深入：TCP 壅塞控制、QUIC 與 BGP（L4）

**5. 程式設計基礎**：程式思維與演算法入門：不寫程式也能懂（L1）／Python 入門（L1–L4，第一本書）／條件、迴圈、函式與資料結構（L2）／JavaScript 入門（L2）／版本控制與 Git（L2）／除錯與測試入門（L2）／C 語言與記憶體模型（L3）／型別系統與函數式程式設計（L4）

**6. 網頁與應用開發**：什麼是網站：第一個 HTML/CSS 頁面（L1）／CSS 版面與響應式設計（L2）／JavaScript 與網頁互動（L2）／前後端與 API 概念（L2）／現代前端框架 React（L3）／後端開發與資料庫（L3）／部署與上線（L2）／手機 App 開發概論（L3）／大規模 Web 系統設計與效能工程（L4）

**7. 資料與資料庫**：資料、資訊與知識（L1）／用試算表做資料分析（L1）／SQL 與關聯式資料庫（L2）／資料模型與正規化（L3）／NoSQL 與資料庫選型（L3）／資料視覺化（L2）／巨量資料與資料管線（L4）

**8. 資訊安全與隱私**：密碼與帳號安全（L1）／釣魚、惡意程式與防詐（L1）／加密是什麼：對稱、非對稱與雜湊（L2）／網路攻防與常見漏洞（L3）／Web 安全實作（L3）／隱私保護與個資法（L2）／資安事件應變與數位取證（L4）

**9. 人工智慧與新科技**：AI 是什麼：不用數學也能懂（L1）／用 AI 工具提升工作效率（L1）／大型語言模型與生成式 AI（L2）／機器學習入門（L3）／雲端運算與物聯網（L2）／區塊鏈與加密貨幣概念（L2）／AR/VR、自駕與機器人導讀（L2）／量子運算入門（L4）

**10. 軟體應用與生產力**：文書處理入門（L1）／試算表：公式、函式與分析（L1–L2）／簡報設計（L1）／協作工具與遠距工作（L1）／圖片與影音編輯入門（L1）／無障礙與輔具科技（L2）／試算表進階：樞紐分析、模型與自動化（L3）／個人自動化：用腳本與 AI 打造工作流（L4）

**11. 系統管理與雲端**：伺服器是什麼（L1）／Linux 伺服器架設（L2）／網路管理基礎（L3）／容器與 Docker（L3）／CI/CD 與 DevOps（L3）／雲端平台入門（L2）／監控、備份與災難復原（L3）／分散式系統與可靠性工程（L4）

**12. 電腦科學核心**：電腦如何表示資料：二進位與編碼（L1）／演算法與資料結構（L2）／編譯器與程式語言概論（L3）／計算理論與複雜度直覺（L4）／密碼學的數學基礎（L4）／電腦與社會：倫理、法律與未來（L2）

> 以上約 70 本書，是長期目標地圖；每本書「學完你會什麼」見另一份《學習地圖》文件。**第一本已定為《Python 入門》**（11 章，L1 → L4，四語），之後再寫「電腦的第一堂課」。

### 2.5 學習路徑（跨書組合）

| 路徑 | 組成（示例） | 適合 |
| --- | --- | --- |
| 電腦新手 14 天 | 方向 1 的 L1 書 → 作業系統入門 → 網路入門 | 完全新手 |
| 硬體 DIY 玩家 | 拆開一台電腦 → CPU → 記憶體與儲存 → 組裝選購 | 想自己組電腦 |
| 網頁前端工程師 | HTML/CSS → JS → 前端框架 → 部署 | 想學做網站 |
| 後端與資料庫 | Python → SQL → 後端開發 → 雲端部署 | 想學程式與資料 |
| 資安入門到實務 | 密碼安全 → 加密 → 網路攻防 → Web 安全 | 對資安有興趣 |
| AI 素養與應用 | AI 是什麼 → 用 AI 工具 → 大型語言模型 → 機器學習入門 | 想懂 AI |
| 伺服器與雲端管理 | 伺服器是什麼 → Linux 管理 → 容器 → CI/CD → 雲端 | 走系統管理 |

每條路徑有一個頁面，列出具體章節順序、預估時數與進度勾選。

### 2.6 書與頁的統一格式

```jsonc
// content/books/python-intro/book.json
{
  "title": "Python 入門",
  "slug": "python-intro",
  "track": "programming",
  "level": 1,
  "prereq": [],
  "tags": ["python", "程式設計", "新手"],
  "description": "從零開始學會用 Python 寫程式…",
  "cover": "/covers/python-intro.webp",
  "estimatedMinutes": 180,
  "status": "published",
  "order": 10
}
```

章節檔（Markdown）開頭的 frontmatter：

```yaml
---
title: 變數與資料型別
order: 2
difficulty: ★
---
```

### 2.7 內容寫作規範

- 每節固定結構：**重點摘要 → 內文（含圖表） → 例題（逐步解題） → 試試看（實作） → 提示框 → 🔑 名詞卡 → 🧠 小測（節末） → 延伸閱讀**。
- **每一節結束一定要有「🧠 小測」**：3–5 題，選擇或填空，附答案與解析，讀者可按鈕即時對答案。
- **每一章（大部份）結束一定要有「🏆 大測」**：10–15 題，綜合整章，可計分、可重做，並標明答對幾題。
- **每節至少 2 個例題（📝 例題）**：從「題目 → 逐步解題 → 答案」一步一步寫，讓讀者能照著做。
- **解釋要讓新手容易明白**：先講人話與例子，再給正式名詞；一次只引入一個新概念；難的步驟用比喻或圖解。
- **🧰 工具推薦**：每本書要有「工具推薦」框（至少 3 個工具／網站：名稱、用途、免費或付費、連結、替代方案），並用一句話教「怎麼選」——讀者才不會學了語法卻不知道用什麼軟體寫。
- 每 500 字至少一張圖、表或示意；圖用 SVG 或 WebP，並寫替代文字。
- 術語第一次出現附英文原文；四個語言的譯名互相對照。
- 程式碼區塊可複製、有語法高亮、附預期輸出。
- 難度提示：章首標示等級與先修；困難段落用「進階補充」摺疊區塊。
- 每節底部自動顯示「最後更新」與貢獻者（由 Git 紀錄產生）。

**提示框（callout）**：用 Markdown 的 `:::` 語法，四種語言都相同寫法，只有標題文字翻譯。

```markdown
:::tip[💡 小技巧]
把 `print` 的多個參數用逗號分開，它會自動幫你加一個空格。
:::

:::warning[⚠️ 常見錯誤]
字串要用引號包起來；`print(Hello)` 會出現 `NameError`。
:::

:::try[🧪 試試看]
把 "Hello" 改成你的名字，再執行一次。
:::

:::challenge[🔥 挑戰題]
不用 `print`，做出一個會說話的計算機。
:::

:::key[🔑 名詞卡]
`print`：把括號裡的內容輸出到螢幕。
:::

:::note[📌 本節重點]
重點整理。
:::

:::example[📝 例題 1：印出你的名字]
**題目**：寫一個程式，印出「你好，小明」。

**步驟**：
1. 呼叫 `print`，括號裡放要印出的文字。
2. 文字要用引號包起來。

**解答**：`print("你好，小明")`
:::

:::quiz[🧠 小測 1-2]
**1. 哪一行可以正確印出 `Hello`？**
- [ ] `print(Hello)`
- [x] `print("Hello")`
- [ ] `Print("Hello")`

**2. 想讓程式印出 `Hi`，應該寫什麼？**
- [x] `print("Hi")`
- [ ] `input("Hi")`
- [ ] `"Hi"`
:::

:::exam[🏆 大測：第 1 章]
**1. 哪一行可以正確印出 `Hello`？**
- [x] `print("Hello")`
- [ ] `print(Hello)`
:::
```

- **💡 小技巧**：實用、好記、能省時間的小撇步（每章至少 1 個）。
- **⚠️ 常見錯誤**：新手最常踩的坑，以及為什麼會錯。
- **🧪 試試看**：馬上可以動手做的練習。
- **🔥 挑戰題**：進階難題；L1 可以只是「想一想」，L4 可以難到需要查文件好幾小時。
- **🔑 名詞卡**：術語一句話解釋。
- **📌 本節重點**：章首或章末的重點摘要。
- **📝 例題**：題目、逐步解題、答案（每節至少 2 個）。
- **🧠 小測**：每節末尾的小測驗（3–5 題）；選項用 `- [x]` 標正確答案，網站會自動變成可點選的互動測驗、即時對答案。
- **🏆 大測**：每章末尾的大測驗（10–15 題），計分、可重做。
- 其他可用的框：`:::danger` 嚴重警告、`:::info` 補充資訊。

### 2.8 多語系規格（4 種語言）

| 語言 | 網址代碼 | 備註 |
| --- | --- | --- |
| 繁體中文 | `zh-hant` | 原文／預設語言 |
| 簡體中文 | `zh-hans` | |
| English | `en` | |
| 日本語 | `ja` | |

- **網址**：`/zh-hant/...`、`/zh-hans/...`、`/en/...`、`/ja/...`；根路徑 `/` 依瀏覽器語言自動導向，頁首可隨時切換語言並記住選擇。
- **內容結構**：`content/books/<書>/<語言>/` 各自放一份 Markdown；同一章節四個語言是四個獨立檔案。
- **翻譯狀態**：章節 frontmatter 加 `translation: source | translated | outdated`；若某語言尚未翻譯，該語言版本顯示「此章尚未翻譯」並連到繁體中文原文。
- **UI 字串**：`src/i18n/ui.ts` 集中管理四語介面文字（選單、按鈕、標籤）。
- **翻譯流程**：以繁體中文為原文 → AI 初譯 → 人工校對 → 讀者可用「建議修改」對任一語言提出 PR。
- **SEO**：每頁加上 `hreflang` 交替連結；各語言有獨立 sitemap 與 canonical。
- **篩選用資料**：分級、方向、標籤、學習路徑名稱也都四語化（放在 `src/data/`）。

---

## 3. 功能規劃

### 3.1 訪客端（免登入，全部功能）

- **首頁書架**：12 個方向卡片、分級篩選（L1–L4）、標籤篩選、搜尋列、精選／熱門／最新書區塊、學習路徑入口。
- **方向頁**：該方向的介紹與書單（依等級排序）。
- **書本頁**：封面、簡介、等級徽章、章節列表、預估閱讀時間、按讚按鈕與數字、收藏按鈕、「X 人正在讀這本書」、相似書推薦。
- **閱讀頁**：左側章節目錄、內文、上下章導覽、閱讀進度條、字級／行距／深淺色切換、程式碼複製、圖片放大、名詞卡提示。
- **例題、小測與大測**：每節至少 2 個例題（步驟化解題）；每節末尾有互動「🧠 小測」（點選答案 → 按鈕對答案、看解析）；每章末尾有「🏆 大測」（計分、可重做）。
- **全站搜尋**：`Ctrl+K` 快速搜尋，可篩方向與等級。
- **學習路徑頁**。
- **語言切換**：頁首可切換繁體中文／簡體中文／English／日本語，並記住選擇。
- **貢獻者頁**：最新合併的修改、貢獻者排行（由 GitHub 紀錄產生）。
- **即時人數**：頁首顯示「目前 N 人在線」（全站），書本頁顯示該書人數。

### 3.2 免登入的個人化（存在自己的瀏覽器）

沒有帳號，所以「我的東西」都存在瀏覽器 localStorage，不經過伺服器：

- **按讚**：靠瀏覽器內的匿名代號（anonId）辨識，每本書一裝置一讚，可取消。
- **收藏**：收藏書／章節，可建立自訂收藏夾。
- **書籤與筆記**：在頁面某處加書籤、寫筆記。
- **閱讀進度**：自動記錄，首頁可「繼續上次閱讀」。
- **外觀設定**：深色模式、字級、行距。
- **我的提案**：記錄你送出過的修改建議編號與狀態（連到 GitHub PR）。
- **備份**：可把本機資料「匯出 JSON／匯入」帶到另一台裝置（手動搬移）。

> 限制（會清楚告知讀者）：換裝置或清除瀏覽器資料不會帶走；要跨裝置同步可等 Phase 4 再評估。點讚以裝置為單位，無法 100% 防重複按讚（以 anonId + IP 雜湊限流降低）。

### 3.3 修改建議與站長審核（核心特色，走 GitHub Pull Request）

#### 流程

```
讀者在閱讀頁按「✏️ 建議修改」
        │
        ├─ 開啟編輯面板（載入該頁 Markdown）
        ├─ 編輯 → 即時預覽 + 自動計算與原版的差異
        └─ 填寫暱稱（可不填）與修改說明 → 送出
        │
        ▼
Cloudflare Worker 驗證（大小、速率、必填欄位）
        │  呼叫 GitHub API：
        │   建立分支 suggestion/<隨機碼> → 提交修改後的 .md
        │   → 開 Pull Request（標題、說明、頁面網址）
        ▼
GitHub 上出現一個 Pull Request（標籤 suggestion）
        │
        ▼
站長審核（兩種方式都可以）
  ├─ GitHub 網頁：Files changed 看紅綠 diff → Merge（納入）／Close（不納入）
  └─ 站內 /admin/proposals（Cloudflare Access 保護）：並排 diff ＋ [合併並上線] [關閉]
        │
        ▼
合併 → Cloudflare 自動重新建置 → 約 1–2 分鐘頁面更新
      → 頁尾顯示「由 <暱稱> 修訂」、列出於貢獻者頁、Git 歷史永久保留
```

#### 規則與細節

- **免登入**：任何人可提案；以匿名代號 + IP 雜湊限流（每 IP 每日約 5 件）、內容大小上限、必須填說明。
- **原文不動**：提案存在新分支與 PR，不會直接改到正式內容；站長合併才生效。
- **可還原**：每次合併都是一個版本；要退回，在 GitHub 上 revert 或由站長在後台操作。
- **站長可修改後再合併**：直接在 PR 分支編輯，或在審核頁按「修改後合併」。
- **拒絕也要有理由**：站長在 PR 留一句話再關閉（可選）；提案者回到網站可看到狀態。
- **段落級建議**：第一版做「整頁編輯」；Phase 4 加「選取段落 → 只改這段」。
- **貢獻者**：PR 標題／內文含讀者填的暱稱；合併後貢獻者頁自動列出（解析 PR 內容）。
- **安全**：Markdown 渲染要 sanitize、禁止原始 HTML；PR 建立前比對內容，無變更就不送。
- **可選（之後）**：「用 GitHub 帳號提出提案」讓熟悉 GitHub 的人直接以自己的帳號開 PR，不對一般讀者強制。

### 3.4 問題回報（GitHub Issue）

- 閱讀頁頁尾「這頁有問題？」→ 選類型（錯字、內容錯誤、圖片問題、其他）＋說明 → 送出。
- Worker 建立一個 GitHub Issue（標籤 `feedback`、`page:<slug>`），站長在 GitHub 或 `/admin/feedback` 檢視、回覆、關閉。
- 不需登入。

### 3.5 站長後台

主要由 **GitHub** 與 **站內 `/admin`**（Cloudflare Access 保護，只有站長 Email 可進）組成：

| 模組 | 位置 | 功能 |
| --- | --- | --- |
| 審核佇列 | `/admin/proposals` | 待審 PR 清單、並排 diff、合併／關閉、看 GitHub 討論 |
| 回報 | `/admin/feedback` | Issue 清單、狀態、連結 |
| 儀表板 | `/admin` | 目前線上人數、各書按讚數、今日瀏覽、待審提案數、最近活動 |
| 內容管理 | GitHub repo（或站內引導） | 新增／編輯書與章節、上架下架、排序 |
| 精選與路徑 | `content/lists.json`、`content/paths.json` | 首頁精選書、學習路徑編排 |
| 網站設定 | `content/site.json` | 站名、公告、首頁區塊 |
| 變更紀錄 | GitHub commit 歷史 | 所有修改與審核紀錄 |

### 3.6 即時人數與即時按讚

- **全站線上人數**：頁首小徽章「目前 12 人在線」，由 Cloudflare Durable Object 維持 WebSocket 連線計數。
- **每本書人數**：書本頁與閱讀頁顯示「5 人正在讀這本書」（每本書一個房間）。
- **按讚數即時**：任何人按讚，同一房間的其他人畫面數字即時更新。
- **去重與隱私**：以瀏覽器匿名代號去重（同一人開多分頁只算一次）；不設 Cookie 追蹤、不蒐集個資。
- **顯示規則**：人數過少（只有自己）時顯示「你正在閱讀」；數字為「活躍工作階段」估算值。

### 3.7 推薦書

四種來源，依資料量混合使用：

1. **站長精選**：`content/lists.json` 手動清單（冷啟動主力）。
2. **規則式相似度**：同方向、等級相近、標籤重疊，在建置時算出「相似書」。
3. **共現相似度**（資料累積後）：由按讚資料計算「常被同一批人按讚的書」，每日排程產生 `data/recommendations.json`。
4. **學習路徑下一步**：路徑中的下一本書／下一章。

- **「為你推薦」在裝置端算**：用你瀏覽器裡的收藏與進度，加上上述相似度表，不必有帳號。
- 每塊推薦都寫明理由，例如「因為你收藏了 XX」。

### 3.8 可選的後續功能（Phase 4 之後）

成就徽章與連續學習天數、PWA 離線閱讀、匯出 PDF／Markdown、更多語系、RSS、分享卡片、雙欄對照閱讀、以 GitHub 帳號投稿、段落級修改建議、留言（可用 GitHub Discussions 實作）、題庫模式（跨章隨機抽題）。

### 3.9 明確不做或延後

付費會員、影片課程、即時聊天室、需要註冊的個人帳號系統、AI 自動改稿未經審核直接上線（AI 可協助產生提案，但一律走 PR 審核流程）。

---

## 4. 資訊架構與頁面清單

| 路徑 | 頁面 | 內容 | 備註 |
| --- | --- | --- | --- |
| `/` | 首頁書架 | 方向、搜尋、精選、熱門、最新、學習路徑 | 靜態 |
| `/tracks/[slug]` | 方向頁 | 方向介紹 + 書單 | 靜態 |
| `/books/[slug]` | 書本頁 | 簡介、目錄、讚、收藏、相似書 | 靜態 + 即時元件 |
| `/books/[slug]/[chapter]/[section]` | 閱讀頁 | 內文、目錄、進度、建議修改 | 靜態 + 即時元件 |
| `/paths`、`/paths/[slug]` | 學習路徑 | 跨書順序與進度 | 靜態 |
| `/search` | 搜尋結果 | Pagefind 全文搜尋 + 篩選 | 靜態 |
| `/library` | 我的收藏 | 收藏、書籤、進度（瀏覽器本機） | 前端計算 |
| `/my-proposals` | 我的提案 | 本機紀錄的提案與狀態 | 前端計算 |
| `/contributors` | 貢獻者 | 最新合併修訂、貢獻排行 | 建置時由 GitHub 資料產生 |
| `/about`、`/privacy`、`/license` | 說明頁 | 網站說明、隱私權、授權條款 | 靜態 |
| `/admin`、`/admin/proposals`、`/admin/feedback` | 站長後台 | 儀表板、審核 diff、回報 | **Cloudflare Access 保護** |

---

## 5. 技術方案

### 5.1 技術棧總覽

| 層 | 選用 | 說明 |
| --- | --- | --- |
| 網站框架 | **Astro**（TypeScript）+ 內容集合 | 內容優先的靜態網站，預設零 JS；互動用「島嶼」按需載入 |
| 樣式 | Tailwind CSS + 自製元件 | 深色模式、字級、行動裝置友善 |
| 互動元件 | Astro islands（React／Svelte／原生 JS 皆可） | 點讚、線上人數、修改編輯器 |
| 託管 | **Cloudflare Workers（Static Assets）**，連接 GitHub 自動部署 | 全球 CDN，免費額度大 |
| API | Cloudflare Workers 的 `/api/*` 路由 | 點讚、在線、建議、回報、後台 |
| 即時 | **Cloudflare Durable Objects + WebSocket** | 每本書一個房間：在線人數、點讚計數、廣播 |
| 身分 | 瀏覽器 localStorage 的匿名 anonId | 免登入、不收集 Email |
| 內容與審核 | **GitHub 公開 repo + Pull Requests + Issues** | 原文、修改建議（PR）、回報（Issue）、歷史 |
| 站長後台 | `/admin`（Cloudflare Access 保護）＋ GitHub 本身 | 並排 diff、合併／關閉、統計 |
| 搜尋 | Pagefind（建置時產生索引） | 支援中文，免費 |
| 排程 | Cloudflare Cron Triggers | 回寫統計到 GitHub、計算推薦 |
| 流量分析 | Cloudflare Web Analytics（無 Cookie） | 免費 |
| 寄信 | 不需要 | 無帳號、無通知信；通知靠 GitHub |

### 5.2 為什麼這樣選

- **沒有帳號系統** → 不需要資料庫、不需要登入服務，整體大幅簡化，成本幾乎為零。
- **Astro 而非 Next.js**：內容網站以靜態輸出為主，Astro 最輕、對 Cloudflare 最友善；Next.js 在 Cloudflare 上需經 OpenNext 轉接，在沒有登入需求下顯得多餘。
- **GitHub 當內容與審核的家**：diff、審核、版本歷史、貢獻紀錄、Issue 追蹤都是 GitHub 現成功能，不必自己寫；站長也可在站內 `/admin` 看同一份資料。
- **Durable Objects**：全站只有「在線人數」與「點讚計數」需要即時的共享狀態，DO 正是為此設計，且免費方案可用。
- 取代 v1.0 的 Supabase／Vercel／Resend：不需要了。

### 5.3 系統架構（文字示意）

```
讀者瀏覽器
  │ HTTPS ／ WebSocket
  ▼
Cloudflare Workers（Static Assets + /api/*）
  ├─ 靜態頁（Astro 建置成果，內容來自 GitHub）
  ├─ /api/like、/api/ws、/api/suggest、/api/feedback
  ├─ Durable Objects
  │    ├─ GlobalRoom：全站在線人數
  │    └─ BookRoom（每本書一個）：書本在線人數、點讚計數、即時廣播
  ├─ Cron Trigger：定時回寫統計到 GitHub、計算推薦
  └─ GitHub API（Worker Secret：GITHUB_TOKEN）
        ├─ 修改建議 → 建立分支 + commit + Pull Request
        ├─ 問題回報 → 建立 Issue
        └─ 審核 → 合併 PR／關閉 PR（站長在 GitHub 或 /admin）
GitHub repo（教材原文 + 資料快照 + 程式碼）
  │ push／merge
  ▼
Cloudflare 自動重新建置與部署
```

### 5.4 GitHub repo 結構（內容的家）

```
bitstudy/
├─ content/
│  └─ books/python-intro/
│     ├─ zh-hant/               # 一個語言一個資料夾
│     │  ├─ book.md             # 書的 metadata（frontmatter）
│     │  ├─ 01-first-program.md
│     │  └─ 02-print-input.md
│     ├─ zh-hans/…
│     ├─ en/…
│     └─ ja/…
├─ src/
│  ├─ data/                     # tracks.ts、paths.ts（四語方向／路徑資料）
│  ├─ i18n/ui.ts                # 四語介面字串
│  ├─ plugins/remark-callouts.mjs
│  ├─ layouts/、components/、pages/
│  └─ styles/
├─ public/covers/…
├─ server/                      # Worker API、Durable Object、Cron 程式
├─ data/
│  ├─ likes.json                # 點讚快照（Cron 回寫）
│  ├─ stats.json                # 瀏覽／收藏統計快照
│  └─ recommendations.json      # 推薦相似度表
└─ .github/workflows/ci.yml     # 建置檢查
```

### 5.5 免登入下的資料存放

| 資料 | 存在哪 | 說明 |
| --- | --- | --- |
| 匿名代號 anonId | 瀏覽器 localStorage | 隨機 UUID，用於按讚與在線去重 |
| 收藏、書籤、筆記 | 瀏覽器 localStorage | 不跨裝置；可匯出／匯入 JSON |
| 閱讀進度、外觀設定 | 瀏覽器 localStorage | 繼續閱讀 |
| 我的提案紀錄 | 瀏覽器 localStorage（PR 編號）＋ GitHub 公開 PR 列表 | |
| 按讚數 | Durable Object 儲存 → Cron 回寫 `data/likes.json` | 以 anonId 去重 |
| 在線人數 | Durable Object 記憶體 | 連線結束即消失，不長期保存 |
| 匿名統計 | DO 計數 → Cron 回寫 `data/stats.json` | 只有彙總數字 |
| 修改提案 | GitHub Pull Request | 完整紀錄、diff、討論 |
| 問題回報 | GitHub Issue | |

### 5.6 修改建議的實作細節（GitHub PR）

- 前端：CodeMirror 6 編輯器 + 即時預覽；用 jsdiff 顯示差異。
- Worker `/api/suggest` 流程（GitHub REST API）：
  1. 讀取預設分支的最新 commit SHA。
  2. 建立 blob（修改後的 Markdown）。
  3. 以原樹狀結構為基底建立新 tree。
  4. 建立 commit（訊息：`建議修改：<書名>／<章節> — <暱稱>`）。
  5. 建立 ref `refs/heads/suggestion/<短碼>`。
  6. 建立 Pull Request（標題 `[建議修改] <書名>／<章節> — <暱稱>`；內文：修改說明、頁面網址、匿名代號；標籤 `suggestion`）。
- 站長審核 API（`/admin/proposals` 用）：列出 open PR（含 diff，透過 GitHub API 取得 patch）、合併（squash merge）、關閉（可附留言）。
- 合併後 Cloudflare 重新部署；貢獻者頁由合併後的 PR 清單產生。

### 5.7 點讚與在線人數（Durable Objects）

- 每本書一個 `BookRoom` DO；全站一個 `GlobalRoom` DO。
- 連線時 WebSocket 加入房間 → 回傳目前讚數與在線人數。
- 按讚：傳 `{type:"like"|"unlike", anonId}` → DO 檢查該 anonId 是否已按（存在 DO storage）→ 更新計數 → 廣播新數字給房間內所有人。
- 在線：DO 記錄每個 anonId 的連線（同 anonId 多分頁算 1）→ 加入／離開時廣播人數。
- 持久化：DO storage 即時保存；Cron 每 15 分鐘（可調）回寫 `data/likes.json` 到 GitHub。
- 免費額度：Durable Objects 免費方案約每日 10 萬次請求、13,000 GB-s（以 Cloudflare 官方為準）；小網站綽綽有餘，超量升級 Workers Paid（約 US$5／月）。

### 5.8 推薦與個人化（無帳號）

- 站長精選：`content/lists.json`。
- 規則式相似度：建置時依方向／等級／標籤算出「相似書」。
- 共現相似度：每日 Cron 由 `likes.json`、`stats.json` 計算相似矩陣 → `data/recommendations.json` → 重新建置。
- 裝置端個人化：前台讀 localStorage 的收藏／進度 + 相似度表 → 在瀏覽器算「為你推薦」。
- 學習路徑下一步：靜態資料。

### 5.9 搜尋

- **Pagefind**：建置後產生靜態索引，支援中文分詞、依方向／等級／標籤篩選、`Ctrl+K` 快捷鍵。
- 內容量大時再升級 Meilisearch／Typesense。

### 5.10 後台與權限

- `/admin`、`/admin/*` 由 **Cloudflare Access**（Zero Trust 免費方案）保護，只有站長的 Email 能登入。
- 功能：儀表板（在線人數、讚數、今日瀏覽、待審提案數）、提案審核（並排 diff、合併／關閉）、回報列表、精選與路徑維護、快取刷新。
- 緊急或大量修改可直接在 GitHub 操作；Git commit 歷史就是操作紀錄。

### 5.11 安全

- `GITHUB_TOKEN` 只存在 Cloudflare Worker Secret；使用 fine-grained token（只限此 repo 的 contents／pull requests／issues 權限）；定期輪換；之後可換成 GitHub App。
- Worker 端：輸入驗證、大小限制、IP 雜湊速率限制、anonId 格式檢查。
- 內容渲染：Markdown 轉 HTML 時 sanitize、禁止 `<script>`。
- 公開 repo 的共筆風險：提案一律 PR、需站長合併；必要時可在 repo 設定限制或封鎖。
- 備份：Git 本身就是備份；Cloudflare 設定與 Worker 程式也放進 repo。

### 5.12 成本估算

| 項目 | 方案 | 費用（約略，以官方公告為準） |
| --- | --- | --- |
| 網域 | 自選（建議先查 `bitstudy.tw`／`bitstudy.dev`） | US$10–15／年 |
| 託管＋API＋即時 | Cloudflare Workers 免費方案（10 萬請求／日；DO 免費額度） | $0；超量 Workers Paid 約 US$5／月 |
| 排程 | Cloudflare Cron Triggers | $0 |
| 流量分析 | Cloudflare Web Analytics | $0 |
| 搜尋 | Pagefind | $0 |
| 內容與審核 | GitHub 公開 repo（Actions 免費額度） | $0 |
| 寄信 | 不需要 | $0 |
| **合計** | | **約 US$0／月 + 網域年費** |

### 5.13 效能與無障礙

- 靜態頁走 CDN 邊緣、核心 JS 少、互動元件延遲載入。
- 目標 Lighthouse ≥ 95；Core Web Vitals 全綠。
- 深色模式、字級／行距調整、尊重「減少動態」。
- **響應式／動態尺寸（手機、平板、電腦）**：用 `clamp()` 流體字級與間距、Grid/Flex 自動在單欄／雙欄／三欄間切換；手機用漢堡目錄＋底部導覽，桌機用常駐側邊目錄；表格與程式碼區塊可橫向捲動。
- WCAG 2.1 AA：色彩對比、鍵盤操作、語意標籤、替代文字。

### 5.14 SEO 與分享

- 內容頁 SSG、每頁 metadata、JSON-LD（Book／Article）、自動 sitemap、robots。
- URL 結構：`/zh-hant/books/python-intro/02-print-input/`（四語系各有前綴）；每頁加 `hreflang` 交替連結（zh-hant／zh-hans／en／ja）。
- 每書、每章有 OG 分享圖；站內互相連結（先修、延伸閱讀、名詞卡）。

---

## 6. 開發階段與里程碑

以「1 位開發者 + AI 協作」估算：

| 階段 | 工期 | 內容 | 完成標準 |
| --- | --- | --- | --- |
| **Phase 0 準備** | 1 週 | 設計系統（色彩／字型／元件）、Astro 專案（4 語系路由、響應式）、GitHub repo、Cloudflare 上線、第一本書《Python 入門》（11 章 × 4 語言，含例題／小測／大測／小技巧） | 網址可打開，樣本書四語可讀 |
| **Phase 1 閱讀 MVP** | 3 週 | 書架、方向頁、書本頁、閱讀器、分級篩選、搜尋、學習路徑頁、localStorage 收藏／進度／書籤、深色模式、小測與大測互動計分 | 完整閱讀體驗（純靜態，已可用） |
| **Phase 2 互動：點讚、在線、GitHub 共筆** | 3 週 | Durable Objects（在線人數、點讚即時）、GitHub PR 提案流程、Issue 回報、`/admin` 審核頁（Cloudflare Access） | 可匿名點讚、看即時人數、送出建議並由站長合併 |
| **Phase 3 推薦與數據** | 2 週 | 規則式相似書、共現推薦、Cron 回寫 GitHub、統計、精選清單、貢獻者頁 | 推薦模組與數據上線 |
| **Phase 4 擴充** | 持續 | 測驗計分、成就、段落級建議、PWA、多語系、內容擴充 | 依回饋排優先順序 |

**內容生產策略**：程式與樣板完成後，用 AI 協助大量起草各書，再由人工校對；「修改建議」機制讓讀者幫忙抓錯。

---

## 7. 風險與對策

| 風險 | 影響 | 對策 |
| --- | --- | --- |
| 免登入 → 個人資料只在裝置 | 換裝置後收藏消失 | 提供匯出／匯入 JSON、清楚說明；之後可評估同步碼 |
| 匿名點讚可被重複 | 按讚數失真 | anonId 去重 + IP 雜湊限流；數字以「約」呈現 |
| 匿名提案被濫用（垃圾 PR） | 製造站長負擔 | 速率限制、必填說明、內容比對、PR 一律人工合併、必要時封鎖 |
| GitHub Token 外洩 | repo 被亂改 | 只放 Worker Secret、fine-grained 權限、定期輪換、改用 GitHub App |
| GitHub API 額度 | 提案／審核功能暫時失敗 | 已認證每小時 5,000 次，小網站足夠；加快取與錯誤提示 |
| Cloudflare DO 免費額度 | 即時功能受限 | 監控用量、必要時升級 US$5／月；在線人數可改輪詢降頻 |
| 內容品質／數量 | 信任下降 | 寫作規範、審核、AI 起草 + 人工校對、讀者回報 |
| 公開 repo 被抄用 | 內容被轉載 | 採開放授權（如 CC BY-SA 4.0）並標示出處；必要時改 private repo |
| 範圍太大做不完 | 延誤 | 嚴守 MVP 範圍，每階段有明確完成標準 |

---

## 8. 已定事項與剩餘問題

**已定（2026-12-15）**
- 網站名稱：**位元書房（BitStudy）**。
- 全部公開：GitHub repo 公開；內容採 **CC BY-SA 4.0**、程式碼採 **MIT**。
- 免登入；Cloudflare 託管；修改建議走 GitHub PR、回報走 Issue。
- 4 種語言：繁體中文（原文）、簡體中文、English、日本語。
- 難度光譜：L1 極簡 → L4 極難；每個方向 L1–L4 都有書；每章有 🔥 挑戰題與 💡 小技巧等提示框。
- 教學設計：每節有例題（逐步解題）＋節末 🧠 小測；每章末 🏆 大測。
- 版面：手機、平板、電腦皆自適應（動態尺寸）。
- 第一本書：**《Python 入門》**（11 章，L1 → L4，四語版）。

**還需要你（或之後一起）處理**
1. **網域**：要不要買 `bitstudy.tw`／`bitstudy.dev`／其他？先不買也可以，先用 Cloudflare 給的網址。
2. **帳號**：開 GitHub 帳號（建 repo）與 Cloudflare 帳號（部署上線）——本機開發不需要，上線前才要。
3. **貢獻者暱稱**：預設公開顯示，可以嗎？

---

## 9. 頁面線框圖（示意）

### 書本頁

```
┌─────────────────────────────────────────────────────┐
│ [封面]  Python 入門                     L1 入門      │
│         程式設計 · 8 章 · 約 3 小時                  │
│         ❤ 128   ⭐ 收藏   👥 12 人正在讀這本書        │
│         [開始閱讀]  [加入收藏]  [👍 讚]              │
├─────────────────────────────────────────────────────┤
│ 目錄                                                 │
│  1. 什麼是程式   2. 變數與型別   3. 條件判斷 ...      │
├─────────────────────────────────────────────────────┤
│ 適合誰／你會學到／先修                              │
│ 讀過這本的人也讀了： ...                             │
└─────────────────────────────────────────────────────┘
```

### 閱讀頁

```
┌───────────┬─────────────────────────────────┬────────┐
│ 書名      │ 第 2 章 · 變數與型別   [L1]     │ 目錄   │
│ 章節目錄  │ ──────────────────────────────  │ 筆記   │
│ 1 ...     │ 內文……                          │ 建議   │
│ 2 本章 ◀  │ ▸ 重點框                        │ 修改✏️ │
│ 3 ...     │ ▸ 程式碼區塊（複製）             │        │
│           │ 小測驗（2 題）                   │        │
│           │ [← 上一章]        [下一章 →]    │        │
└───────────┴─────────────────────────────────┴────────┘
```

### 提案審核（`/admin/proposals` 或 GitHub PR）

```
待審提案 (5)
┌──────────────────┬──────────────────────────────────┐
│ #1023            │ 原文            | 建議（diff）   │
│ Python 入門      │ - 舊的句子      | + 新的句子     │
│ 第 2 章 · 王小明 │ - ...           | + ...          │
│ 說明：錯字修正   │ [合併並上線] [關閉] [到 GitHub 看] │
└──────────────────┴──────────────────────────────────┘
```

---

## 10. v3.1 補充：可選登入、站長後台、多帳號對策、內容深度、MVP

### 10.1 可選登入（登入才用資料庫）

原則：**未登入也能看完全部書、按讚、收藏、看進度**（存在瀏覽器）。登入只是把資料升級成跨裝置同步，不是使用網站的前提。

| 功能 | 未登入（訪客） | 已登入 |
| --- | --- | --- |
| 看書、小測、大測 | ✔ 全部 | ✔ 全部 |
| 按讚 | 本機（anonId） | 存 D1 資料庫、跨裝置同步 |
| 收藏、書籤、進度 | 本機 | 存 D1、跨裝置同步 |
| 提出修改建議 | ✔（anonId 限流） | ✔（記名，可累計貢獻） |
| 貢獻紀錄 | 本機 | 帳號頁永久保存 |
| 註冊 | — | 需要（Email 驗證） |

**資料庫與登入方式（Cloudflare D1）**
- 資料表：`users`（id, email_hash, display_name, created_at, role, status）、`sessions`、`likes`、`favorites`、`progress`、`suggestions_log`、`signup_events`（記錄 IP 雜湊、裝置指紋、時間，用於防濫用）。
- 登入方式（建議先做 1 種，之後再加）：
  1. Email 6 位數驗證碼（Resend 寄信，免費額度每日約 100 封）——不用記密碼，最簡單。
  2. 可選：Google／GitHub OAuth。
- 若做 Email＋密碼：用 WebCrypto PBKDF2 雜湊＋salt，絕不存明文。
- Session：HttpOnly、Secure、SameSite=Lax 的 Cookie，由 Worker 驗證。
- 本機資料合併：第一次登入時詢問「要把這台裝置的收藏／進度合併到帳號嗎？」再上傳。
- 未登入者仍用匿名 anonId 去重；登入後以帳號為準。

### 10.2 站長專屬後台網站

- 網址：`admin.位元書房網域`（獨立 Worker，或用同站的 `/admin` 並以 **Cloudflare Access** 保護，只允許站長的信箱＋2FA）。建議 admin 用獨立網域，並啟用 Zero Trust Access（免費方案）。
- 頁面：
  1. **總覽儀表板**：今天／累計訪客、目前在線、**註冊數量**（今日新增、總數、趨勢圖）、按讚與收藏總數、閱讀完成率、待審提案數、最近活動。
  2. **修改提案審核**：列出全部使用者提出的修改（含 diff），可接受／修改後接受／拒絕；可依書、狀態、帳號、日期篩選；連結到 GitHub PR。
  3. **註冊與使用者**：帳號列表、搜尋、狀態（正常／觀察／停用）、貢獻紀錄、**疑似關聯帳號群組**（同 IP 網段／同裝置指紋自動標記）。
  4. **直接編輯書**：選書 → 選章節 → Markdown 編輯器（CodeMirror）＋即時預覽 → 儲存。
     - 存檔流程：Worker 用 GitHub API commit 到 `main`（或先開 PR 給自己）→ Cloudflare 自動重建 → 約 1–2 分鐘上線。
     - 每筆編輯留下版本，可還原。
  5. **內容管理**：新增書、上下架、調整章節順序、修改 metadata。
  6. **精選與學習路徑**：首頁精選、推薦清單、路徑編排。
  7. **操作紀錄**：誰在何時審核了什麼。
- 全部後台 API 只接受站長 session（Access 認證＋二次驗證）。

### 10.3 一人多帳號：怎麼防？

**先講清楚：技術上無法 100% 阻止**（同一個人可以換裝置、換信箱、用手機門號）。目標是「讓大量註冊成本變高、讓異常帳號很快被看見、站長可以一鍵處理」。做法分四層：

| 層次 | 做法 | 說明 |
| --- | --- | --- |
| 1. 信箱 | 寄驗證碼才能啟用；正規化 email（去掉 `+別名`、Gmail 點號、統一大小寫） | 防同一個信箱反覆註冊 |
| 2. 裝置／IP | 記錄 IP 雜湊與裝置指紋；同一裝置或同 IP 網段 24 小時內最多 1–2 個新帳號，超過進「待審」 | 大量註冊機器人最常卡在這關 |
| 3. 新帳號冷卻 | 新帳號 24–72 小時內限制：按讚數、提案數、每日次數 | 降低開小號洗讚的誘因 |
| 4. 行為偵測 | 後台自動把「同 IP／同指紋／同時段註冊」的帳號分成一群，標記「疑似同一人」；站長可合併資料或停權 | 你不用自己找 |
| 加強 | Cloudflare Turnstile 人機驗證；Google／GitHub OAuth；可選手機 OTP（要成本） | 依需要再加 |

另外：**按讚以一帳號一票**，同帳號多裝置不會重複算；站長可設定「一個裝置只算一次」。做這些不需要公開讀者的實名資料，只存雜湊值。

### 10.4 站長可直接編輯書（線上編輯器）

- 在 admin 後台：選書 → 章節 → 編輯器（Markdown，左編輯右預覽）→ 存檔。
- 省時做法：可先「另存草稿」到 D1 確認後再 commit；也可直接 commit。
- 支援四語切換編輯（同一章的四個語言檔案分頁編輯）。
- 改完自動部署；頁面會顯示「最後更新：站長 · 2026-12-15」。

### 10.5 內容深度：以 200–300 頁為目標

- 參考：一本 Python 青少年考級參考書約 200–300 頁。
- 完整版《Python 入門》目標：**約 250–300 頁（約 8–10 萬字）**，12 章。
- 每章 20–30 頁：3–6 節；每節 1,200–2,500 字、至少 2 個例題、小測 3–5 題；章末大測 10–15 題；每章至少 1 個挑戰題、若干小技巧／常見錯誤。
- 完整版 12 章藍圖（MVP 先做其中 6 章的精簡版）：

| # | 章名 | 等級 |
| --- | --- | --- |
| 1 | 安裝 Python 與第一行程式 | L1 |
| 2 | 變數與資料型別 | L1 |
| 3 | 輸出與輸入：print、input 與 f-string | L1 |
| 4 | 條件判斷：if / elif / else | L2 |
| 5 | 迴圈：for 與 while | L2 |
| 6 | 函式：把程式切成小塊 | L2 |
| 7 | 資料結構：list、tuple、dict、set | L2 |
| 8 | 類別與物件 | L3 |
| 9 | 迭代器、生成器與裝飾器 | L3 |
| 10 | 非同步程式設計：asyncio 與事件迴圈 | L4 |
| 11 | CPython 內部：位元組碼、GIL 與記憶體 | L4 |
| 12 | 挑戰：用 Python 寫一個小直譯器 | L4 |

- 「不要缺東西」：每章列出學習目標、先修、常見誤解、考試常見題型；名詞中英對照。

### 10.6 MVP（目前已完成的部分）

`bitstudy/` 專案（Astro 5）：
- 4 語系路由：`/zh-hant/`、`/zh-hans/`、`/en/`、`/ja/`（根路徑自動跳轉）。
- 頁面：首頁（英雄區、等級階梯、12 方向書脊書架、第一本書、方向一覽、學習路徑）、方向頁、書本頁、章節頁（側邊目錄、本頁目錄、上下章、閱讀進度條）、學習路徑、我的收藏（本機）、關於。
- 響應式：手機、平板、電腦（流體字級、自動欄數、手機版目錄）。
- 內容：《Python 入門》6 章 × 4 語 = 24 篇，涵蓋 L1→L4：
  1. 安裝 Python 與第一行程式（L1）
  2. 變數與資料型別（L1）
  3. 條件判斷（L2）
  4. 類別與物件（L3）
  5. 非同步程式設計 asyncio（L4）
  6. CPython 內部（L4）
- 每章：例題（逐步解答）、小技巧、常見錯誤、試試看、挑戰題、名詞卡、🧠 小測（可互動對答案）、🏆 大測（計分）。
- 互動：小測／大測勾選 → 對答案、讚／收藏（localStorage）、閱讀進度紀錄。
- 建置：`npm run build` 通過（93 頁）。

**MVP 還沒做（下一階段）**：可選登入與 D1、站長後台與直接編輯、GitHub PR 提案／Issue 回報、Durable Objects 在線人數與即時按讚、Cloudflare 部署、搜尋（Pagefind）、推薦、其餘 6 章與後續 12 方向的書。

### 10.7 下一階段建議順序

1. 把 MVP 放上 GitHub → Cloudflare Workers（Static Assets）→ 取得網址。
2. 接 Cloudflare D1 ＋ 可選登入（Email OTP）。
3. 建 admin 專屬網域與後台（先做：儀表板、提案審核、直接編輯器、註冊數）。
4. GitHub PR 建議修改流程 ＋ Issue 回報。
5. Durable Objects 即時在線與點讚。
6. 內容：把《Python 入門》6 章擴充成完整章節並補上 12 章；再寫下一本書。

---

*本方案可依你的回覆調整；目前 MVP 已建立，下一步依第 10.7 節進行。*

---

## 11. v3.2 進度（2026-12-15 第二輪）

### 11.1 《Python 入門》補齊 12 章完整版（四語）

- **章號重編**：03-branches→04-branches、04-oop→08-oop、05-asyncio→10-asyncio、06-cpython→11-cpython（四語一起改；節號、小測標籤、大測標題同步）。舊網址由 `public/_redirects` 做 301 轉址。
- **新增 6 章**（L1–L4）：`03-io` 輸出與輸入、`05-loops` 迴圈、`06-functions` 函式、`07-data-structures` 資料結構、`09-iterators-generators` 迭代器／生成器／裝飾器、`12-interpreter` 用 Python 寫小直譯器（Mini 語言：Lexer → Parser → Evaluator → REPL）。
- **既有 6 章深化**：每章 3–5 節、每節至少 2 個例題、小測至少 3 題、章末大測 12 題、挑戰題與名詞卡。
- 全 12 章 × 4 語 = 48 篇；預估時間合計 306 分鐘。
- 驗證工具：`scripts/validate-content.py`（結構：frontmatter、節號、例題、小測、大測）、`scripts/validate-translations.py`（譯文與 zh-hant 結構一致）。

### 11.2 新書《Python 進階》`python-advanced`（8 章 × 4 語 = 32 篇，L2–L4）

| # | 章名 | 等級 |
| --- | --- | --- |
| 1 | 模組、套件與虛擬環境 | L2 |
| 2 | 例外處理、除錯與日誌 | L2 |
| 3 | 檔案、路徑與資料格式 | L2 |
| 4 | 型別註記、dataclass 與 Enum | L3 |
| 5 | 測試與品質：unittest、pytest 與 mock | L3 |
| 6 | 並行程式設計：threading、multiprocessing 與 concurrent.futures | L4 |
| 7 | 效能工程：量測、快取與最佳化 | L4 |
| 8 | 專案實作：命令列工具與打包發佈（TaskBox） | L4 |

- 書封 `public/covers/python-advanced.svg`；首頁新增「所有書本」區塊（`booksAllTitle`／`booksAllLead` 四語）。
- 待擴充的 12 章藍圖（尚未寫）：網路與 API、資料庫 sqlite3、進階打包／發佈、綜合專案。

### 11.3 Cloudflare D1 ＋ 可選登入（MVP 完成）

- `worker/index.js`：原生 Fetch API 的 Worker；`/api/*` 走 Worker，其餘由 `env.ASSETS` 回應。
- `migrations/0001_init.sql`：`users`、`otp_codes`、`sessions`、`signup_events`、`user_data`。
- API：`/api/health`、`/api/auth/request-code`、`/api/auth/verify`、`/api/auth/logout`、`/api/me`、`/api/sync`（GET／PUT）。
- 前端：`/[lang]/account/` 帳號頁（Email → 6 位數驗證碼 → 登入）、Header 新增「帳號」；`BaseLayout.astro` 第 6 段 script 自動同步（登入後 pull → merge → push；讚／收藏／進度變更後 debounce push）。
- 四語 i18n 新增 19 個帳號相關字串。
- 寄信：Resend（`RESEND_API_KEY`）。**已移除 `AUTH_DEV_MODE`**（曾用來把驗證碼直接回傳畫面，等於任何人可用别人的 email 登入）；未設定 `RESEND_API_KEY` 時登入功能停用（503 `email_not_configured`）。詳見 `docs/optional-login.md`。
- `wrangler.jsonc` 加入 `main`、`assets.binding: ASSETS`、`d1_databases`（temporary account 的資料庫已建好並套用 schema）。

### 11.4 下一步

1. 設定 Resend 寄信（`wrangler secret put RESEND_API_KEY`）。
2. 站長 admin 後台（儀表板、註冊數、提案審核、直接線上編輯書）→ 需 admin 驗證。
3. GitHub PR 建議修改流程、Issue 回報。
4. Durable Objects：即時在線人數／即時按讚。
5. 《Python 進階》補到 12 章；其餘 11 方向的書。

### 11.5 使用者第二輪回饋（2026-12-15 晚；commit `dd6cd5f` 已修，其餘待做）

**已修**
- 小測／大測最初就顯示正確答案（checkbox `defaultChecked`）→ 初始化時全部設為 unchecked，「再試一次」亦清空。
- 字體怪：zh-Hant 標題跌落 PMingLiU（舊點陣明體）、程式碼跌落宋體 → `--font-*` 重整＋`html[lang]` 分語系字型（zh-Hant 用 Noto Serif TC → Songti TC → Microsoft JhengHei；zh-Hans 用 Noto Serif SC／Songti SC／SimSun／Microsoft YaHei；ja 用 Noto Serif JP／Hiragino Mincho／Yu Mincho）；`--font-mono` 把 Consolas／Cascadia 排前（唔再讓 `ui-monospace` 搶先）、加 CJK fallback、關掉連字。
- 書脊 hover（translateY(-9px)）被 `.shelf { overflow-x: auto }` 裁切／出滾動條 → `.shelf` 加 `padding-top:14px; overflow-y:hidden`。
- 學習路徑不能點 → `paths.ts` 加 `track`、step 可選 `book`；路徑頁：有 `book` 的步驟變成連到書本頁的連結、加「看這個方向的書 →」連到方向頁；首頁路徑卡名連到 `/paths/#id`；「後端與資料庫」路徑加入《Python 進階》。
- **安全性**：移除 `AUTH_DEV_MODE`（原本會把驗證碼直接回傳前端 → 任何人可用别人的 email 登入）。未設 `RESEND_API_KEY` 時 `/api/auth/request-code` 回 503 `email_not_configured`，帳號頁顯示「登入功能尚未開放：站長還沒有設定寄信服務。」
- 動效：跨頁 view transition fade（`@view-transition`，支援瀏覽器先 fade）、scroll reveal（IntersectionObserver，`.section, .book-hero, .page-head, .account-card`）、quiz 選項 transition。

**待做（下一個 AI 接手）**
1. **免登入反饋**：章節頁的「建議修改／這頁有問題」目前是 GitHub edit／issues 連結（要 GitHub 登入）。改成匿名 feedback 表單：POST `/api/feedback` → 新 D1 表 `feedback`（id、chapter path、message、contact 可選、ip_hash、created_at、status），唔使登入；有基本限流（例如同 IP 每日 N 次）；UI 用 dialog／inline form。
2. **伺服器錯誤要顯示出嚟**：API 失敗（429 rate limited、500 server_error、503 email_not_configured、network）→ 全站 toast／banner 顯示（例如「伺服器繁忙，請稍後再試」）；目前同步失敗係 silent（catch 後冇提示）。可加 `window.BitStudyToast` 或讀 response.error 對應四語訊息。
3. **免費額度／備援 hosting**：Cloudflare 免費方案額度（Workers 10 萬 requests／日；D1 每日 500 萬 rows read／10 萬 rows written；Static Assets 免費）用爆要有 plan B：建議 GitHub Pages 靜態 mirror（build 時 `base: '/bitstudy/'`，冇 API／登入，只做閱讀；用 GitHub Actions 或手動 push `gh-pages` branch）；或者第二個 hosting provider 的 static 部署。文件要寫低額度同切換方法。
4. **學習順序要由易到難**：使用者話「第一次學比較難的，第二次學反而簡單」——未確認係指乜：（a）《Python 入門》已經去到 L4（asyncio、CPython、直譯器），跟住《Python 進階》由 L2（模組／venv）開始，跨書難度倒退；或者（b）某個列表／路徑排序。可能做法：學習路徑／首頁用「依等級（L1→L4）合併兩本書」的推薦順序；或者調整 `level`／書的定位；先問清楚。
5. **保持輕量**：唔好加重的依賴／唔好要求高設備（避免外部字體 CDN、重型框架；純 CSS＋小 JS）。

---

## 12. v3.3 進度（2026-12-15 第三輪回饋）

### 12.1 教材重整：入門只教 L1–L2，進階教 L3–L4

使用者回饋：「入門有 L1–L4 不應該，進階的才有其他」。依官方 Python 教學（docs.python.org/3/tutorial/）的學習順序重整為兩本書，皆為四語同步：

| 書 | 章 | 標題 | 等級 |
| --- | --- | --- | --- |
| Python 入門 `python-intro`（10 章，212 分鐘） | 01 | 安裝 Python 與第一行程式 | L1 |
| | 02 | 變數與資料型別 | L1 |
| | 03 | 輸出與輸入：print、input 與 f-string | L1 |
| | 04 | 條件判斷：if / elif / else | L2 |
| | 05 | 迴圈：for 與 while | L2 |
| | 06 | 函式：把程式切成小塊 | L2 |
| | 07 | 資料結構：list、tuple、dict、set | L2 |
| | 08 | 模組、套件與虛擬環境 | L2 |
| | 09 | 檔案、路徑與資料格式 | L2 |
| | 10 | 例外處理、除錯與日誌 | L2 |
| Python 進階 `python-advanced`（10 章，278 分鐘） | 01 | 類別與物件：把資料和行為綁在一起 | L3 |
| | 02 | 迭代器、生成器與裝飾器 | L3 |
| | 03 | 型別註記、dataclass 與 Enum | L3 |
| | 04 | 測試與品質：unittest、pytest 與 mock | L3 |
| | 05 | CPython 內部：位元組碼、GIL 與記憶體 | L4 |
| | 06 | 並行程式設計：threading、multiprocessing 與 concurrent.futures | L4 |
| | 07 | 非同步程式設計：asyncio 與事件迴圈 | L4 |
| | 08 | 效能工程：量測、快取與最佳化 | L4 |
| | 09 | 挑戰：用 Python 寫一個小直譯器 | L4 |
| | 10 | 專案實作：命令列工具與打包發佈 | L4 |

- 修正原本問題：舊《Python 入門》衝到 L4（asyncio、CPython、直譯器），接著《Python 進階》又從 L2（模組／venv）開始，造成「第一次學比較難、第二次反而簡單」的難度倒退；且模組、檔案、例外被排在類別、非同步之後，與官方教學順序相反。
- 新順序：入門（L1 ×3、L2 ×7）→ 進階（L3 ×4、L4 ×6），每本書內等級單調不降，跨書由 L2 接 L3，符易到難與官方教學順序（控制流程 → 資料結構 → 模組 → 檔案 I/O → 例外 → 類別 → 迭代器）。
- 章節跨書移動與重編後，`public/_redirects` 已為四語補齊舊網址 301；跨章引用（例：並行程式設計引用 CPython 章、效能工程引用迭代器章）已同步改為新章號；譯文驗證通過。
- 兩本書的 `book.md`（四語）已更新：`level`（入門 1、進階 3）、`tags`（L1–L2／L3–L4）、`minutes`（212／278）、`prereq`；學習路徑「後端與資料庫」維持《Python 入門》→《Python 進階》即為連貫順序。

### 12.2 全站書面語

- 介面字串（`src/i18n/ui.ts`）四語重寫：zh-hant／zh-hans 全面改成標準書面語（去除「看看」「挑一本」「吧」「知道…沒有」等口語），新增回饋／toast／鏡像提示字串。
- 教材正文（zh-hant／zh-hans，20 章）做口語詞替換為書面語（例：其實→事實上、看看→查看／觀察、東西→內容／物件／值、搞定→完成、搞混→混淆、踩坑→犯錯、傻等→空等、記得→請記得等），不更動程式碼區塊與譯文結構。

### 12.3 匿名回饋（免登入）

- D1 新表 `feedback`：`migrations/0002_feedback.sql`（`migrations/0001_init.sql` 也已包含，兩者皆 `IF NOT EXISTS`）。
- Worker：`POST /api/feedback`（`worker/index.js`）：驗證 `chapter`（站內章節路徑）、`kind`（edit／issue／other）、`message`（5–4000 字元）、`contact`（選填 ≤200）；同 IP 雜湊 24 小時最多 10 則（429 `rate_limited`）；不存原始 IP。
- 章節頁：移除 GitHub edit／issue 外連，改為「建議修改／回報問題」按鈕開啟 `<dialog>` 回饋表單，含類型、內容、選填聯絡方式、狀態訊息；成功後提示並自動關閉。
- 關於頁文案已更新為匿名回饋流程說明。

### 12.4 伺服器錯誤提示（全站 toast）

- `BaseLayout.astro` 新增 `#bs-toast` 與 `window.BitStudyToast(text)`（6 秒自動隱藏、可手動關閉、8 秒內相同訊息去重）。
- 同步（`pushState`／`pullAndMerge`）：429、5xx、401、網路錯誤會顯示對應四語 toast，不再靜默失敗。
- 帳號頁：寄送驗證碼／驗證／同步／登出／`/api/me` 失敗時顯示狀態並觸發 toast；新增網路錯誤字串。
- 回饋表單：429、5xx、網路錯誤以表單狀態＋toast 呈現。

### 12.5 GitHub Pages 靜態鏡像備援

- `src/config.ts`：新增 `BASE`、`withBase()`、`API_ENABLED`；所有頁面內鏈、資源、封面、`altLinks`、進度連結與根路徑轉向均支援 base。
- `astro.config.mjs`：`MIRROR=1` 時 `base: '/bitstudy/'`、`site: 'https://alanchan20121201-prog.github.io'`。
- 新增 `scripts/build-mirror.mjs`、`npm run build:mirror`、`public/.nojekyll`、`.github/workflows/pages-mirror.yml`（push main 或手動部署 GitHub Pages）。
- 鏡像停用登入／同步／回饋（`PUBLIC_NO_API=1`），顯示唯讀提示；閱讀、測驗、讚、收藏、進度（localStorage）仍可用。
- 額度與切換方法見 `docs/hosting-fallback.md`。

---

## 13. v3.4 進度（2026-12-15 第四輪回饋：後台在線人數、限流放寬、先本地後部署）

### 13.1 在線人數與站長後台

- 在線人數只在**站長後台** `/admin/` 顯示（不公開於前台）。
- 前端（`BaseLayout.astro`）以 localStorage 隨機 `visitorId` 非同步送出 `POST /api/presence`（頁面載入一次；可見時每 2 分鐘心跳）；失敗不提示、不影響閱讀。
- D1 新表 `presence`（`migrations/0003_presence.sql`；`0001_init.sql` 亦已包含）：`visitor_id` 主鍵、`last_seen`、`page`；後台以 5 分鐘窗計算在線人數與線上頁面前 10 名。
- 後台 `src/pages/admin.astro`（noindex）：以 `ADMIN_TOKEN` 登入（`POST /api/admin/login`，HttpOnly session，12 小時）；顯示在線人數、註冊數、近 24 小時新註冊、待處理／總回饋、回饋清單（可改狀態 new／reviewed／resolved／spam）、使用者清單；每 20 秒自動更新；另顯示 GitHub Pages 鏡像備援連結。
- 新增 API：`POST /api/presence`、`POST /api/admin/login`、`GET /api/admin/overview`、`POST /api/admin/feedback-status`。

### 13.2 匿名回饋限流放寬

- 同一 IP 24 小時上限由 10 則放寬為 **100 則**（`FEEDBACK_DAILY_LIMIT = 100`），避免站長或讀者一天內回報多個錯誤時被限制。
- 其他既有配額維持：同一 email 10 分鐘 3 次 OTP、同一 IP 每小時 10 次 OTP、驗證碼最多 5 次嘗試。

### 13.3 備援方案

- GitHub Pages 靜態鏡像持續由 `.github/workflows/pages-mirror.yml` 在 push `main` 後自動更新；Cloudflare 免費額度用盡時可改用鏡像（純閱讀）。
- 文件：`docs/hosting-fallback.md`、`docs/optional-login.md`。

### 13.4 流程要求

- 本輪所有改動先在本機完成（Worker Node 單元測試、`astro build` 157+1 頁）再推送部署；避免部署後長時間無法使用。

### 13.5 新手不用終端機：工具指南與第一章改寫（2026-12-15）

- 新增 `/[lang]/tools/`（四語）「工具與網站指南」頁：`src/data/tools.ts` 整理 6 個工具／網站（Python 官方線上直譯器、Google Colab、Thonny、IDLE、VS Code、PyCharm Community），列出適合對象、等級（L1–L4）、安裝方式、費用、是否需要終端機與逐步使用教學；Header 新增「工具指南」。
- 改寫《Python 入門》第 1 章（四語同步）：`01-first-program` 改為「安裝與第一行程式（不用終端機）」。以 Thonny 或 Python 官方線上直譯器示範，內容涵蓋工具選擇、第一行程式、Thonny 儲存／開啟（Ctrl+S、F5、Ctrl+O）、讀懂 Shell 錯誤訊息；移除所有終端機指令教學與相關考題。
- 章節結構維持：4 節、每節 2 例題、小測 3 題、章末大測 12 題，內容驗證與譯文結構驗證通過。

---

## 14. v3.5 進度（2026-12-16 第五輪：站內搜尋、後台回饋篩選、教材審查修正、下一本規劃、AI 內容聲明）

### 14.1 站內搜尋（文字＋程式碼）

- 新增建置時靜態索引端點 `src/pages/[lang]/search-index.json.ts`：每個語言產生 `/<lang>/search-index.json`（`/zh-hant/`、`/zh-hans/`、`/en/`、`/ja/`），以「章首導言／`##` 小節／`###` 子節」為單位，收錄書名、章名、小節標題、跳轉錨點、內文純文字與程式碼區塊。錨點 slug 與 Astro 的 `rehype-collect-headings` 一致（github-slugger，並比照 Astro 去掉結尾多餘的 `-`）。目前每語 305 筆、約 375–467 KB（未壓縮；CDN／Pages 會再壓縮）。
- 新增搜尋頁 `/[lang]/search/`（四語，`src/pages/[lang]/search.astro`）：Header 新增「搜尋」連結。可輸入多個關鍵字（空格分隔，須全部符合）；範圍可選「全部／文字／程式碼」；結果依標題命中優先排序，顯示書名、章名、命中徽章（標題／內文／程式碼）、高亮摘要與程式碼片段，點選直接跳到對應小節；網址保留 `?q=...&type=...` 可分享。
- 索引在 `astro build` 時產生（不提交倉庫）；GitHub Pages 鏡像（`MIRROR=1`）同樣有 `/bitstudy/<lang>/search-index.json` 與搜尋頁。全程零後端、零外部服務，未改動 Worker／D1。
- 為了讓標題與錨點一致，修正 8 處（四語）未加反引號的 `__post_init__`、`__slots__` 標題（原本 Markdown 會把雙底線當粗體），並確認全部索引錨點都存在於建置後 HTML。
- 未做「字典／術語表」：名詞卡仍散落各節 `:::key`，未另建獨立字典頁（列為後續選項）。

### 14.2 站長後台小改進

- 匿名回饋新增：狀態篩選（全部／新回饋／已查看／已處理／垃圾）、關鍵字搜尋（編號、內容、章節、類型、聯絡方式，可多字詞）、筆數統計（`顯示 X / 共 Y 筆`）與每則「複製」按鈕（複製編號、類型、章節、內容與聯絡方式）。
- 篩選條件在每 20 秒自動刷新後保留；切換狀態沿用 `POST /api/admin/feedback-status`，後端未改。

### 14.3 Python 教材審查與修正（四語同步）

- 自動檢查：zh-hant 423 個 Python 程式碼區塊語法檢查、1272 個標題 slug 核對、`validate-content.py`、`validate-translations.py`；人工逐章審稿分四路（入門 1–5、入門 6–10、進階 1–5、進階 6–10）。
- 整體評價：兩本書循序漸進、例題與小測標記大體正確、進階書難度合宜；但修正了不少「會教錯」與「順序／題目不一致」的問題：
  - 入門：《Python 入門》4-2 小測題幹改為答案唯一；4-3 使用者名稱驗證改用 `isascii()`／`isalpha()`／`islower()`；4-1 例題提前用 `if/else`、4-3 `any/all` 提前用生成器與清單、5-4 提前用清單／索引／推導式，均加上白話前置說明；4-4 tuple 結構比對說明改清楚；8-1 「`math = 3` 後再 `import`」錯誤改為正確（先 `import` 後再以 `math = 3` 賦值才會遮蔽）；8-1 匯入搜尋順序依 `sys.path`；8-4 `http.server` 註明終端機可選；9-3 `ensure_ascii` 說明、例題 2 補印總行數、DictWriter 練習資料修正；10-3 traceback 實際出錯幀位置修正；補上 `nonlocal`、`setdefault`、`lambda`、`.items()`、`**kwargs` 等未教先用的說明；修正多處輸出註解、錯字與題目交叉引用。
  - 進階：5-1 主腳本不會產生 `.pyc`；`1000 is 1000` 例子與大測改為 `a = 1000; b = int("1000")`；`+=` 位元組碼說法改為「位元組碼相同、差別在 `__iadd__`／`__add__`」；dis 輸出與例題補完整；4-3 mock patch 例題（`from datetime import date` 對應 `patch("app.date")`）與 mock 目標說明修正；3-1 `add("3", 4)` 會拋 `TypeError`；6-2 `queue.Queue` 改結束訊號寫法、`ProcessPoolExecutor` 補 `if __name__ == "__main__":`；7-1／7-4／大測移除把 CPU 密集工作交給 `asyncio.to_thread()` 的錯誤；8-2 `result_list` 未定義與 `fib(50)` 呼叫次數修正；第 9 章簡介「前面 11 章」改掉、`parse_additive`／`parse_term` 例子與小測修正、`**` 擴充改為 `parse_power` 層（右結合且優先於乘法）、`Ctrl+C`／`KeyboardInterrupt` 說明修正、移除重複的 try/challenge 與 `11-3` 錯誤引用；10-2 `DEFAULT_PATH` 預設參數改為 `path=None` 讓 monkeypatch 生效、`src/` 執行順序、測試數與章節引用修正；另修正 `sync`／`asyncio`／`unittest`／OO 等多處細節。
- 四語（zh-hant／zh-hans／en／ja）同步修改；`validate-content.py`、`validate-translations.py` 通過。刻意標示 ❌ 的語法錯誤示範與類別方法節錄片段不在此列。

### 14.4 下一本書規劃

- 結論：目前沒有第三本 Python 書。規劃文件 `docs/next-book-plan.md` 建議下一本為《Python 專案實戰：自動化、資料與 API》（`python-projects`，L2–L3，10 章，四語），並列出非 Python 備選（《電腦的第一堂課：從開機到上網》等）。
- `docs/learning-map.md` 已加入「下一本預定」段落。

### 14.5 AI 生成內容聲明

- 全站頁尾（`Footer.astro`）新增 `aiNoticeShort` 簡短聲明；「關於」頁（`about.astro`）新增「AI 生成內容聲明」卡片（`aboutAiTitle`／`aboutAiText`），說明教材、練習、翻譯與大部分網站文字均由 AI 工具協助生成、整理與翻譯，經站長審閱後發布，仍可能存在錯誤、遺漏或過時資訊，請讀者自行查證並透過頁面回饋回報。
- 四語字串同步；樣式在 `global.css`（`.footer-ai`、`.about-ai`）。

### 14.6 部署與驗證（2026-12-16）

- 本地：`validate-content.py`、`validate-translations.py` 通過；`astro build` **166 頁**（含四語 `/<lang>/search-index.json`）。建置後驗證：四語索引各 305 筆、全部錨點存在於建置 HTML；`zh-hant`／`en`／`ja`／`zh-hans` 搜尋頁、關於頁 AI 聲明、後台篩選元素與 dunder 標題 id 均存在。
- Git：提交 `de6808b` 已推送 `main`；GitHub Pages 鏡像 workflow run 成功，鏡像 `/bitstudy/zh-hant/search/` 與 `/bitstudy/zh-hant/search-index.json` 200，索引 URL 帶 `/bitstudy/` 前綴。
- Cloudflare：以 Cloudflare 帳號（含 Plaid Seeker，account id `4be33144d35bc6fddd51f4bd86bce426`）`wrangler deploy` 成功（Version ID `5f234255-3603-40ed-a4ec-fb96fd535b0f`）；線上驗證四語搜尋頁、搜尋索引、關於頁與頁尾 AI 聲明、後台新元素、章節 dunder 標題 id 均正常；`/api/health` 0.4.0、`/api/admin/login` 200、`/api/admin/overview` 200、`/api/presence` 200。
- 線上功能測試（部署前）：`/api/health`、`/api/me`、`/api/sync` 401、`/api/auth/request-code` 503 `email_not_configured`、`/api/presence` 驗證、`/api/feedback` 驗證（測試回饋 id 1 已標為 `spam`）、後台登入／概覽／回饋狀態／登出皆正常。

---

## 15. 教材冊數規劃定案與角色分工（2026-12-16，不涉功能程式碼）

### 15.1 冊數規劃（全面定案）

- 新增 `docs/book-plan.md` 全面定案版：原 91 本藍圖經三輪整理（75 本 → 加入前端／後端拆分 → 全面審視補漏）定為**核心表列 83 格、不重複約 82 本**＋**長期選修池約 25–30 本**（不列入核心，按需求逐本開）。
- 6 大教材類型：程式語言與工程（10）、系統與原理（21）、開發與資料（26）、安全與隱私（6，含 1 共用）、AI 與新科技（8）、應用與素養（12，含 1 共用）。
- 各方向核心冊數：1 數位入門 6、2 硬體 5、3 作業系統 6、4 網路 5、5 程式設計 10、6 網頁與應用 12、7 資料與資料庫 7、8 資訊安全 6、9 AI 與新科技 8、10 軟體應用 6、11 系統管理 7、12 CS 核心 5。
- 重點新增／調整：
  - 方向 5：新增《測試與品質工程》（L2–L3）、《軟體工程與架構》（L3）；Python 維持 3 本（入門／進階／專案實戰）。
  - 方向 6：拆為前端 6 本（含《前端工程化與效能》L3–L4）、後端 3 本（含新《後端入門：HTTP、API 與資料庫》L2）、App 核心 3 本（取代原 1 本概論）。
  - 方向 7：新增《資料工程入門：ETL、資料倉儲與管線》（L3）。
  - 方向 9：新增《LLM 應用開發入門》（L3）。
  - 方向 12：`電腦與社會` 移到方向 1 並與 `數位社會與資訊政策` 合併，CS 核心精簡為 5 本。
- 長期選修池：App 語言分支（Kotlin／Java／Swift／Flutter／React Native／PWA／C# 桌面／Unity／C++ Qt／Unreal／Python PySide6／PHP／Spring Boot／Go／Rust／Arduino 等約 15–16 本）＋工程師數學直覺、演算法進階、深度學習入門、SRE 與可觀測性、Python 資料分析、Kubernetes、樹莓派、圖學直覺、資安演練、開源授權與供應鏈安全、技術寫作與開源協作、作品集與面試等約 10–14 本。
- 長期機制：三階段目標、新主題三級處理（修訂現有書 → 選修池 → 累積 4–6 本才升格新方向）、每年技術雷達、每本書標適用版本與審閱日期。
- 「只有入門」書分三類：入口型（不硬湊進階）、導覽型（保持單本並標明）、待擴展型（已接主線）。

### 15.2 角色分工

- **第二位 AI（教材）**：只負責教材撰寫（`content/books/**`、書封、`learning-map.md` 更新等）；先讀 `HANDOFF.md`、`docs/book-plan.md`、`docs/next-book-plan.md`、`AGENTS.md`；不動功能程式碼與部署（除非使用者另有指示）。
- **功能 AI（第一位）**：負責網站功能、後台、Worker、部署、文件與記憶維護。

### 15.3 功能待辦建議（皆未實作）

- 新增 `docs/feature-backlog.md`，列 P1–P3 功能建議：隱私權政策與資料說明頁（四語）、學習路徑進度追蹤、書本頁先修連結與版本／審閱資訊、寫書輔助腳本（`new-book.mjs`、`content-report.py`）、後台回饋分頁與 CSV 匯出、SEO（sitemap／robots／JSON-LD）、健康監控與 D1 備份、Worker 自動化測試、無障礙與安全標頭、教材類型標籤與搜尋篩選、使用者停權 API、Resend OTP（需金鑰）、術語字典頁等。
- 本輪未改任何功能程式碼；`astro build` 仍為 166 頁。

---

## 16. v3.6 功能批次（2026-12-16 晚）

- 新增 `/[lang]/privacy/` 四語隱私權政策與資料說明頁（`src/data/privacy.ts`、`src/pages/[lang]/privacy.astro`），頁尾新增連結。
- 書本頁：先修 `prereq` slug 轉為當前語言書名連結；`content.config.ts` 新增可選 `reviewedAt`／`appliesTo`（`reviewedAt` 接受字串或 YAML 日期並轉為 YYYY-MM-DD），Python 兩書補 `reviewedAt: 2026-12-16`、`appliesTo: Python 3.10+／3.11+`。
- 學習路徑 `/[lang]/paths/`：每步 checkbox、localStorage 進度（`bitstudy:paths-progress`）、進度條與完成百分比、重設按鈕；移除「籌備中」字樣。
- 站長後台：`GET /api/admin/overview` 支援 `limit`／`offset`／`status`／`q` 與 `feedbackMeta`；新增 `GET /api/admin/feedback-export`（CSV，BOM、最多 5000 筆）；後台每頁 20 筆分頁、伺服器端篩選／搜尋（250ms debounce）、筆數統計、匯出 CSV。
- SEO：`src/pages/sitemap.xml.ts`、`src/pages/robots.txt.ts`；`BaseLayout` 可選 `jsonLd` prop；全站 `WebSite`、書本頁 `Book`、章節頁 `LearningResource` JSON-LD。
- 寫書輔助：`scripts/new-book.mjs`（四語 book.md 骨架、`--dry-run`）、`scripts/content-report.py`（各書四語章數／分鐘／字數與不一致警告）。
- 安全與運維：`public/_headers`（Cloudflare 靜態資產實際套用：nosniff、Referrer-Policy、X-Frame-Options、Permissions-Policy、HSTS）＋ Worker `withSecurityHeaders` 備援；`.github/workflows/health-check.yml` 每 6 小時檢查主站 API／搜尋頁與鏡像（GitHub Pages 不支援 `_headers`，故鏡像沒有這些自訂標頭）。
- 教材類型：schema 可選 `type`（六類）；Python 兩書 `type: language`；搜尋索引 entry 加 `ty`，搜尋頁新增「教材類型」下拉（`?subject=`）。
- 更新文件：`docs/optional-login.md`（API 參數與 CSV 端點、安全標頭）、`docs/feature-backlog.md`（已實作清單）、README、HANDOFF、記憶檔。

---

## 17. v3.7 功能批次（2026-12-16 第二階段，使用者同意做 1–13 項）

1. **內容品質 CI＋寫書工具**：`scripts/check-content.py`、`check-code.py`、`check-links.mjs`、`new-chapter.mjs`、升級 `new-book.mjs`／`content-report.py`；`.github/workflows/ci.yml`。修掉 zh-hans 因 `...zhHant` 缺少 9 個 key（原本顯示繁中）。
2. **可擴展搜尋**：manifest `/<lang>/search-index.json` ＋每書分片 `/<lang>/search-index/<book>.json`；共用 `src/lib/search.ts`；搜尋頁依類型載入分片（6 並行、快取）、進度／部分失敗提示、按書分組、`/` 與 ↑↓ 鍵盤操作。
3. **互動測驗成績**：`bitstudy:quiz-results` 最佳成績＋章節進度 `quizzes`（可同步）；章節頁「章內測驗最佳」。
4. **Worker 測試入 repo**：`scripts/test-worker.mjs`（node:test＋node:sqlite D1 mock＋Resend mock；9 tests）；修正 presence `//` 與 sync 空 key。
5. **D1 備份**：`.github/workflows/d1-backup.yml`（每週一 03:00 UTC；需 GitHub secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`；缺少時 warning 略過）。
6. **無障礙巡檢**：`scripts/check-a11y.mjs`（178 頁 0 錯 0 警）；skip-link／main#main、Header aria-current、dialog aria-describedby＋焦點返回、全域 `[hidden]` 修正。
7. **術語字典** `/[lang]/glossary/`（每語 150 術語，關鍵字／書本篩選）。
8. **先修依賴圖**：書本頁「讀完可以接著讀」、路徑頁「書本先修關係」、prereq 驗證。
9. **CSP**：`scripts/postbuild-headers.mjs` 自動產生 `dist/_headers` 的 `Content-Security-Policy`（9 個 inline script sha256 hash）；`npm run build` 整合。
10. **Email OTP 準備**：`/api/health` 加 `features.emailLogin`；流程由測試覆蓋（2026-12-16 晚：`RESEND_API_KEY` 已設定，`MAIL_FROM` 仍為測試寄件者，見 §18）。
11. **後台使用者管理＋審計**：`migrations/0004_admin_audit.sql`（已對正式 D1 執行）；`/api/admin/users`、`/api/admin/user-action`、`/api/admin/audit`；後台分頁篩選／操作按鈕／操作紀錄卡片；保護 `admin-local`、不可改自己、停權即刪 sessions。
12. **82 本書規模化**：`src/lib/plan.ts`（解析 `book-plan.md` §4，12 方向／83 格）、`BookCover.astro` 自動封面、書庫目錄 `/[lang]/books/`、首頁只列前 4 本＋連結、方向頁統計與規劃中書目、Header「書庫」。
13. **閱讀體驗**：程式碼複製按鈕、字體大小 A−／A／A+、書本頁「繼續閱讀」＋目錄已讀標記、列印樣式。

**驗證**：`npm run build` = **178 頁**（CSP 9 hashes）；validate-content／validate-translations／check-content／check-code／check-links（5935 連結）／check-a11y（178 頁）／test-worker（9/9）全部通過。commit `9a4098a` 已推送；Cloudflare 部署 Version `55fc4d21-6552-4ffd-843d-6bf2f5599de0`；GitHub Actions CI、pages-mirror、health-check、d1-backup（缺 secrets 時正常略過）皆 success；主站與鏡像線上驗證（新頁面、搜尋 manifest/分片、CSP 標頭與 inline hash、admin users／audit／守門、CSV、health 0.5.0、request-code 503）皆正常。

**仍需使用者**：① Resend 自有網域驗證＋把 `wrangler.jsonc` 的 `MAIL_FROM` 改成該網域地址（`RESEND_API_KEY` 已設定；目前測試寄件者 `onboarding@resend.dev` 只有站長信箱收得到驗證碼）；② GitHub repo secrets `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`（啟用每週 D1 備份）。

---

## 18. 小修（2026-12-16 晚：登入寄信失敗訊息＋文件同步）

- 帳號頁：`POST /api/auth/request-code` 回 502 `send_failed`（Resend 拒收，例如測試寄件者只准寄站長信箱）時，顯示四語訊息 `accountSendFailed`（「驗證碼未能寄出：登入功能目前僅限站長測試…」）＋ toast，不再誤顯示「伺服器繁忙」；`src/i18n/ui.ts` 新增 key `accountSendFailed`（四語），`account.astro` 新增 `data-msg-send-failed`。
- 文件同步：README、AGENTS.md、docs/feature-backlog.md、docs/roadmap.md 更新 Resend 現況（`RESEND_API_KEY` 已設定；`MAIL_FROM` 仍是 `onboarding@resend.dev`，只有站長信箱收得到驗證碼；驗證自有網域後改 `MAIL_FROM` 才全面開放）。
- 驗證：`npm run build` = 178 頁；validate／check 系列、check-links、check-a11y、test-worker 通過。

---

## 19. v3.8 功能批次（2026-12-16 晚，使用者指示「全部功能做好」）

1. **搜尋同義詞**：`src/data/search-synonyms.ts` 40 組跨語系同義詞；`search.astro` 詞組展開（同組任一詞命中即可），高亮／片段／計分沿用；狀態列加 `searchSynonymHint`（四語）。
2. **推薦系統**：書本頁「相關書本」（規則式：先修／後續、同方向、同類型、標籤重疊、等級相近；理由四語 `recNext` 等）；書庫目錄「為你推薦」（依收藏與進度在裝置端計算；最多 3 本；`forYou*` 四語）。
3. **更新日誌＋RSS**：`src/data/changelog.ts`（v3.1–v3.8、四語）；`/[lang]/changelog/`；`/[lang]/feed.xml`；BaseLayout `rel=alternate` RSS、頁尾連結、sitemap。
4. **後台回饋回覆**：`migrations/0005_feedback_reply.sql`（`feedback_replies` 表；0001 亦已加入）；`POST /api/admin/feedback-reply`；overview／CSV 加入回覆欄；後台回覆對話框；Worker 測試已擴充。
5. **PWA／離線閱讀**：`manifest.webmanifest`、icons、`sw.js`、`/[lang]/offline/`、BaseLayout 的 manifest／apple-touch-icon／`data-sw-url` 與 SW 註冊；CSP 加 `worker-src 'self'`。
6. **瀏覽器 axe 巡檢修錯**：Playwright＋axe-core 16 頁（含深色）修正：對比（`--lv1`、`.spine`、callout tip／warning、`.path-step--soon`）、`summary` aria-label、字體按鈕 aria-label、`role=group` 移除。
7. **驗證**：`npm run validate`、`npm run build` = **186 頁**、check-links、check-a11y、`npm run test:worker`（9/9）；Playwright 功能＋axe 全通過；鏡像 build 及 `/bitstudy/` 路徑（含 SW scope）通過。

**部署注意**：Worker 新 API 需要先對正式 D1 執行 `migrations/0005_feedback_reply.sql`；本環境沒有 Cloudflare 憑據，故 Worker 更新未部署（鏡像會在 push 後由 GitHub Actions 更新）。仍需使用者：① Resend 網域；② GitHub repo secrets；③ 部署 Worker 前跑 D1 0005 migration。使用者另提長期方案「下載 PDF 列印＋作者署名」——暫緩，未實作。

---

## 20. v3.8.1：免費寄信（Brevo）＋作者署名 Alan Chan（2026-12-16 晚）

- **免費寄信路線**：使用者沒有預算買網域。Worker（0.6.0）新增 `sendOtpEmail()`：若有 `BREVO_API_KEY`，改用 Brevo HTTP API 寄送（`BREVO_FROM`，可用已驗證的 Gmail 寄件者、免費方案每日 300 封、不用自有網域；Brevo 優先於 Resend）；`features.emailLogin = Boolean(RESEND_API_KEY || BREVO_API_KEY)`；`scripts/test-worker.mjs` 新增 Brevo 測試（10 tests）。文件更新見 `docs/optional-login.md`。
- **作者署名**：`src/config.ts` 加 `SITE.author = 'Alan Chan'` 與 `SITE.authorUrl`；套用於：頁尾 `© 2026 位元書房 BitStudy · Alan Chan`（en 為 `© 2026 BitStudy · Alan Chan`）、首頁 hero、關於頁作者卡、書本頁「維護者」、封面 SVG（並順手把封面文字修正為 L1→L2／L3→L4／10 chapters）、`<meta name="author">`、WebSite／Book JSON-LD 的 author。四語 keys：`homeAuthorNote`、`aboutAuthorTitle`、`aboutAuthorText`、`bookMaintainer`。
- **驗證**：validate、build 186 頁、check-links 6823、check-a11y 0 警、test-worker 10/10、Playwright 35/35 通過。
- **GitHub Actions 部署**：新增 `.github/workflows/deploy-worker.yml`（commit `0040869`）：第一次 run 的 D1 migrations 成功（0005 表已套用到正式 D1），但 `wrangler deploy` 因 repo secret 的 `CLOUDFLARE_API_TOKEN` 缺 Workers Scripts:Edit 權限而失敗（`No access to the specified service`）——待使用者更新 token 後重跑。

---

## 21. 2026-12-16 晚決定：登入功能暫緩（以匿名回饋為主）

- 使用者問：登入是否值得繼續做，還是用內建（匿名）回饋就夠？**決定：登入暫時凍結（唔再追 Brevo／網域／OTP 對外開放）**，網站以匿名回饋＋本機收藏／閱讀進度為主。
- 理由：閱讀本來就唔需登入；按讚／收藏／進度用 localStorage 已可用（跨裝置同步屬 nice-to-have）；匿名回饋已足以收集修正與問題回報；登入要額外維護寄信服務、OTP、session、D1 同步、私隱同濫用問題；目前零預算、讀者量細，投入唔划算。
- 已寫好嘅登入 code（Email OTP、D1 同步、Brevo 支援）**保留唔刪**，日後有實際需求（固定讀者／有人願意 setup 免費寄信）再開返。
- 介面跟進：`src/config.ts` 加 `LOGIN_ENABLED = false`；帳號頁只顯示「登入功能目前暫停開放…」提示（`accountLoginPaused` 四語），頁首導覽移除「帳號」連結（`LOGIN_ENABLED` 為 true 時會自動返回）；標題列頁面 lead 只在 loginLive 時顯示。
- 未變：v3.8 新功能要上主站仍需使用者更新 `CLOUDFLARE_API_TOKEN` 權限（同登入無關）；GitHub Pages 鏡像已更新。

---

## 22. v3.9：移除讀者登入與列印樣式、修正快取（2026-12-16）

使用者指示：「可直接刪登入功能」「把列印取消，因為已經有離線模式」「首先先改問題」。§21 的「登入 code 保留唔刪」由本節取代。

- **刪除讀者登入（整組）**：
  - 刪除 `src/pages/[lang]/account.astro`、`docs/optional-login.md`。
  - `src/config.ts` 移除 `LOGIN_ENABLED`；`src/components/Header.astro` 移除帳號連結；`src/layouts/BaseLayout.astro` 移除 `BitStudySync`（同步程式）、`apiErrorText` 及相關 UI 字串；同步的 `scheduleSync()` 呼叫一併移除。
  - `worker/index.js`（0.7.0）移除 `/api/auth/request-code`、`/api/auth/verify`、`/api/auth/logout`、`/api/me`、`/api/sync` 與寄信（Resend／Brevo）程式；新增 `POST /api/admin/logout`（後台登出改用）；`/api/health` 移除 `features.emailLogin`；只供登入用的 helper（`normalizeEmail`、`randomCode`、`emailHint`）一併刪除。
  - `wrangler.jsonc` 移除 `vars.MAIL_FROM`。
  - `src/i18n/ui.ts` 四語各移除 25 個登入／同步相關 key（`account*`、`navAccount`、`toastUnauthorized`、`toastSyncFailed`、`toastRateLimited`），並改寫 `privacyLead`、`mirrorReadOnly`。
  - `src/pages/sitemap.xml.ts` 移除 `account/`。
  - `src/data/privacy.ts` 四語改寫：沒有讀者帳號；唯一 Cookie 是站長後台 `bs_session`；移除 Resend 與驗證碼說明。
  - `src/pages/admin.astro` 登出改打 `/api/admin/logout`；鏡像提示移除「登入、同步」字眼；刪除 account 頁專用 CSS（保留 admin 用的 `.account-field`／`.account-actions`／`.account-muted`）。
  - `scripts/test-worker.mjs`：移除 4 個登入／寄信測試與 Resend／Brevo mock；以直接寫入 users／sessions 的 helper 改寫 admin users／audit 測試；新增「已移除端點回 404」測試；共 7 tests。
  - D1 舊表 `otp_codes`、`user_data`、`signup_events` 已無程式使用（保留作歷史資料，未 DROP）。
- **移除列印樣式**：`src/styles/global.css` 刪除整個 `@media print` 區塊。
- **Service Worker 快取修正**：`public/sw.js` `CACHE` 由 `bitstudy-v1` → `bitstudy-v2`；cache-first 只限 content-hash 的 `/_astro/`；`covers/`、`icons/`、`favicon.svg`、`manifest.webmanifest` 改為 network-first（舊快取會在 activate 時刪除）。
- **更新日誌**：`src/data/changelog.ts` 補 v3.8.1、新增 v3.9（四語）。
- **文件**：`HANDOFF.md`、`NEXT-STEPS-zh-TW.md`、`AGENTS.md`、`README.md`、`docs/feature-backlog.md`、`docs/roadmap.md`、本節。
- **驗證**：`npm run validate`、`npm run build` = **182 頁**（少 4 個 account 頁）、check-links 6559、check-a11y 0 警、`npm run test:worker` 7/7。


---

## 23. v3.10：404 頁、分享預覽圖、本節連結、LICENSE（2026-12-16）

- 新增 `src/pages/404.astro`（自訂 404：回首頁／書庫目錄／站內搜尋／其他語言連結）＋ `wrangler.jsonc` `assets.not_found_handling: "404-page"`。
- `BaseLayout.astro`：`og:url`、`og:site_name`、`og:locale`（＋alternate）、`og:image`、Twitter card；`public/og-image.png`（1200×630，由首頁預覽截圖裁切）。
- 章節標題（`.prose h2[id]`、`h3[id]`）由全站 script 加「#」按鈕，複製本節連結並 toast；新 i18n key `copySectionLink`／`copiedSectionLink`（四語）。
- 新增 `LICENSE`（程式碼 MIT、教材內容 CC BY-SA 4.0）。
- `src/data/changelog.ts` 加 v3.10；`npm run build` = **183 頁**（含 `404.html`）；check-links 6585、a11y 0 警、test:worker 7/7。

---

## 24. v3.11：新書《Python 專案實戰：自動化、資料與 API》（2026-12-16）

- 新增 `content/books/python-projects/{zh-hant,zh-hans,en,ja}/`：`book.md` ＋ 10 章 × 4 語（40 章節檔）。等級 L2–L3、240 分鐘、`prereq: [python-intro]`、`cover: /covers/python-projects.svg`。
- 章節（四語檔名一致）：`01-project-setup`、`02-files-automation`、`03-csv-excel`、`04-text-pdf-regex`、`05-web-api`、`06-web-scraping`、`07-email-scheduling`、`08-cli-tools`、`09-gui-testing`、`10-capstone-pipeline`。
- 每章 4 節、每節 2 個例題＋小測 3 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤；四語結構一致（validate-content／validate-translations 通過）。
- `public/covers/python-projects.svg`（新封面）；`src/data/paths.ts` 的「後端與資料庫」路徑加入 `python-projects` 作為第 3 步。
- `src/data/changelog.ts` 加 v3.11；`docs/book-plan.md`、`docs/learning-map.md`、`docs/next-book-plan.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- `scripts/check-links.mjs`：掃描 href 前先去掉 `<pre>`／`<code>` 區塊，避免把程式碼範例裡的 `href="…"` 當成壞連結。
- 驗證：`npm run build` = **227 頁**（183 + 40 章 + 4 書本頁）、check-links 8885、check-a11y 0 警、test:worker 7/7、validate 通過。


---

## 25. v3.12：入門與進階每章加實用小技巧（2026-12-16）

- 使用者要求：「在入門和進階的階段可以多一些小技巧，實用的（例如 `print(f"{a}a")` 這類），讓新手掌握另一種方法」。
- 《Python 入門》與《Python 進階》的 20 章，**每章各加一個 `:::tip[💡 小技巧]`**（放在該章 `:::exam` 之前、四語同步）：`map(int, input().split())`、`+=` 簡寫、連鎖比較、`for ... else`、`divmod`、`extend`、`import ... as`、`json.load(f)`、`except (A, B)`、`@functools.total_ordering`、生成器表達式、`dataclasses.asdict()` / `replace()`、`pytest.approx`、`__slots__` 與 `sys.getsizeof`、`Future.result()`、`asyncio.create_task()`、`collections.deque`、`match / case` 結構化比對、`__main__.py`。
- `src/data/changelog.ts` 加 v3.12；`HANDOFF.md` 同步。
- 驗證：`validate-content`／`validate-translations` 通過（四語 callout 數量一致）、build、check-links、check-a11y、test:worker 通過。

## 26. v3.13：讀者「建議修改」→ 自動開 GitHub Pull Request（2026-12-16）

實作 §3.3／§5.6 的核心特色（原本列在「尚未實作」）。

- **Worker 0.8.0**（`worker/index.js`）：
  - `GET /api/suggest/source?chapter=/<lang>/books/<book>/<chapter>/`：以 GitHub Contents API 讀取 `content/books/<book>/<locale>/<chapter>.md`（含 sha），供閱讀頁編輯器載入原文。
  - `POST /api/suggest`：驗證章節路徑、內容大小（≤60000 字元）、修改說明（5–2000 字）、暱稱（≤40 字）、`baseSha`（原文已被更新回 409 `outdated`）、內容有變更（否則 `no_change`）；限流每 IP 每日 5 件＋全站每日 30 件（D1 `proposals`）；用 GitHub API 建 `suggestion/<8 hex>` 分支 → PUT 修改後 Markdown → 開 Pull Request（標題 `[建議修改] <書名>／<章節> — <暱稱>`，內文含頁面網址、修改說明、暱稱；標籤 `suggestion` 盡力而為）；D1 記錄提案。
  - `GET /api/suggest/mine?ids=…`：用 GitHub API 刷新提案狀態（open／merged／closed），回傳給「我的修改建議」。
  - `GET /api/admin/proposals`／`POST /api/admin/proposal-action`：列出 D1 待審提案＋GitHub diff patch（順便把在 GitHub 網頁已合併／關閉的同步回 D1）；合併用 squash merge、關閉可附留言；寫 `audit_log`（`proposal.merge`／`proposal.close`）。
  - `/api/health` → `version: '0.8.0'`、`features.suggestPr`（是否已設 `GITHUB_TOKEN`）。
  - 設定：Worker secret `GITHUB_TOKEN`（contents:write＋pull_requests:write；classic token `public_repo` 亦可）；`wrangler.jsonc` vars `GITHUB_REPO`、`GITHUB_BRANCH`。
  - 新 migration `migrations/0006_proposals.sql`（`proposals` 表）＋ `0001_init.sql` 同步加入。
- **閱讀頁**（`src/pages/[lang]/books/[book]/[chapter].astro`）：章節頁「建議修改」按鈕改開新的 `<dialog>`（`data-suggest-dialog`）：載入原文 → textarea 編輯 → `<details>` 行級 diff（LCS，附 +N −M）→ 暱稱＋修改說明 → 送出 → 顯示 PR 連結；localStorage `bitstudy:proposals` 記 PR 編號並顯示狀態。樣式加在 `src/styles/global.css`。
- **站長後台**（`src/pages/admin.astro`）：新增「修改建議（GitHub Pull Request）」卡片（待審清單、diff 上色、合併並上線／關閉不採用＋留言 dialog）與「待審修改建議」統計卡；操作紀錄可顯示 `proposal.merge`／`proposal.close`。
- **i18n**：`src/i18n/ui.ts` 新增 29 個 `suggest*` key × 4 語；隱私權政策四語補「建議修改（Pull Request）」資料說明；changelog v3.13。
- **測試**：`scripts/test-worker.mjs` 加 5 個測試（共 12/12，mock GitHub API）：source、建分支／commit／PR、限流與 mine 狀態、admin 列表＋合併／關閉＋審計＋非站長 403、GitHub 側狀態同步；另以 Playwright + 本機 mock server 做 E2E（對話框載入／diff／送出／我的提案；admin 登入／合併／關閉）全通過。
- 驗證：validate 通過、build 227 頁、check-links 8886、check-a11y 0 警、test:worker 12/12。


---

## 27. v3.14：新書《電腦的第一堂課：從開機到上網》（2026-12-16）

- 使用者選擇寫《電腦的第一堂課》（`docs/book-plan.md` 備選方向 A，方向 1「數位入門與電腦素養」第一本）。
- 新增 `content/books/first-computer-lesson/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L1、200 分鐘、`track: basics`、`type: literacy`、`prereq: []`、`cover: /covers/first-computer-lesson.svg`。封面新增 `public/covers/first-computer-lesson.svg`。
- 章節（四語檔名一致）：`01-meet-the-computer`、`02-power-on-desktop`、`03-mouse-keyboard`、`04-windows-apps`、`05-files-folders`、`06-install-apps`、`07-internet-browser`、`08-accounts-passwords`、`09-cloud-backup`、`10-digital-safety-help`。
- 每章 4 節、每節 2 個例題＋小測 3 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）。
- `src/data/paths.ts`「電腦新手 14 天」第 1 步加上 `book: 'first-computer-lesson'`；`changelog.ts` 加 v3.14；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：`npm run build` = **271 頁**（227 + 40 章 + 4 書本頁）、check-links 11206、check-a11y 0 警、test:worker 12/12、validate 通過。

---

## 28. v3.15：測驗獨立成章節測驗頁＋書本測驗總覽；每題解析答完才顯示（2026-12-16）

- 使用者指示：「全部測試單獨拿出來，用戶可專心看書」＋「加解釋，答完才顯示」。經 AskUserQuestion 定案：章節測驗頁＋書本測驗總覽；閱讀頁完全移除測驗、章尾放入口卡；一頁到底作答。
- `src/lib/quiz.ts`（新）：`parseQuizBlocks`（掃章節 Markdown 頂層 `:::quiz`／`:::exam`，略過 code fence）、`countQuizQuestions`（每組連續 task list = 1 題）、`countExplainedQuestions`、`summarizeQuizzes`（不渲染，計數用）、`getChapterQuizzes`（渲染 HTML：unified＋remark-gfm＋remark-directive＋remarkCallouts＋remark-rehype＋rehype-stringify；程式碼區塊用 shiki `github-dark` 高亮）。
- `remark-callouts.mjs`：quiz/exam 內 blockquote → `<blockquote class="quiz-explain" hidden>`（每題解析）；新增 export `remarkStripQuizzes`（`astro.config.mjs` remarkPlugins：remarkGfm → remarkDirective → remarkStripQuizzes → remarkCallouts），章節閱讀頁不再輸出 quiz/exam。
- 閱讀頁 `[lang]/books/[book]/[chapter].astro`：章尾 `.chapter-quiz-card` 入口卡（小測數／大測數／題數＋`data-chapter-quiz="best"` 最佳成績＋「開始測驗」）；章首 `[data-chapter-quiz]` 改成連測驗頁（`[data-chapter-quiz-text]`，有 fallback 文字）；sidebar `.sidebar-quiz-link`；本頁目錄 `.page-toc__quiz`。
- 新頁 `[lang]/books/[book]/[chapter]/quiz.astro`：標題「第 N 章測驗」、chips 導覽（`[data-quiz-chip]`＋最佳分）、`.quiz-block` 一頁到底、頁首 `[data-quiz-total]` 最佳總分、footer 回章節／下一章測驗（最後一章 → 測驗總覽）。用 `<script id="bs-quiz-progress">`（同 key，不影響閱讀進度）。
- 新頁 `[lang]/books/[book]/quiz.astro`：書本測驗總覽（每章列 `data-quiz-row`：小測／大測／題數、最佳分、進度條；`data-quiz-overview-done`／`data-quiz-overview-total`）；書本頁 `book-actions` 加「測驗總覽」按鈕。
- `BaseLayout.astro` script：`initQuizzes()` 增加 `explainEls`（`ul` 之後到下一個 `ul` 之間的 `.quiz-explain`）；按「核對答案」只顯示已作答題目的解析，`clearMarks()`（重新作答／改選項）收起；`refreshQuizUI()` 更新 chips、測驗頁總分、總覽、入口卡；`updateChapterQuizSummary()` 支援多個 `[data-chapter-quiz]`（`data-chapter-quiz="best"` 用 `quizBest`）；`readProgressMeta()` 讀 `#bs-progress` 或 `#bs-quiz-progress`。進度鍵值不變（`bitstudy:quiz-results` 的 `<lang>/<book>/<chapter>#<boxIndex>`、`bitstudy:progress[…] .quizzes`）。
- i18n：新增 `quizEntryTitle`、`quizStart`、`quizEntryMeta`、`quizHeading`、`quizBackToChapter`、`quizNextChapter`、`quizOverviewTitle`、`quizOverviewLead`、`quizOverviewSummary`、`quizEmpty`（×4 語）。
- 搜尋：`src/lib/search.ts` `parseChapter` 跳過 quiz/exam 區塊；`sitemap.xml.ts` 加入章節測驗頁與書本測驗總覽 URL；`changelog.ts` 加 v3.15；`global.css` 加 `.quiz-*`／`.chapter-quiz-card`／`.quiz-explain`／`.sidebar-quiz-link`／`.page-toc__quiz` 樣式；`package.json` 加 unified／remark-parse／remark-rehype／rehype-stringify／shiki 直接相依。
- 寫書格式：在該題選項之後空一行寫 `> 解析：…`（blockquote）；一個 blockquote 屬緊接前一題；四語都要有。現有 812 個 quiz/exam 區塊未有解析（待內容 AI 補）。
- 驗證：build **447 頁**（271＋160 章節測驗頁＋16 書本測驗總覽；不含同時段其他 session 未完成新書）、check-a11y 0 警、validate／check-code／test:worker 通過；Playwright：解析初始 hidden → 答 1 題按核對答案只有該題解析顯示 → 重新作答全部 hidden → chips 1/4、總分 1/26、閱讀頁入口卡與總覽顯示最佳分。

---

## 29. v3.16：新書《用試算表做資料分析》（2026-12-16）

- 使用者選擇寫《用試算表做資料分析》（`docs/book-plan.md` 方向 7「資料與資料庫」第 1 本、階段 1 入門主幹）。
- 新增 `content/books/spreadsheet-data-analysis/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L1、200 分鐘、`track: data`、`type: devdata`、`order: 5`、`prereq: []`、`cover: /covers/spreadsheet-data-analysis.svg`、`appliesTo: 'Microsoft Excel 365／Google 試算表'`。封面新增 `public/covers/spreadsheet-data-analysis.svg`。
- 章節（四語檔名一致）：`01-spreadsheet-basics`、`02-enter-format-data`、`03-formulas`、`04-functions-text-logic`、`05-lookup`、`06-clean-data`、`07-sort-filter`、`08-charts`、`09-pivot`、`10-analysis-project`。
- 每章 4 節、每節 2 個例題＋小測 3 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）；範例同時適用 Microsoft Excel 365 與 Google 試算表。
- `src/data/changelog.ts` 加 v3.16；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新；`src/data/paths.ts` 未改（目前沒有資料方向的學習路徑）。
- 驗證（乾淨基線＋本書）：validate／validate-translations／check-content／check-code 通過、`npm run build` = **535 頁**（447＋40 章節頁＋40 章節測驗頁＋4 書本頁＋4 書本測驗總覽）、check-links 19698 個連結通過、check-a11y 0 警、test:worker 12/12。

---

## 30. v3.17：新書《JavaScript 入門》（2026-12-16）

- 使用者選擇寫《JavaScript 入門》（`docs/book-plan.md` 方向 5「程式設計基礎」第 5 本、階段 1 入門主幹）。
- 新增 `content/books/javascript-intro/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L2、228 分鐘、`track: programming`、`type: language`、`order: 6`、`prereq: []`、`cover: /covers/javascript-intro.svg`、`appliesTo: 'ECMAScript 2023+（現代瀏覽器、Node.js 20+）'`。封面新增 `public/covers/javascript-intro.svg`。
- 章節（四語檔名一致）：`01-first-program`、`02-values-variables`、`03-operators-conditions`、`04-loops`、`05-functions`、`06-arrays`、`07-objects`、`08-strings-modules`、`09-dom-events`、`10-async-project`。
- 每章 4 節、每節 2 個以上例題＋小測 4 題、章末大測 12 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）。
- 每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…` blockquote，v3.15 格式）：每章 28 題（4 節小測各 4 題＋大測 12 題）× 10 章 × 4 語。
- `src/data/paths.ts`：「網頁前端工程師」學習路徑第 2 步「JavaScript 入門」接上 `book: 'javascript-intro'`。
- `src/data/changelog.ts` 加 v3.17；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：validate／validate-translations／check-content／check-code 通過、`npm run build` 通過、check-a11y 0 警；另以 `node --check` 檢查四語 229 個 js 程式碼區塊（除 2 個故意示範語法錯誤與 2 個雙檔範例，其餘全數通過）。

---

## 31. v3.18：新書《版本控制與 Git：從第一個 commit 到 GitHub 協作》（2026-12-16）

- 使用者指示寫《版本控制與 Git》（`docs/book-plan.md` 方向 5「程式設計基礎」第 6 本、階段 1 入門主幹），並指定：Git 可以使用終端機，但要說明終端機怎麼開（Windows／macOS／Linux 都教），以終端機指令為主、附註 VS Code 圖形介面。
- 新增 `content/books/git-version-control/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L2、240 分鐘、`track: programming`、`type: language`、`order: 8`、`prereq: []`、`cover: /covers/git-version-control.svg`、`appliesTo: 'Git 2.40+／GitHub'`。封面新增 `public/covers/git-version-control.svg`。
- 章節（四語檔名一致）：`01-why-version-control`、`02-first-repository`、`03-changes-restore-ignore`、`04-branching-merging`、`05-github-remote`、`06-collaboration-pr`、`07-stash-amend-rebase`、`08-tags-history-debug`、`09-hooks-ci-advanced`、`10-capstone-open-source`。
- 每章 4 節、每節 2 個例題（每章共 8 個）＋小測 4 題、章末大測 10–11 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）。
- 每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…` blockquote，v3.15 格式）：每章 26–27 題。
- 第 1 章 1-3 節專門教終端機（Windows 11 終端機、macOS Spotlight、Linux `Ctrl`+`Alt`+`T`；提示字元、複製貼上、`pwd`／`ls`／`cd`），1-4 節教安裝 Git 與 `git config` 第一次設定。
- `src/data/paths.ts`：「網頁前端工程師」學習路徑在第 2 步「JavaScript 入門」之後新增第 3 步「版本控制與 Git」，接上 `book: 'git-version-control'`。
- `src/data/changelog.ts` 加 v3.18；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證（乾淨基線＋本書）：validate／validate-translations／check-content／check-code 通過、`npm run build` = **711 頁**（623＋88：40 章節頁＋40 章節測驗頁＋4 書本頁＋4 書本測驗總覽）、check-links 27094 個連結通過、check-a11y 0 警；另在含同期未完成新書的工作樹 build 955 頁亦通過，該次的壞連結全來自同期未完成的 `sql-relational-databases`（本書 0 個）。

---

## 32. v3.21：新書《安全上網、密碼與防詐入門》；`extraTracks` 跨方向共用書（2026-12-16）

- 使用者選擇寫《安全上網、密碼與防詐入門》（`docs/book-plan.md` 方向 1「數位入門與電腦素養」第 2 本、方向 8「資訊安全與隱私」第 1 本，兩方向共用書；階段 1 入門主幹）。
- 新增 `content/books/internet-safety-basics/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L1、200 分鐘、`track: basics`、`extraTracks: [security]`、`type: literacy`、`order: 9`、`prereq: []`、`cover: /covers/internet-safety-basics.svg`、`appliesTo: '以 2026 年的瀏覽器、手機與常見網路服務為例'`。封面新增 `public/covers/internet-safety-basics.svg`。
- 章節（四語檔名一致）：`01-know-the-risks`、`02-passwords`、`03-password-manager-2fa`、`04-phishing`、`05-scams`、`06-malware`、`07-privacy`、`08-devices`、`09-when-hacked`、`10-habits`。
- 每章 4 節、每節 2 個例題（每章共 8 個）＋小測 3–4 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）。每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…` blockquote，v3.15 格式）。
- 跨方向共用書：`src/content.config.ts` 新增 `extraTracks: z.array(z.string()).default([])`；`src/pages/[lang]/tracks/[track].astro` 把 `track` 或 `extraTracks` 含該方向的書都列出來；`src/pages/[lang]/books/index.astro` 卡片加 `data-tracks`（以空白分隔），方向篩選改為比對這份清單；書庫卡片的主方向名稱仍顯示 `track`（`basics`）。
- `src/data/paths.ts`：「電腦新手 14 天」第 3 步「安全上網與防詐入門」接上 `book: 'internet-safety-basics'`；「資安入門到實務」第 1 步「密碼與帳號安全」亦接上本書。
- `src/data/changelog.ts` 加 v3.21；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：validate／validate-translations／check-content／check-code 通過、`npm run build` = **969 頁**（含同期未完成新書；本書 44 章節頁＋40 章節測驗頁＋4 書本測驗總覽）、check-a11y 0 警、check-links 的壞連結全部來自同期未完成的 `sql-relational-databases`（本書 0 個）。

---

## 33. v3.19：新書《SQL 與關聯式資料庫》（2026-12-16）

- 使用者選擇寫《SQL 與關聯式資料庫》（`docs/book-plan.md` 方向 7「資料與資料庫」第 2 本、階段 1 入門主幹）。
- 新增 `content/books/sql-relational-databases/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L2、220 分鐘、`track: data`、`type: devdata`、`order: 7`、`prereq: []`、`cover: /covers/sql-relational-databases.svg`、`appliesTo: 'SQLite 3.35+（主要）／MySQL 8／PostgreSQL 14+'`。封面新增 `public/covers/sql-relational-databases.svg`。
- 章節（四語檔名一致）：`01-database-basics`、`02-tables-and-data`、`03-filter-and-sort`、`04-functions-and-groups`、`05-joins`、`06-subqueries-views`、`07-modify-and-transactions`、`08-schema-design`、`09-indexes-performance-security`、`10-project-bookstore`。
- 每章 4 節、每節 2 個例題（每章共 8 個）＋小測 3–4 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）。每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…` blockquote，v3.15 格式）。
- 以 SQLite 為主要練習環境（各章標明 MySQL／PostgreSQL 差異）；第 2 章建好「書香書店」五張表（`categories`、`books`、`customers`、`orders`、`order_items`）的完整資料，之後每章沿用；全書 160 個 `sql` 程式碼區塊已用 sqlite3 逐章實際執行驗證通過。
- 第 10 章為專案實作：`v_order_totals` 檢視表＋六張報表（分類營收、會員消費排行、每月營收、從未售出的書、庫存警示、客單價）＋CSV 匯出與 Python `sqlite3` 串接。
- `src/data/paths.ts`：「後端與資料庫」學習路徑第 4 步「SQL 與關聯式資料庫」接上 `book: 'sql-relational-databases'`。
- `src/data/changelog.ts` 加 v3.23；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：validate／validate-translations／check-content（0 警告）／check-code 通過；`npm run build` = 975 頁（含同期其他新書），本書 88 頁（4 書本頁＋40 章節頁＋40 章節測驗頁＋4 書本測驗總覽）；check-links 37810 個連結通過；check-a11y 975 頁 0 警。

> 備註：多個 AI session 同時在同一工作目錄寫不同新書，commit 只挑本書檔案（其他 session 的未提交變更不一同提交）。

---

## 34. v3.24：新書《用 AI 工具提升工作效率》與《拆開一台電腦：零件總覽》（2026-12-17）

- 使用者指定同時寫兩本書：《用 AI 工具提升工作效率》`ai-tools-productivity`（`docs/book-plan.md` 方向 9「人工智慧與新科技」第 2 本）與《拆開一台電腦：零件總覽》`inside-a-pc`（方向 2「硬體與電腦組成」第 1 本）。
- 兩本書各 10 章 × 4 語（40 章節檔＋4 `book.md`），皆 L1、各 190 分鐘、每章 4 節、每節 2 例題＋3 題小測、章末大測 10 題、`:::try`／`:::challenge`／`:::key`；每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…`，v3.15 格式）。
- `ai-tools-productivity`：`track: ai`、`type: ai`、`level: 1`、`order: 11`、`cover: /covers/ai-tools-productivity.svg`、`appliesTo: '以 2025–2026 年的 AI 助理與辦公室工具為例'`。章節：`01-ai-tools-landscape`、`02-prompt-basics`、`03-summarize-documents`、`04-writing-email-reports`、`05-spreadsheets-formulas`、`06-presentations`、`07-images-design`、`08-meetings-notes`、`09-research-factcheck`、`10-workflow-safety`。
- `inside-a-pc`：`track: hardware`、`type: systems`、`level: 1`、`order: 12`、`cover: /covers/inside-a-pc.svg`、`appliesTo: '以 2025–2026 年的桌上型電腦與筆記型電腦為例'`。章節：`01-inside-a-computer`、`02-cpu`、`03-motherboard`、`04-memory`、`05-storage`、`06-gpu-display`、`07-power-case-cooling`、`08-ports-peripherals`、`09-laptop-phone`、`10-specs-buying`。
- 封面新增 `public/covers/ai-tools-productivity.svg`、`public/covers/inside-a-pc.svg`（600×800，與其他封面同一格式）。
- `src/data/paths.ts`：「AI 素養與應用」在「AI 是什麼」之後新增第 2 步「用 AI 工具提升工作效率」（其後步驟順延）；「硬體 DIY 玩家」第 1 步「拆開一台電腦：零件總覽」接上 `book: 'inside-a-pc'`。
- `src/data/changelog.ts` 加 v3.24（四語）；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 寫作方式：zh-hant 各章由 fork subagent 依相同規格並行撰寫；每章再由 fork subagent 翻譯成 zh-hans／en／ja（callout 標題、解析前綴依現有譯本慣例），`validate-translations.py` 驗收。
- 驗證：validate-content／validate-translations／check-content（12 本書、0 警告）／check-code 通過；`npm run build` = **1151 頁**（含兩書各 88 頁：4 書本頁＋40 章節頁＋40 章節測驗頁＋4 書本測驗總覽）；check-links 44778 個連結通過；check-a11y 1151 頁 0 警告。

---

## 35. v3.25：新書《什麼是網站：第一個 HTML/CSS 頁面》（2026-12-17）

- 使用者指定寫《什麼是網站：第一個 HTML/CSS 頁面》（`docs/book-plan.md` 方向 6「網頁與應用開發」前端第 1 本）。
- 新增 `content/books/what-is-a-website/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L1、200 分鐘、`track: web`、`type: devdata`、`order: 11`、`prereq: []`、`cover: /covers/what-is-a-website.svg`、`appliesTo: 'HTML5／CSS3（現代瀏覽器：Chrome、Edge、Firefox、Safari）'`。封面新增 `public/covers/what-is-a-website.svg`。
- 章節（四語檔名一致）：`01-what-is-a-website`、`02-first-html-page`、`03-text-and-lists`、`04-links-and-images`、`05-tables-and-semantic-tags`、`06-css-basics`、`07-box-model`、`08-layout-flexbox-grid`、`09-responsive-design`、`10-portfolio-project`。
- 每章 4 節、每節 2 個例題（每章共 8 個）＋小測 3 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）。每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…` blockquote，v3.15 格式）。
- 內容路線：網站與網頁 → 第一個 HTML 頁面（記事本、標籤／元素／屬性）→ 文字與清單 → 連結與圖片 → 表格與語意標籤 → CSS 入門（選擇器、顏色、層疊與繼承）→ 盒子模型 → Flexbox 與 Grid → 響應式設計（viewport、相對單位、media query）→ 實作專案：個人作品集首頁（完整 HTML／CSS 與手機版）。
- `src/data/paths.ts`：「網頁前端工程師」學習路徑第 1 步「第一個 HTML/CSS 頁面」接上 `book: 'what-is-a-website'`。
- `src/data/changelog.ts` 加 v3.25；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：validate／validate-translations（本書 0 錯）／check-content（本書 0 警告）／check-code 通過；`astro build` = **1239 頁**（含 v3.24 兩本新書的 1151 頁＋本書 88 頁：4 書本頁＋40 章節頁＋40 章節測驗頁＋4 書本測驗總覽）；check-links 48526 個連結通過；check-a11y 1239 頁 0 警。
- 修正過程：`04-links-and-images` 的 `summary` 含原樣 `<img>`（被輸出到 meta description，無障礙檢查判為缺 alt）→ 移除 summary 的角括號；`06-css-basics`、`10-portfolio-project` 行內程式碼含 `id="main"`／`id="about"` 字樣，被 a11y 檢查當成重複 id → 改寫句子；`04` 名詞卡的 `**`<img>`**` 會進 glossary 的 `data-search` 屬性（未跳脫）→ 名詞改寫成「圖片標籤」。

> 備註：多個 AI session 同時在同一工作目錄寫不同新書，commit 只挑本書檔案（其他 session 的未提交變更不一同提交）。本輪另一 session 已先推 `b742986`（v3.24，兩本書）；本 session 的改動在新 clone 上重做並接在其後（v3.25）。

---

## 36. v3.26：新書《加密與網路安全：對稱、非對稱、雜湊與 VPN》（2026-12-17）

- 使用者指示：同時由其他 session 撰寫的 5 本書中，由本 session 寫 2 本；本 session 選定《加密與網路安全》與《大型語言模型與生成式 AI》。
- 新增 `content/books/cryptography-network-security/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L2、230 分鐘、`track: security`、`type: security`、`order: 13`、`prereq: []`、`cover: /covers/cryptography-network-security.svg`、`appliesTo: '以 2026 年的 TLS 1.3、WPA3、WireGuard 與 OpenSSL 3 為例'`。
- 章節（四語檔名一致）：`01-why-encryption`、`02-symmetric-encryption`、`03-key-exchange`、`04-public-key-cryptography`、`05-hashing-passwords`、`06-signatures-certificates`、`07-tls-https`、`08-wifi-security`、`09-vpn-wireguard`、`10-crypto-in-practice`。
- 每章 4 節、每節 2 個例題＋小測 4 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）；每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…` blockquote，v3.15 格式）。
- `src/data/paths.ts`：「資安入門到實務」學習路徑第 2 步改為「加密與網路安全」並接上 `book: 'cryptography-network-security'`。
- `src/data/changelog.ts` 加 v3.26；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：validate-content／validate-translations／check-content／check-code 對本書均通過；`astro build` 通過（含同期書目 1449 頁）、check-a11y 0 警。

---

## 37. v3.27：新書《大型語言模型與生成式 AI》（2026-12-17）

- 新增 `content/books/llm-generative-ai/{zh-hant,zh-hans,en,ja}/`：`book.md`＋10 章 × 4 語（40 章節檔）。等級 L2、222 分鐘、`track: ai`、`type: ai`、`order: 11`、`prereq: [what-is-ai]`、`cover: /covers/llm-generative-ai.svg`、`appliesTo: '以 2025–2026 年的生成式 AI 工具與大型語言模型為例'`。
- 章節（四語檔名一致）：`01-what-are-llms`、`02-tokens-and-embeddings`、`03-transformer-attention`、`04-pretraining-alignment`、`05-prompt-engineering`、`06-rag-and-tools`、`07-image-generation`、`08-speech-video-multimodal`、`09-hallucinations-evaluation`、`10-safety-ai-ecosystem`。
- 每章 4 節、每節 2 個例題＋小測 3–4 題、章末大測 10 題、`:::try`／`:::challenge`／`:::key`、小技巧與常見錯誤（四語結構一致）；每題小測／大測都附解析（`> 解析：…`／`> Explanation: …`／`> 解説：…` blockquote，v3.15 格式）。
- `src/data/paths.ts`：「AI 素養與應用」學習路徑第 2 步接上 `book: 'llm-generative-ai'`。
- `src/data/changelog.ts` 加 v3.27；`public/covers/llm-generative-ai.svg` 封面新增；`docs/book-plan.md`、`docs/learning-map.md`、README、AGENTS、HANDOFF、NEXT-STEPS 更新。
- 驗證：validate／validate-translations／check-content／check-code 對本書通過；`astro build` = **1449 頁**（含同期書目）、check-a11y 0 警；check-links 57150 個連結，30 個壞連結全來自同期未完成的 `ai-productivity`（本書 0 個）。
