---
title: '登入機制實務：Session、Cookie 與 OIDC'
order: 4
level: 3
minutes: 24
summary: '從密碼雜湊、Session 與 Cookie 屬性，到 OAuth 2.0／OIDC 授權碼流程，看懂登入背後的安全設計。'
---

:::note[📌 本章重點]
自己作網站時，『登入』看似只是比對帳密，實際上牽涉雜湊、Session、Cookie 與第三方授權。本章帶你避開最常見的設計錯誤。
:::

## 4-1 密碼登入背後：雜湊、加鹽與 Session

**絕對不要明文儲存密碼**。正確做法是用專為密碼設計的慢雜湊函式（Argon2id、bcrypt、scrypt）加上每筆隨機**鹽（salt）**：

```text
註冊：password + 隨機 salt → Argon2id → 存入 「演算法參數 + salt + hash」
登入：輸入密碼 + 取出的 salt → 同上運算 → 常數時間比對 hash
```

慢雜湊故意耗時，讓離線暴力破解成本極高；一般用途的 SHA-256 太快，不適合直接存密碼。

登入成功後，伺服器建立 **Session**（工作階段），把 `session_id` 透過 Cookie 交給瀏覽器；後續請求只要帶著這張「入場憑證」，不必每次重送密碼。

:::example[📝 例題 1：為什麼不能用 SHA-256 直接存密碼]
**題目：**有人用 `sha256(password)` 存密碼，覺得「不可逆就安全」。哪裡有問題？

**步驟：**

1. SHA-256 是為速度設計，GPU 每秒可算數十億次。
2. 相同密碼產生相同雜湊，外洩時一次彩虹表／字典即可批量命中。
3. 改用 Argon2id／bcrypt 並為每筆加隨機鹽，大幅提高破解成本。

**解答：**需要「慢且加鹽」的密碼 雜湊，而非快速通用雜湊。
:::

:::example[📝 例題 2：Session 與 Token 的基本差異]
**題目：**說明『Session ID 存於伺服器』與『Cookie 內放簽章 Token』的取捨。

**步驟：**

1. Session：伺服器可隨時吊銷，需儲存與查詢狀態。
2. 簽章 Token（如 JWT）：無狀態、易水平擴展，但吊銷較麻煩，且誤存敏感資料會被解碼讀出。
3. 兩者都必須透過 HTTPS 傳輸並妥善設定 Cookie 屬性。

**解答：**重視即時吊銷選 Session；重視無狀態擴展可選短效 Token，但須謹慎管理。
:::

:::try[🧪 試試看]
查閱你使用的框架（Django／Flask／Express／Spring）預設的密碼雜湊演算法，並確認是否使用 Argon2id 或 bcrypt。
:::

:::key[🔑 名詞卡]
**雜湊（hashing）**：單向轉換，無法還原原文。**鹽（salt）**：每筆密碼專屬的隨機值，防止相同密碼產生相同雜湊。**Session**：伺服器用來記住登入狀態的機制。
:::

:::quiz[🧠 小測 4-1]
**1. 儲存使用者密碼最合適的演算法是？**
- [ ] MD5
- [ ] SHA-256
- [x] Argon2id／bcrypt
- [ ] Base64

> 解析：密碼雜湊需慢且加鹽，Argon2id 與 bcrypt 專為此設計。

**2. 加鹽的主要目的是？**
- [ ] 讓密碼變短
- [x] 讓相同密碼產生不同雜湊，抵抗預先計算表
- [ ] 取代 HTTPS
- [ ] 自動登入

> 解析：每筆隨機鹽使彩虹表失效。

**3. 登入成功後，Session ID 通常透過什麼交給瀏覽器？**
- [x] Cookie
- [ ] 圖片 URL
- [ ] DNS 紀錄
- [ ] HTML 註解

> 解析：以 Cookie 攜帶 Session ID，並應設 HttpOnly／Secure／SameSite。
:::

## 4-2 Cookie 屬性：HttpOnly、Secure、SameSite

一顆看似簡單的 Cookie，三個屬性決定它會不會被偷走或濫用：

| 屬性 | 作用 | 不設的風險 |
| --- | --- | --- |
| `HttpOnly` | 禁止 JavaScript 讀取 | XSS 可直接 `document.cookie` 偷 Session |
| `Secure` | 僅透過 HTTPS 傳送 | 明文 HTTP 可能被中間人攔截 |
| `SameSite=Lax/Strict` | 限制跨站請求帶 Cookie | 助長 CSRF 跨站偽造請求 |
| `Max-Age`／`Expires` | 設定效期 | 永不過期的憑證一旦外洩危害持久 |

```http
Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400
```

:::warning[⚠️ 常見錯誤]
把 Session Token 放進 `localStorage`：任何 XSS 都能直接讀走，且不像 HttpOnly Cookie 能被瀏覽器保護。若必須在前端保存短效 Token，也應瞭解其 XSS 風險並嚴格控管。
:::

:::example[📝 例題 1：逐項檢查 Cookie]
**題目：**`Set-Cookie: sid=xyz; Path=/` 缺少哪些重要屬性？各有什麼風險？

**步驟：**

1. 缺 `HttpOnly`：XSS 可偷走 sid。
2. 缺 `Secure`：可能經 HTTP 明文傳送。
3. 缺 `SameSite`：跨站表單可能自動帶上 sid 觸發 CSRF。

**解答：**應補上 `HttpOnly; Secure; SameSite=Lax`（或依需求 Strict）與合理 `Max-Age`。
:::

:::example[📝 例題 2：Selecting SameSite 等級]
**題目：**一個內部後臺幾乎不需要 From 外部網站跳轉登入，該選 `Lax` 還是 `Strict`？

**步驟：**

1. `Strict` 在任何跨站導覽都不帶 Cookie，抗 CSRF 最強。
2. 但從外部連結點回來時會顯得已登出，影響體驗。
3. 若必須兼顧外部連結，選 `Lax` 並搭配 CSRF Token 防護。

**解答：**內部後臺可選 `Strict`；需兼顧外部連結者選 `Lax`＋CSRF Token。
:::

:::try[🧪 試試看]
用瀏覽器開發者工具檢查一個你常登入網站的 Session Cookie，看看是否具備 HttpOnly、Secure、SameSite 與合理效期。
:::

:::key[🔑 名詞卡]
**HttpOnly**：禁止前端腳本讀取 Cookie。**Secure**：限定 HTTPS。**SameSite**：限制跨站請求是否附帶 Cookie，用以緩解 CSRF。
:::

:::quiz[🧠 小測 4-2]
**1. 哪個 Cookie 屬性可防止 JavaScript 讀取 Session ID？**
- [ ] Secure
- [x] HttpOnly
- [ ] SameSite
- [ ] Path

> 解析：`HttpOnly` 讓 `document.cookie` 看不到該 Cookie。

**2. `Secure` 屬性的意義是？**
- [ ] 只能由管理員讀取
- [x] 只透過 HTTPS 傳送
- [ ] 永不過期
- [ ] 禁止跨站

> 解析：避免 Session 在明文 HTTP 中被攔截。

**3. 把 Session Token 存在 localStorage 的主要風險是？**
- [ ] 容量太小
- [x] XSS 可直接竊取
- [ ] 不能設中文
- [ ] 瀏覽器不支援

> 解析：localStorage 對所有同源 JavaScript 可讀，缺乏 HttpOnly 保護。
:::

## 4-3 OAuth 2.0／OIDC 與授權碼流程

**OAuth 2.0** 是「授權」框架：讓使用者授權甲 App 去存取乙服務的有限資源，**不必把乙服務的密碼交給甲 App**。**OpenID Connect（OIDC）** 則在 OAuth 之上加入「身分驗證」，回傳 `id_token` 讓 App 知道使用者是誰。

最安全的常見流程是 **Authorization Code + PKCE**：

```text
1. App 產生 code_verifier，算出 code_challenge
2. 導向授權伺服器（帶 client_id、redirect_uri、scope、code_challenge）
3. 使用者登入並同意授權 → 回傳一次性 authorization code
4. App 後端用它 + code_verifier 換取 access_token（與 id_token）
5. 用 access_token 依 scope 存取 API
```

**PKCE** 防止授權碼被攔截後冒用；`redirect_uri` 必須在伺服器端白名單驗證，避免授權碼被導到攻擊者網站；`scope` 應遵守最小權限，只要求真正需要的範圍。

:::example[📝 例題 1：審查 OAuth 授權畫面]
**題目：**一個筆記 App 請求「讀取所有 Gmail 郵件與可代表你寄信」權限，但功能只是同步附件。有什麼問題？

**步驟：**

1. 請求的 `scope` 遠大於功能所需，違反最小權限。
2. 一旦 App 被攻陷，攻擊者能讀取私密郵件並冒名寄信。
3. 應選擇只讀附件或改用檔案上傳，並定期體檢已授權 App。

**解答：**拒絕過寬 scope，改要求最小必要權限。
:::

:::example[📝 例題 2：為什麼需要 PKCE]
**題目：**手機 App 用implicit flow 直接把 access_token 放回 redirect URL，有什麼風險？

**步驟：**

1. Token 出現在 URL、瀏覽器紀錄與 Referer 中，易外洩。
2. 授權碼或 Token 可能被同裝置惡意 App 攔截。
3. 改用 Authorization Code + PKCE，讓兌換需要只有 App 知道的 code_verifier。

**解答：**PKCE 確保即使授權碼被攔截也無法兌換成 Token。
:::

:::try[🧪 試試看]
到常用雲端帳號的「第三方授權」頁面，逐一檢查並撤銷不再使用或權限過寬的 App。
:::

:::key[🔑 名詞卡]
**OAuth 2.0**：委派 授權框架，不必分享密碼。**OIDC**：建立在 OAuth 上的身分層，提供 `id_token`。**PKCE**：Proof Key for Code Exchange，保護授權碼流程。**scope**：授權範圍，應最小化。
:::

:::quiz[🧠 小測 4-3]
**1. OAuth 2.0 主要解決什麼問題？**
- [ ] 加密硬碟
- [x] 讓第三方在不出借密碼的情況下取得有限授權
- [ ] 加速 DNS
- [ ] 壓縮圖片

> 解析：以授權碼與 Token 取代直接分享密碼。

**2. OIDC 相較 OAuth 2.0 多了什麼？**
- [x] 身分驗證與 id_token
- [ ] 更快網路
- [ ] 自動備份
- [ ] 檔案壓縮

> 解析：OIDC 補上『使用者是誰』的標準化身分資訊。

**3. PKCE 主要防護哪一類風險？**
- [x] 授權碼被攔截後遭冒用兌換 Token
- [ ] 螢幕反光
- [ ] 硬碟老化
- [ ] 字型缺失

> 解析：兌換時需額外提供 code_verifier，使攔截到的授權碼失效。
:::

:::challenge[🔥 挑戰題]
為一個新網站設計登入與第三方登入架構：說明密碼雜湊選擇、Session Cookie 設定、為何不用 localStorage 存 Token、如何導入 OAuth/OIDC 與 PKCE，以及登出時如何吊銷 Session。
:::

:::info[🧰 工具推薦]
| 工具 | 用途 | 免費／付費 | 怎麼選 |
| --- | --- | --- | --- |
| OWASP Cheat Sheet Series | 查驗證與 Session 最佳實務 | 免費 | 開發前必讀 |
| jwt.io | 檢視 JWT 內容（勿貼真實 Token） | 免費 | 除錯與教學 |
| OAuth 2.0 Playground | 互動測試授權流程 | 免費 | 理解 pkce／scope |
| Argon2 / bcrypt 函式庫 | 密碼雜湊 | 開源 | 依語言挑選維護版 |
:::

:::exam[🏆 大測：第 4 章]
**1. 哪個密碼雜湊最適合新系統？**
- [ ] MD5
- [ ] SHA-1
- [x] Argon2id
- [ ] CRC32

> 解析：Argon2id 為現代密碼雜湊推薦，具抗 GPU 與側信道設計。

**2. Session Cookie 建議同時具備哪些屬性？**
- [x] HttpOnly 與 Secure 與 SameSite
- [ ] 僅 Path=/
- [ ] 可讀取與不過期
- [ ] 不加任何屬性

> 解析：三項分別防 XSS 竊取、明文攔截與 CSRF。

**3. 把 JWT 存在 localStorage 的主要顧慮是？**
- [ ] 大小限制 10 bytes
- [x] XSS 可直接竊取且不易即刻吊銷
- [ ] 不能用 HTTPS
- [ ] 不支援 JSON

> 解析：應優先考量 HttpOnly Cookie 或短效 Token 搭配嚴格 CSP。

**4. OAuth 2.0 的 access_token 主要用途是？**
- [ ] 更換密碼
- [x] 依授權範圍存取 API 資源
- [ ] 加密硬碟
- [ ] 設定 DNS

> 解析：Access token 是存取資源的憑證，應設短效期與最小 scope。

**5. OIDC 的 id_token 用來？**
- [x] 證明使用者身分
- [ ] 壓縮圖片
- [ ] 建立索引
- [ ] 備份資料庫

> 解析：id_token 是包含身分宣告的 signed JWT。

**6. Authorization Code + PKCE 適合哪些客戶端？**
- [ ] 僅伺服器網頁
- [ ] 僅原生 App
- [x] 網頁、SPA 與手機 App 皆適用
- [ ] 完全不需要

> 解析：PKCE 已是現代 OAuth 最佳實務，適用各類客戶端。

**7. 驗證 OAuth redirect_uri 的時候，應？**
- [ ] 接受任意網址
- [x] 嚴格比對預設白名單
- [ ] 只比對網域名稱前綴
- [ ] 交給使用者決定

> 解析：精確比對可避免授權碼被重新導向攻擊者。

**8. Session 登出時，伺服器端應做什麼才真正生效？**
- [ ] 只清除前端 Cookie
- [x] 同時作廢伺服器端 Session 紀錄
- [ ] 換個密碼
- [ ] 重新整理頁面

> 解析：只刪用戶端 Cookie，若憑證外洩仍可繼續使用。

**9. 為什麼『慢』對密碼雜湊是優點？**
- [ ] 拖慢正常登入
- [x] 提高離線暴力破解成本
- [ ] 省電
- [ ] 讓介面更流暢

> 解析：故意的成本讓外洩後的猜測攻擊不具經濟效益。

**10. request 最 Habib 的 scope 原則是？**
- [ ] 全部授權最省事
- [x] 只要求完成功能所需的最小權限
- [ ] 越多越安全
- [ ] 不用檢查

> 解析：最小權限限制憑證外洩時的損害範圍。
:::
