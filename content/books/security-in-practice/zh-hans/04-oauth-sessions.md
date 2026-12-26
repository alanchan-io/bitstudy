---
title: '登录机制实务：Session、Cookie 与 OIDC'
order: 4
level: 3
minutes: 24
summary: '从密码杂凑、Session 与 Cookie 属性，到 OAuth 2.0／OIDC 授权码流程，看懂登录背后的安全设计。'
---

:::note[📌 本章重点]
自己作网站时，『登录』看似只是比对帐密，实际上牵涉杂凑、Session、Cookie 与第三方授权。本章带你避开最常见的设计错误。
:::

## 4-1 密码登录背后：杂凑、加盐与 Session

**绝对不要明文储存密码**。正确做法是用专为密码设计的慢杂凑函式（Argon2id、bcrypt、scrypt）加上每笔随机**盐（salt）**：

```text
註冊：password + 隨機 salt → Argon2id → 存入 「演算法參數 + salt + hash」
登入：輸入密碼 + 取出的 salt → 同上運算 → 常數時間比對 hash
```

慢杂凑故意耗时，让离线暴力破解成本极高；一般用途的 SHA-256 太快，不适合直接存密码。

登录成功后，服务器建立**Session **（工作阶段），把 `session_id` 透过 Cookie 交给浏览器；后续请求只要带着这张「入场凭证」，不必每次重送密码。

:::example[📝 例题 1：为什么不能用 SHA-256 直接存密码]
**题目：**有人用 `sha256(password)` 存密码，觉得「不可逆就安全」。哪里有问题？

**步骤：**

1. SHA-256 是为速度设计，GPU 每秒可算数十亿次。
2. 相同密码产生相同杂凑，外泄时一次彩虹表／字典即可批量命中。
3. 改用 Argon2id／bcrypt 并为每笔加随机盐，大幅提高破解成本。

**解答：**需要「慢且加盐」的密码 杂凑，而非快速通用杂凑。
:::

:::example[📝 例题 2：Session 与 Token 的基本差异]
**题目：**说明『Session ID 存于服务器』与『Cookie 内放签名 Token』的取舍。

**步骤：**

1. Session：服务器可随时吊销，需储存与查询状态。
2. 签名 Token（如 JWT）：无状态、易水平扩展，但吊销较麻烦，且误存敏感资料会被解码读出。
3. 两者都必须透过 HTTPS 传输并妥善设置 Cookie 属性。

**解答：**重视即时吊销选 Session；重视无状态扩展可选短效 Token，但须谨慎管理。
:::

:::try[🧪 试试看]
查阅你使用的框架（Django／Flask／Express／Spring）默认的密码杂凑演算法，并确认是否使用 Argon2id 或 bcrypt。
:::

:::key[🔑 名词卡]
**杂凑（hashing）**：单向转换，无法恢复原文。**盐（salt）**：每笔密码专属的随机值，防止相同密码产生相同杂凑。** Session **：服务器用来记住登录状态的机制。
:::

:::quiz[🧠 小测 4-1]
**1. 储存使用者密码最合适的演算法是？**
- [ ] MD5
- [ ] SHA-256
- [x] Argon2id／bcrypt
- [ ] Base64

> 解析：密码杂凑需慢且加盐，Argon2id 与 bcrypt 专为此设计。

**2. 加盐的主要目的是？**
- [ ] 让密码变短
- [x] 让相同密码产生不同杂凑，抵抗预先计算表
- [ ] 取代 HTTPS
- [ ] 自动登录

> 解析：每笔随机盐使彩虹表失效。

**3. 登录成功后，Session ID 通常透过什么交给浏览器？**
- [x] Cookie
- [ ] 图片 URL
- [ ] DNS 记录
- [ ] HTML 注解

> 解析：以 Cookie 携带 Session ID，并应设 HttpOnly／Secure／SameSite。
:::

## 4-2 Cookie 属性：HttpOnly、Secure、SameSite

一颗看似简单的 Cookie，三个属性决定它会不会被偷走或滥用：

| 属性 | 作用 | 不设的风险 |
| --- | --- | --- |
| `HttpOnly` | 禁止 JavaScript 读取 | XSS 可直接 `document.cookie` 偷 Session |
| `Secure` | 仅透过 HTTPS 传送 | 明文 HTTP 可能被中间人拦截 |
| `SameSite=Lax/Strict` | 限制跨站请求带 Cookie | 助长 CSRF 跨站伪造请求 |
| `Max-Age`／`Expires` | 设置效期 | 永不过期的凭证一旦外泄危害持久 |

```http
Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400
```

:::warning[⚠️ 常见错误]
把 Session Token 放进 `localStorage`：任何 XSS 都能直接读走，且不像 HttpOnly Cookie 能被浏览器保护。若必须在前端保存短效 Token，也应了解其 XSS 风险并严格控管。
:::

:::example[📝 例题 1：逐项检查 Cookie]
**题目：**`Set-Cookie: sid=xyz; Path=/` 缺少哪些重要属性？各有什么风险？

**步骤：**

1. 缺 `HttpOnly`：XSS 可偷走 sid。
2. 缺 `Secure`：可能经 HTTP 明文传送。
3. 缺 `SameSite`：跨站表单可能自动带上 sid 触发 CSRF。

**解答：**应补上 `HttpOnly; Secure; SameSite=Lax`（或依需求 Strict）与合理 `Max-Age`。
:::

:::example[📝 例题 2：Selecting SameSite 等级]
**题目：**一个内部后台几乎不需要 From 外部网站跳转登录，该选 `Lax` 还是 `Strict`？

**步骤：**

1. `Strict` 在任何跨站导览都不带 Cookie，抗 CSRF 最强。
2. 但从外部连结点回来时会显得已登出，影响体验。
3. 若必须兼顾外部连结，选 `Lax` 并搭配 CSRF Token 防护。

**解答：**内部后台可选 `Strict`；需兼顾外部连结者选 `Lax`＋CSRF Token。
:::

:::try[🧪 试试看]
用浏览器开发者工具检查一个你常登录网站的 Session Cookie，看看是否具备 HttpOnly、Secure、SameSite 与合理效期。
:::

:::key[🔑 名词卡]
**HttpOnly **：禁止前端脚本读取 Cookie。** Secure **：限定 HTTPS。** SameSite **：限制跨站请求是否附带 Cookie，用以缓解 CSRF。
:::

:::quiz[🧠 小测 4-2]
**1. 哪个 Cookie 属性可防止 JavaScript 读取 Session ID？**
- [ ] Secure
- [x] HttpOnly
- [ ] SameSite
- [ ] Path

> 解析：`HttpOnly` 让 `document.cookie` 看不到该 Cookie。

**2. `Secure` 属性的意义是？**
- [ ] 只能由管理员读取
- [x] 只透过 HTTPS 传送
- [ ] 永不过期
- [ ] 禁止跨站

> 解析：避免 Session 在明文 HTTP 中被拦截。

**3. 把 Session Token 存在 localStorage 的主要风险是？**
- [ ] 容量太小
- [x] XSS 可直接窃取
- [ ] 不能设中文
- [ ] 浏览器不支援

> 解析：localStorage 对所有同源 JavaScript 可读，缺乏 HttpOnly 保护。
:::

## 4-3 OAuth 2.0／OIDC 与授权码流程

**OAuth 2.0** 是「授权」框架：让使用者授权甲 App 去存取乙服务的有限资源，**不必把乙服务的密码交给甲 App **。** OpenID Connect（OIDC）** 则在 OAuth 之上加入「身分验证」，回传 `id_token` 让 App 知道使用者是谁。

最安全的常见流程是**Authorization Code + PKCE **：

```text
1. App 產生 code_verifier，算出 code_challenge
2. 導向授權伺服器（帶 client_id、redirect_uri、scope、code_challenge）
3. 使用者登入並同意授權 → 回傳一次性 authorization code
4. App 後端用它 + code_verifier 換取 access_token（與 id_token）
5. 用 access_token 依 scope 存取 API
```

**PKCE** 防止授权码被拦截后冒用；`redirect_uri` 必须在服务器端白名单验证，避免授权码被导到攻击者网站；`scope` 应遵守最小权限，只要求真正需要的范围。

:::example[📝 例题 1：审查 OAuth 授权画面]
**题目：**一个笔记 App 请求「读取所有 Gmail 邮件与可代表你寄信」权限，但功能只是同步附件。有什么问题？

**步骤：**

1. 请求的 `scope` 远大于功能所需，违反最小权限。
2. 一旦 App 被攻陷，攻击者能读取私密邮件并冒名寄信。
3. 应选择只读附件或改用文件上传，并定期体检已授权 App。

**解答：**拒绝过宽 scope，改要求最小必要权限。
:::

:::example[📝 例题 2：为什么需要 PKCE]
**题目：**手机 App 用implicit flow 直接把​​ access_token 放回 redirect URL，有什么风险？

**步骤：**

1. Token 出现在 URL、浏览器记录与 Referer 中，易外泄。
2. 授权码或 Token 可能被同装置恶意 App 拦截。
3. 改用 Authorization Code + PKCE，让兑换需要只有 App 知道的 code_verifier。

**解答：**PKCE 确保即使授权码被拦截也无法兑换成 Token。
:::

:::try[🧪 试试看]
到常用云端账号的「第三方授权」页面，逐一检查并撤销不再使用或权限过宽的 App。
:::

:::key[🔑 名词卡]
**OAuth 2.0 **：委派 授权框架，不必分享密码。** OIDC **：建立在 OAuth 上的身分层，提供 `id_token`。** PKCE **：Proof Key for Code Exchange，保护授权码流程。** scope **：授权范围，应最小化。
:::

:::quiz[🧠 小测 4-3]
**1. OAuth 2.0 主要解决什么问题？**
- [ ] 加密硬碟
- [x] 让第三方在不出借密码的情况下取得有限授权
- [ ] 加速 DNS
- [ ] 压缩图片

> 解析：以授权码与 Token 取代直接分享密码。

**2. OIDC 相较 OAuth 2.0 多了什么？**
- [x] 身分验证与 id_token
- [ ] 更快网络
- [ ] 自动备份
- [ ] 文件压缩

> 解析：OIDC 补上『使用者是谁』的标准化身分信息。

**3. PKCE 主要防护哪一类风险？**
- [x] 授权码被拦截后遭冒用兑换 Token
- [ ] 萤幕反光
- [ ] 硬碟老化
- [ ] 字型缺失

> 解析：兑换时需额外提供 code_verifier，使拦截到的授权码失效。
:::

:::challenge[🔥 挑战题]
为一个新网站设计登录与第三方登录架构：说明密码杂凑选择、Session Cookie 设置、为何不用 localStorage 存 Token、如何导入 OAuth/OIDC 与 PKCE，以及​​登出时如何吊销 Session。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| OWASP Cheat Sheet Series | 查验证与 Session 最佳实务 | 免费 | 开发前必读 |
| jwt.io | 检视 JWT 内容（勿贴真实 Token） | 免费 | 除错与教学 |
| OAuth 2.0 Playground | 互动测试授权流程 | 免费 | 理解 pkce／scope |
| Argon2 / bcrypt 函式库 | 密码杂凑 | 开源 | 依语言挑选维护版 |
:::

:::exam[🏆 大测：第 4 章]
**1. 哪个密码杂凑最适合新系统？**
- [ ] MD5
- [ ] SHA-1
- [x] Argon2id
- [ ] CRC32

> 解析：Argon2id 为现代密码杂凑推荐，具抗 GPU 与侧信道设计。

**2. Session Cookie 建议同时具备哪些属性？**
- [x] HttpOnly 与 Secure 与 SameSite
- [ ] 仅 Path=/
- [ ] 可读取与不过期
- [ ] 不加任何属性

> 解析：三项分别防 XSS 窃取、明文拦截与 CSRF。

**3. 把 JWT 存在 localStorage 的主要顾虑是？**
- [ ] 大小限制 10 bytes
- [x] XSS 可直接窃取且不易即刻吊销
- [ ] 不能用 HTTPS
- [ ] 不支援 JSON

> 解析：应优先考量 HttpOnly Cookie 或短效 Token 搭配严格 CSP。

**4. OAuth 2.0 的 access_token 主要用途是？**
- [ ] 更换密码
- [x] 依授权范围存取 API 资源
- [ ] 加密硬碟
- [ ] 设置 DNS

> 解析：Access token 是存取资源的凭证，应设短效期与最小 scope。

**5. OIDC 的 id_token 用来？**
- [x] 证明使用者身分
- [ ] 压缩图片
- [ ] 建立索引
- [ ] 备份数据库

> 解析：id_token 是包含身分宣告的 signed JWT。

**6. Authorization Code + PKCE 适合哪些客户端？**
- [ ] 仅服务器网页
- [ ] 仅原生 App
- [x] 网页、SPA 与手机 App 皆适用
- [ ] 完全不需要

> 解析：PKCE 已是现代 OAuth 最佳实务，适用各类客户端。

**7. 验证 OAuth redirect_uri 的时候，应？**
- [ ] 接受任意网址
- [x] 严格比对默认白名单
- [ ] 只比对域名名称前缀
- [ ] 交给使用者决定

> 解析：精确比对可避免授权码被重新导向攻击者。

**8. Session 登出时，服务器端应做什么才真正生效？**
- [ ] 只清除前端 Cookie
- [x] 同时作废服务器端 Session 记录
- [ ] 换个密码
- [ ] 重新整理页面

> 解析：只删用户端 Cookie，若凭证外泄仍可继续使用。

**9. 为什么『慢』对密码杂凑是优点？**
- [ ] 拖慢正常登录
- [x] 提高离线暴力破解成本
- [ ] 省电
- [ ] 让介面更流畅

> 解析：故意的成本让外泄后的猜测攻击不具经济效益。

**10. request 最 Habib 的 scope 原则是？**
- [ ] 全部授权最省事
- [x] 只要求完成功能所需的最小权限
- [ ] 越多越安全
- [ ] 不用检查

> 解析：最小权限限制凭证外泄时的损害范围。
:::
