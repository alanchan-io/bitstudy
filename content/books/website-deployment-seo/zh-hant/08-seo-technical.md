---
title: '技術性 SEO：sitemap、robots 與結構化資料'
order: 8
level: 3
minutes: 24
summary: '正確產出 sitemap.xml 與 robots.txt，處理規範網址、多語言 hreflang 與 404，並加入 JSON-LD 與 Open Graph。'
---

:::note[📌 本章重點]
內容做好之後，技術設定決定搜尋引擎能不能順利讀懂你的網站。這些檔案通常只要建一次，卻能長期省下除錯時間。
:::

## 8-1 sitemap.xml 與 robots.txt

**sitemap.xml** 是站內重要網址的清冊，幫助爬蟲更快發現頁面（尤其深層或新發內容）：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/works/case-a/</loc>
    <lastmod>2026-12-26</lastmod>
  </url>
</urlset>
```

只列**回傳 200、規範（canonical）且允許索引**的網址；提交到 Search Console 並在 `robots.txt` 指路：`Sitemap: https://example.com/sitemap.xml`。

**robots.txt** 告訴爬蟲哪些路徑不該抓（如 `/admin/`、`/api/`），但它是「禮貌請求」，不是存取控制；機敏資料必須靠驗證與權限保護，不能只靠 robots.txt。

:::example[📝 例題 1：撰寫 robots.txt]
**題目：**一個網站有公開文章、`/admin/` 後臺與 `/api/feedback` 端點。寫出合適的 robots.txt。

**步驟：**

1. `User-agent: *` 允許抓取公開路徑。
2. `Disallow: /admin/`、`Disallow: /api/`。
3. 加上 `Sitemap: https://example.com/sitemap.xml`。

**解答：**

```text
User-agent: *
Disallow: /admin/
Disallow: /api/
Sitemap: https://example.com/sitemap.xml
```
:::

:::example[📝 例題 2：避免 sitemap 常見錯誤]
**題目：**有人把 301 轉址頁、404 頁與 `noindex` 頁全放進 sitemap.xml，會怎樣？

**步驟：**

1. 浪費爬取預算，並讓 Search Console 報出大量排除錯誤。
2. 可能讓爬蟲對哪些纔是正規頁感到混淆。
3. 只保留 200、canonical 且可索引的網址。

**解答：**sitemap 應由建置流程自動過濾，只含健康頁面。
:::

:::try[🧪 試試看]
為你的網站產生 `sitemap.xml` 與 `robots.txt`，提交 sitemap 到 Search Console 並觀察狀態。
:::

:::key[🔑 名詞卡]
**sitemap.xml**：列出網站可索引網址的 XML 檔案。**robots.txt**：給爬蟲的抓取規則檔案。**爬取預算**：搜尋引擎有限的抓取資源。
:::

:::quiz[🧠 小測 8-1]
**1. robots.txt 的 Disallow 是？**
- [ ] 存取控制（安全防護）
- [x] 給合規爬蟲的抓取建議，不是權限控管
- [ ] HTTPS 設定
- [ ] DNS 紀錄

> 解析：惡意爬蟲可忽略它，機敏路徑須靠驗證保護。

**2. sitemap.xml 應包含哪類網址？**
- [ ] 所有 404 頁
- [x] 200、正規且允許索引的頁面
- [ ] 管理員登入頁
- [ ] 301 轉址頁

> 解析：保持清單乾淨才能節省爬取預算。

**3. 在 robots.txt 指向 sitemap 的語句是？**
- [x] Sitemap: https://example.com/sitemap.xml
- [ ] MAP: ...
- [ ] INDEX: ...
- [ ] Allow: sitemap

> 解析：以 `Sitemap:` 提供絕對網址。
:::

## 8-2 規範網址、多語言 hreflang 與 404

**規範網址（canonical）**：當相似內容有多個 URL（含參數、http/https、www/非 www），用 `<link rel="canonical" href="https://example.com/...">` 指明代表頁，並以 301 統一對外網址。

**多語言 hreflang**：若同一頁有繁中／簡中／英文版本，互相標註讓搜尋引擎對正確語言的使用者顯示正確版本：

```html
<link rel="alternate" hreflang="zh-Hant" href="https://example.com/zh-hant/about/">
<link rel="alternate" hreflang="en" href="https://example.com/en/about/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/about/">
```

`hreflang` 必須**雙向對等**（A 指 B，B 也要指 A），且各版本互相標為自己的 canonical，避免被判定為重複內容。

**404 與 410**：不存在的頁面回傳 404（永久移除可用 410），千萬別全部回 200 的「找不到」軟404，否則搜尋引擎會誤以為都是有效頁面。

:::example[📝 例題 1：設計多語言 hreflang]
**題目：**一個頁面有 `/zh-hant/about/`、`/zh-hans/about/`、`/en/about/` 三語版本，如何標註？

**步驟：**

1. 三個頁面各自列出全部三個版本的 `hreflang` 連結（含自己）。
2. 語言碼用 BCP 47（如 `zh-Hant`、`zh-Hans`、`en`）。
3. 加 `x-default` 指向未匹配語言時的預設頁。

**解答：**三頁互相雙向標註，並各自把自身設為 canonical。
:::

:::example[📝 例題 2：診斷軟 404]
**題目：**輸入不存在的 `/no-such-page` 卻回傳 HTTP 200 且顯示『找不到頁面』。有什麼影響？

**步驟：**

1. 搜尋引擎可能把大量錯誤網址當成有效頁面收錄。
2. 浪費爬取預算並拉低整體品質訊號。
3. 應正確回傳 404 狀態碼，並在頁面提供回首頁與搜尋的連結。

**解答：**修正為真 404，並定期用爬取工具檢查。
:::

:::try[🧪 試試看]
檢查你網站不存在路徑的 HTTP 狀態碼是否為 404，並確認各語言頁面的 hreflang 與 canonical 是否雙向一致。
:::

:::key[🔑 名詞卡]
**規範網址**：代表一組相似頁面的首選 URL。**hreflang**：標註同一內容不同語言／地區版本的屬性。**軟 404**：回傳 200 卻顯示找不到內容的錯誤設定。
:::

:::quiz[🧠 小測 8-2]
**1. `rel="canonical"` 的作用是？**
- [ ] 強制 HTTPS
- [x] 指定相似／重複內容的代表性網址
- [ ] 設定 DNS
- [ ] 壓縮圖片

> 解析：把權重集中到首選 URL。

**2. hreflang 標註最重要的要求是？**
- [ ] 只標其中一頁
- [x] 相關語言版本間雙向對等且互指
- [ ] 隨意填寫
- [ ] 必須用 IP

> 解析：單向標註會被忽略。

**3. 不存在的頁面回傳 200＋『找不到』又稱？**
- [ ] 硬 404
- [x] 軟 404
- [ ] 301
- [ ] HSTS

> 解析：應改為真正的 404 狀態碼。
:::

## 8-3 JSON-LD 結構化資料與 Open Graph

**結構化資料（JSON-LD）**用標準詞彙（Schema.org）告訴搜尋引擎「這是一篇文章／一本書／常見問題」，有機會獲得豐富摘要（rich result）：

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Book",
  "name": "資料庫入門：表格、查詢與設計",
  "author": { "@type": "Person", "name": "Alan Chan" },
  "inLanguage": "zh-Hant"
}
</script>
```

**Open Graph（OG）** 則控制分享到社羣軟體時的標題、說明與縮圖：

```html
<meta property="og:title" content="資料庫入門：表格、查詢與設計">
<meta property="og:description" content="10 章循序學會資料庫設計">
<meta property="og:image" content="https://example.com/covers/db.png">
<meta property="og:type" content="article">
```

:::tip[💡 小技巧]
JSON-LD 內容必須與頁面上真實可見的內容一致；為了搶豐富摘要而標註不存在的資料，可能違反搜尋引擎規範。上線後用 Rich Results Test 驗證語法。
:::

:::example[📝 例題 1：為文章加入 Open Graph]
**題目：**一篇文章分享到社羣時只顯示網址、沒有縮圖。補上哪些 meta 標籤？

**步驟：**

1. `og:title`、`og:description`、`og:image`（絕對網址）。
2. `og:type=article`、`og:url`（正規網址）。
3. 確認圖片可被公開抓取且尺寸合宜（常見建議 1200×630）。

**解答：**補齊上述 OG 標籤並用社羣除錯工具驗證快取。
:::

:::example[📝 例題 2：新增 Book 結構化資料]
**題目：**一個電子書頁面想讓搜尋引擎理解書名、作者與語言，該如何做？

**步驟：**

1. 在 `<head>` 加入 `@type: Book` 的 JSON-LD。
2. 填入與頁面一致的 `name`、`author`、`inLanguage`。
3. 以 Rich Results Test 驗證無語法錯誤。

**解答：**如本節範例，使用 Schema.org 的 Book 類型。
:::

:::try[🧪 試試看]
替你網站的一篇文章補上 Open Graph 標籤與一組 JSON-LD，並用社羣分享除錯工具與 Rich Results Test 驗證。
:::

:::key[🔑 名詞卡]
**JSON-LD**：以 JSON 格式置於 `<script type="application/ld+json">` 的結構化資料。**Schema.org**：通用的結構化資料詞彙。**Open Graph**：控制社羣分享預覽卡的 meta 協定。
:::

:::quiz[🧠 小測 8-3]
**1. JSON-LD 通常放在頁面的哪裡？**
- [ ] CSS 檔
- [x] `<head>` 或 `<body>` 的 `<script type="application/ld+json">`
- [ ] robots.txt
- [ ] 圖片 ALT

> 解析：以 script 標籤嵌入，不影響視覺畫面。

**2. Open Graph 主要控制？**
- [ ] DNS 解析
- [x] 社羣分享時的標題、說明與縮圖
- [ ] TLS 版本
- [ ] 資料庫索引

> 解析：讓連結在訊息與社羣平臺呈現完整預覽。

**3. 結構化資料的內容應？**
- [x] 與頁面可見內容一致
- [ ] 盡量寫不存在的資訊以獲得摘要
- [ ] 放滿關鍵字
- [ ] 加密

> 解析：不一致可能違反規範並遭剔除。
:::

:::challenge[🔥 挑戰題]
為你的網站完成一份技術性 SEO 設定包：sitemap.xml、robots.txt、canonical、多語言 hreflang、404 處理、Open Graph 與至少一組 JSON-LD，並列出驗證工具與預期結果。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| Google Search Console | 提交 sitemap、看索引與錯誤 | 免費 | 必備 |
| Rich Results Test | 驗證 JSON-LD | 免費 | 結構化資料上線前 |
| Facebook Sharing Debugger | 檢查 Open Graph 預覽 | 免費 | 社羣分享驗收 |
| Screaming Frog | 抓全站檢查 canonical／404 | 免費額度 | 定期健檢 |
:::

:::exam[🏆 大測：第 8 章]
**1. sitemap.xml 主要功能是？**
- [ ] 加密網站
- [x] 幫助搜尋引擎發現頁面
- [ ] 設定 TLS
- [ ] 產生縮圖

> 解析：提供可索引網址清冊。

**2. robots.txt 能否保護 `/admin/` 不被入侵？**
- [ ] 可以，完全足夠
- [x] 不能，它只是給合規爬蟲的建議
- [ ] 只在 HTTPS 有效
- [ ] 只在手機有效

> 解析：存取控制必須靠驗證與授權。

**3. 規範連結 rel=canonical 用來？**
- [ ] 設定首頁
- [x] 處理重複／相似內容的首選網址
- [ ] 加快 CDN
- [ ] 設定 404

> 解析：集中權重並避免重複內容稀釋。

**4. 多語言 hreflang 應如何設定？**
- [ ] 只標一邊
- [x] 所有版本互相雙向標註
- [ ] 用 IP 判斷
- [ ] 放在 robots.txt

> 解析：單向會被視為無效。

**5. 『軟 404』是指？**
- [ ] 404 頁面設計很柔和
- [x] 回傳 200 卻顯示找不到內容
- [ ] 404 轉址到首頁
- [ ] 301 永久轉址

> 解析：應回傳真實 404 狀態碼。

**6. JSON-LD 使用的詞彙多來自？**
- [x] Schema.org
- [ ] CSS Variables
- [ ] DNS RFC
- [ ] Git

> 解析：Schema.org 是通用的結構化資料詞彙。

**7. Open Graph 的 `og:image` 建議使用？**
- [ ] 相對路徑
- [x] 可被公開存取的絕對網址
- [ ] 本機檔案路徑
- [ ] data URI

> 解析：社羣爬蟲需能從外部下載該圖片。

**8. 提交 sitemap 的常見平臺是？**
- [x] Google Search Console
- [ ] dig
- [ ] WHOIS
- [ ] SSL Labs

> 解析：Search Console 可查看收錄狀態與錯誤。

**9. 結構與資料標註與頁面內容不一致時，可能？**
- [ ] 加分
- [x] 被視為誤導而遭忽視或處罰
- [ ] 自動修正
- [ ] 加快 LCP

> 解析：應忠實反映可見內容。

**10. sitemap 中 `<lastmod>` 的意義是？**
- [x] 上次修改時間提示
- [ ] 到期時間
- [ ] TLS 有效期
- [ ] 快取秒數

> 解析：協助爬蟲判斷是否需要重新抓取，應填真實值。
:::
