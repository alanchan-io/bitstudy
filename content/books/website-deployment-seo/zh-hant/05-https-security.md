---
title: 'HTTPS 與網站安全標頭'
order: 5
level: 2
minutes: 22
summary: '啟用 TLS 憑證與自動續期、強制 HTTPS、處理混合內容，並補上 CSP 等關鍵安全標頭。'
---

:::note[📌 本章重點]
沒有 HTTPS，密碼與表單在網路上等於明信片；有了 HTTPS 卻缺少安全標頭，仍少了幾道重要護欄。
:::

## 5-1 TLS 憑證與自動續期

HTTPS 需要有效的 TLS 憑證證明網域身分。現代做法幾乎都由託管平臺或 Let's Encrypt 自動簽發與續期：

| 方式 | 適合 | 說明 |
| --- | --- | --- |
| 平臺託管憑證 | 靜態／平臺託管 | 綁定域名後自動核發與續期 |
| Let's Encrypt + Certbot | 自建 VPS | 免費、90 天有效期、cron 自動續期 |
| 付費商業憑證 | 特定企業需求 | 含驗證與保險，手續較多 |

:::warning[⚠️ 常見錯誤]
憑證過期是最常導致的線上故障之一。啟用自動續期後，仍要設定「到期前 30 天告警」並每季檢查一次，避免續期腳本靜默失敗。
:::

憑證應同時覆蓋 `example.com` 與 `www.example.com`（或設 SAN），並確認中繼憑證鏈完整。

:::example[📝 例題 1：選擇憑證方案]
**題目：**一個放在 Cloudflare Pages 的個人網站，需要自己用 Certbot 申請憑證嗎？

**步驟：**

1. 平臺已整合自動 TLS，綁定域名後會自動簽發與續期。
2. 自行管理反而多了一項可能出錯的排程。
3. 只需確認 HTTPS 生效並將 http 自動轉 https。

**解答：**不需要；使用平臺自動憑證，並定期驗證續期與到期日。
:::

:::example[📝 例題 2：VPS 自動續期]
**題目：**自建 Nginx 使用 Let's Encrypt 憑證，如何避免 90 天後過期？

**步驟：**

1. 安裝 Certbot 並設定 `certbot renew --dry-run` 驗證。
2. 確認 systemd timer 或 cron 定期執行，續期後觸發 Nginx reload。
3. 設到期日告警，避免續期靜默失敗。

**解答：**自動續期＋演練＋告警，三件都要。
:::

:::try[🧪 試試看]
用瀏覽器檢查你網站的憑證：發行者、涵蓋網域、到期日，並確認 `http://` 會自動轉到 `https://`。
:::

:::key[🔑 名詞卡]
**TLS 憑證**：證明網域身分並啟用加密的電子文件。**Let's Encrypt**：免費、自動化的憑證授權機構。**SAN**：憑證中列出的多個網域名稱。
:::

:::quiz[🧠 小測 5-1]
**1. Let's Encrypt 憑證典型有效期約為？**
- [x] 90 天
- [ ] 10 年
- [ ] 永久
- [ ] 1 天

> 解析：短效期設計需搭配自動續期。

**2. 自建 VPS 使用 Let's Encrypt 時，最重要的是？**
- [ ] 手動記得續期
- [x] 設定自動續期並定期驗證
- [ ] 關閉 HTTPS
- [ ] 只用 http

> 解析：自動化＋告警才能避免過期停擺。

**3. 憑證 SAN 欄位的功能是？**
- [ ] 存放密碼
- [x] 列出憑證適用的多個網域
- [ ] 設定 DNS TTL
- [ ] 壓縮圖片

> 解析：一張憑證可同時覆蓋根域名與 www。
:::

## 5-2 強制 HTTPS、HSTS 與混合內容

啟用憑證後，還要確保訪客**一定走加密連線**：

1. **HTTP → HTTPS 301 永久轉址**：在 CDN 或伺服器層設定。
2. **HSTS 標頭**：`Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`，告訴瀏覽器日後直接以 HTTPS 連線，抵抗降級攻擊。啟用 preload 前務必確認所有子網域都支援 HTTPS。
3. **清除混合內容**：HTTPS 頁面若載入 `http://` 的圖片、腳本或樣式，瀏覽器會封鎖或警告，且可能被中途竄改。

```html
<!-- 避免 -->
<img src="http://example.com/a.jpg">
<!-- 使用相對路徑或 https -->
<img src="/images/a.jpg">
```

:::example[📝 例題 1：修復混合內容]
**題目：**瀏覽器 DevTools 警告『Mixed Content：載入 http://cdn.old.com/lib.js』，如何修復？

**步驟：**

1. 把該資源改用 HTTPS 或下載到自己的網站以相對路徑提供。
2. 若舊 CDN 不支援 HTTPS，應更換供應商或移除該資源。
3. 在 `<script>` 中避免寫死 `http://`。

**解答：**全部資源改為 HTTPS／相對路徑，並在 DevTools 確認無警告。
:::

:::example[📝 例題 2：小心啟用 HSTS preload]
**題目：**站長把所有子網域加入 HSTS preload，但 `old.example.com` 仍只支援 HTTP。會發生什麼？

**步驟：**

1. 瀏覽器會強制對所有子網域使用 HTTPS。
2. `old.example.com` 將無法開啟，且使用者無法點『繼續前往』略過。
3. preload 移除需漫長的審核與快取更新，影響深遠。

**解答：**啟用 preload 前須先確認全部子網域皆支援 HTTPS，或先不使用 includeSubDomains。
:::

:::try[🧪 試試看]
用瀏覽器 DevTools 的 Console 與 Network 面板檢查網站是否有混合內容警告，並確認 HTTP 請求回傳 301 到 HTTPS。
:::

:::key[🔑 名詞卡]
**HSTS**：要求瀏覽器只用 HTTPS 連線的安全標頭。**混合內容**：HTTPS 頁面載入 HTTP 資源的情形。**301 轉址**：永久搬移的狀態碼，適合 HTTP→HTTPS。
:::

:::quiz[🧠 小測 5-2]
**1. HTTP 轉 HTTPS 應使用哪種狀態碼？**
- [ ] 302 暫時
- [x] 301 永久
- [ ] 404
- [ ] 500

> 解析：永久轉址讓搜尋引擎把權重集中到 HTTPS 版本。

**2. HSTS 的主要作用是？**
- [ ] 壓縮圖片
- [x] 要求瀏覽器僅以 HTTPS 連線，防降級攻擊
- [ ] 自動備份
- [ ] 加速 DNS

> 解析：避免首次連線被降級到明文 HTTP。

**3. HTTPS 頁面仍載入 `http://` 圖片會？**
- [ ] 正常顯示
- [x] 被視為混合內容而遭封鎖或警告
- [ ] 自動升級加密
- [ ] 增加 SEO 分數

> 解析：破壞頁面完整性和機密性，應改用 HTTPS。
:::

## 5-3 CSP、nosniff 與 Referrer-Policy

除了 HTTPS，再加幾行 HTTP 回應標頭，能顯著降低 XSS 與資訊外洩風險：

| 標頭 | 範例 |  purpose |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' https:` | 限制可載入的腳本、樣式與資源來源 |
| `X-Content-Type-Options` | `nosniff` | 禁止瀏覽器猜測檔案型別 |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | 跨站時只送來源，不帶完整路徑 |
| `X-Frame-Options` | `DENY` | 避免頁面被嵌進 iframe 做點擊劫持 |
| `Permissions-Policy` | `camera=(), microphone=()` | 停用用不到的瀏覽器權限 |

```http
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
```

:::tip[💡 小技巧]
CSP 先以 `Content-Security-Policy-Report-Only` 觀察違規報告，確認不誤擋合法資源，再正式啟用。若用 inline script，優先改成外部檔案或加上 nonce／hash，而不是草率開放 `'unsafe-inline'`。
:::

:::example[📝 例題 1：為靜態網站寫一組標頭]
**題目：**一個純靜態作品集（自己網域的 CSS／JS／圖片，無第三方腳本），建議哪些標頭？

**步驟：**

1. `Content-Security-Policy: default-src 'self'; object-src 'none'`。
2. `X-Content-Type-Options: nosniff`、`X-Frame-Options: DENY`。
3. `Referrer-Policy: strict-origin-when-cross-origin`。

**解答：**以上四項加上 HTTPS 與 HSTS，已涵蓋大多數基礎防護。
:::

:::example[📝 例題 2：逐步導入 CSP]
**題目：**直接上線嚴格 CSP 後，網站的某個嵌入地圖突然空白。該如何安全調整？

**步驟：**

1. 先用 Report-Only 模式收集被擋的資源清單。
2. 只為該地圖的合法來源加白名單（如 `frame-src https://maps.example`）。
3. 確認無誤後再正式啟用，避免整站開放 `'unsafe-inline'`。

**解答：**以 Report-Only → 精準白名單 → 正式啟用的方式迭代。
:::

:::try[🧪 試試看]
在託管平臺或 `_headers` 檔案加入上述安全標頭，並用 DevTools 或 `curl -I` 確認回應確實帶有這些標頭。
:::

:::key[🔑 名詞卡]
**CSP**：限制頁面可載入與執行資源的標頭，是防 XSS 的重要縱深。**nosniff**：停用 MIME 猜測。**Referrer-Policy**：控制跨站請求透露多少來源網址資訊。
:::

:::quiz[🧠 小測 5-3]
**1. `X-Content-Type-Options: nosniff` 的作用是？**
- [ ] 禁止快取
- [x] 不讓瀏覽器忽略宣告的 Content-Type 去猜測型別
- [ ] 強制 HTTPS
- [ ] 阻擋爬蟲

> 解析：降低上傳檔案被當成腳本執行的風險。

**2. CSP 最主要在防範？**
- [x] XSS 與未授權資源載入
- [ ] 硬碟老化
- [ ] DNS 過期
- [ ] 密碼太短

> 解析：白名單限制可執行腳本與資源來源。

**3. 導入 CSP 較穩健的步驟是？**
- [ ] 直接最嚴格上線
- [x] 先用 Report-Only 觀察，再精準調整並正式啟用
- [ ] 開放 unsafe-inline
- [ ] 不做任何測試

> 解析：可避免誤擋合法功能後又放寬過頭。
:::

:::challenge[🔥 挑戰題]
為你的網站設計一份完整的 HTTPS 與安全標頭設定：憑證來源與續期、HTTP→HTTPS 轉址、HSTS 策略、CSP 與其餘標頭，並寫出驗證指令。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| SSL Labs Server Test | 檢查 TLS 設定與等級 | 免費 | 上線後必測 |
| `curl -I` | 查看 HTTP 標頭 | 內建 | 快速驗證 |
| securityheaders.com | 評分安全標頭 | 免費 | 健檢與追蹤 |
| Certbot | Let's Encrypt 自動續期 | 免費 | 自建 VPS |
:::

:::exam[🏆 大測：第 5 章]
**1. TLS 憑證主要驗證的是？**
- [ ] 伺服器硬體型號
- [x] 網域身分並啟用加密通道
- [ ] 圖片解析度
- [ ] 程式碼行數

> 解析：避免連到冒名網站並保護傳輸內容。

**2. 混合內容指的是？**
- [ ] 不同字體混用
- [x] HTTPS 頁面載入 HTTP 資源
- [ ] HTML 與 CSS 混寫
- [ ] 多張圖片

> 解析：應全部改為 HTTPS 或相對路徑。

**3. HSTS preload 啟用前最應確認？**
- [x] 所有子網域皆支援 HTTPS
- [ ] 首頁有幾張圖
- [ ] 域名是否便宜
- [ ] 是否使用 CDN

> 解析：preload 生效後無法讓使用者略過，影響所有子網域。

**4. `X-Frame-Options: DENY` 防護的是？**
- [x] 點擊劫持（Clickjacking）
- [ ] SQL 注入
- [ ] 暴力破解
- [ ] DNS 劫持

> 解析：禁止自己的頁面被別站嵌進 iframe 誘騙點擊。

**5. `Referrer-Policy` 控制？**
- [x] 請求攜帶多少來源網址資訊
- [ ] 瀏覽器字體
- [ ] TLS 版本
- [ ] 快取時間

> 解析：避免完整路徑或參數經 Referer 外洩。

**6. Let's Encrypt 需要手動每年續期嗎？**
- [ ] 需要，且不能自動
- [x] 可透過 Certbot 等工具自動續期
- [ ] 永遠不用續
- [ ] 只能付費

> 解析：90 天有效期搭配自動化是標準做法。

**7. CSP 中的 `default-src 'self'` 意思是？**
- [ ] 允許任何來源
- [x] 預設只允許同源資源
- [ ] 關閉 JavaScript
- [ ] 只允許 HTTP

> 解析：以同源為預設白名單，必要時再逐項放開。

**8. HTTP 至 HTTPS 的 301 轉址應設在哪一層？**
- [ ] 只能在前端 JS
- [x] CDN 或伺服器層
- [ ] DNS TXT
- [ ] 瀏覽器書籤

> 解析：在邊緣／伺服器處理最可靠，連首次請求都受保護。

**9. 驗證安全標頭最直接的指令是？**
- [x] curl -I https://example.com
- [ ] ping example.com
- [ ] nslookup
- [ ] ipconfig

> 解析：`curl -I` 可查看回應標頭。

**10. 若 CSP 擋掉合法腳本，較好的處理是？**
- [ ] 直接關掉 CSP
- [x] 精準加入可信來源或 nonce，而非開放 unsafe-inline
- [ ] 全站改 http
- [ ] 刪掉網頁

> 解析：維持最小白名單才能保留防護效果。
:::
