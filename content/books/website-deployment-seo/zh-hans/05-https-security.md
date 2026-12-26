---
title: 'HTTPS 与网站安全标头'
order: 5
level: 2
minutes: 22
summary: '启用 TLS 凭证与自动续期、强制 HTTPS、处理混合内容，并补上 CSP 等关键安全标头。'
---

:::note[📌 本章重点]
没有 HTTPS，密码与表单在网络上等于明信片；有了 HTTPS 却缺少安全标头，仍少了几道重要护栏。
:::

## 5-1 TLS 凭证与自动续期

HTTPS 需要有效的 TLS 凭证证明域名身分。现代做法几乎都由托管平台或 Let's Encrypt 自动签发与续期：

| 方式 | 适合 | 说明 |
| --- | --- | --- |
| 平台托管凭证 | 静态／平台托管 | 绑定域名后自动核发与续期 |
| Let's Encrypt + Certbot | 自建 VPS | 免费、90 天有效期、cron 自动续期 |
| 付费商业凭证 | 特定企业需求 | 含验证与保险，手续较多 |

:::warning[⚠️ 常见错误]
凭证过期是最常导致的线上故障之一。启用自动续期后，仍要设置「到期前 30 天告警」并每季检查一次，避免续期脚本静默失败。
:::

凭证应同时覆盖 `example.com` 与 `www.example.com`（或设 SAN），并确认中继凭证链完整。

:::example[📝 例题 1：选择凭证方案]
**题目：**一个放在 Cloudflare Pages 的个人网站，需要自己用 Certbot 申请凭证吗？

**步骤：**

1. 平台已整合自动 TLS，绑定域名后会自动签发与续期。
2. 自行管理反而多了一项可能出错的排程。
3. 只需确认 HTTPS 生效并将 http 自动转 https。

**解答：**不需要；使用平台自动凭证，并定期验证续期与到期日。
:::

:::example[📝 例题 2：VPS 自动续期]
**题目：**自建 Nginx 使用 Let's Encrypt 凭证，如何避免 90 天后过期？

**步骤：**

1. 安装 Certbot 并设置 `certbot renew --dry-run` 验证。
2. 确认 systemd timer 或 cron 定期执行，续期后触发 Nginx reload。
3. 设到期日告警，避免续期静默失败。

**解答：**自动续期＋演练＋告警，三件都要。
:::

:::try[🧪 试试看]
用浏览器检查你网站的凭证：发行者、涵盖域名、到期日，并确认 `http://` 会自动转到 `https://`。
:::

:::key[🔑 名词卡]
**TLS 凭证**：证明域名身分并启用加密的电子文件。** Let's Encrypt **：免费、自动化的凭证授权机构。** SAN **：凭证中列出的多个域名名称。
:::

:::quiz[🧠 小测 5-1]
**1. Let's Encrypt 凭证典型有效期约为？**
- [x] 90 天
- [ ] 10 年
- [ ] 永久
- [ ] 1 天

> 解析：短效期设计需搭配自动续期。

**2. 自建 VPS 使用 Let's Encrypt 时，最重要的是？**
- [ ] 手动记得续期
- [x] 设置自动续期并定期验证
- [ ] 关闭 HTTPS
- [ ] 只用 http

> 解析：自动化＋告警才能避免过期停摆。

**3. 凭证 SAN 栏位的功能是？**
- [ ] 存放密码
- [x] 列出凭证适用的多个域名
- [ ] 设置 DNS TTL
- [ ] 压缩图片

> 解析：一张凭证可同时覆盖根域名与 www。
:::

## 5-2 强制 HTTPS、HSTS 与混合内容

启用凭证后，还要确保访客**一定走加密连线**：

1. **HTTP → HTTPS 301 永久转址**：在 CDN 或服务器层设置。
2. **HSTS 标头**：`Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`，告诉浏览器日后直接以 HTTPS 连线，抵抗降级攻击。启用 preload 前务必确认所有子域名都支援 HTTPS。
3. **清除混合内容**：HTTPS 页面若载入 `http://` 的图片、脚本或样式，浏览器会封锁或警告，且可能被中途窜改。

```html
<!-- 避免 -->
<img src="http://example.com/a.jpg">
<!-- 使用相對路徑或 https -->
<img src="/images/a.jpg">
```

:::example[📝 例题 1：修复混合内容]
**题目：**浏览器 DevTools 警告『Mixed Content：载入 http://cdn.old.com/lib.js』，如何修复？

**步骤：**

1. 把该资源改用 HTTPS 或下载到自己的网站以相对路径提供。
2. 若旧 CDN 不支援 HTTPS，应更换供应商或移除该资源。
3. 在 `<script>` 中避免写死 `http://`。

**解答：**全部资源改为 HTTPS／相对路径，并在 DevTools 确认无警告。
:::

:::example[📝 例题 2：小心启用 HSTS preload]
**题目：**站长把所有子域名加入 HSTS preload，但 `old.example.com` 仍只支援 HTTP。会发生什么？

**步骤：**

1. 浏览器会强制对所有子域名使用 HTTPS。
2. `old.example.com` 将无法开启，且使用者无法点『继续前往』略过。
3. preload 移除需漫长的审核与缓存更新，影响深远。

**解答：**启用 preload 前须先确认全部子域名皆支援 HTTPS，或先不使用 includeSubDomains。
:::

:::try[🧪 试试看]
用浏览器 DevTools 的 Console 与 Network 面板检查网站是否有混合内容警告，并确认 HTTP 请求回传 301 到 HTTPS。
:::

:::key[🔑 名词卡]
**HSTS **：要求浏览器只用 HTTPS 连线的安全标头。**混合内容**：HTTPS 页面载入 HTTP 资源的情形。** 301 转址**：永久搬移的状态码，适合 HTTP→HTTPS。
:::

:::quiz[🧠 小测 5-2]
**1. HTTP 转 HTTPS 应使用哪种状态码？**
- [ ] 302 暂时
- [x] 301 永久
- [ ] 404
- [ ] 500

> 解析：永久转址让搜寻引擎把权重集中到 HTTPS 版本。

**2. HSTS 的主要作用是？**
- [ ] 压缩图片
- [x] 要求浏览器仅以 HTTPS 连线，防降级攻击
- [ ] 自动备份
- [ ] 加速 DNS

> 解析：避免首次连线被降级到明文 HTTP。

**3. HTTPS 页面仍载入 `http://` 图片会？**
- [ ] 正常显示
- [x] 被视为混合内容而遭封锁或警告
- [ ] 自动升级加密
- [ ] 增加 SEO 分数

> 解析：破坏页面完整性和机密性，应改用 HTTPS。
:::

## 5-3 CSP、nosniff 与 Referrer-Policy

除了 HTTPS，再加几行 HTTP 回应标头，能显著降低 XSS 与信息外泄风险：

| 标头 | 范例 |  purpose |
| --- | --- | --- |
| `Content-Security-Policy` | `default-src 'self'; img-src 'self' https:` | 限制可载入的脚本、样式与资源来源 |
| `X-Content-Type-Options` | `nosniff` | 禁止浏览器猜测文件型别 |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | 跨站时只送来源，不带完整路径 |
| `X-Frame-Options` | `DENY` | 避免页面被嵌进 iframe 做点击劫持 |
| `Permissions-Policy` | `camera=(), microphone=()` | 停用用不到的浏览器权限 |

```http
Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self'
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
```

:::tip[💡 小技巧]
CSP 先以 `Content-Security-Policy-Report-Only` 观察违规报告，确认不误挡合法资源，再正式启用。若用 inline script，优先改成外部文件或加上 nonce／hash，而不是草率开放 `'unsafe-inline'`。
:::

:::example[📝 例题 1：为静态网站写一组标头]
**题目：**一个纯静态作品集（自己域名的 CSS／JS／图片，无第三方脚本），建议哪些标头？

**步骤：**

1. `Content-Security-Policy: default-src 'self'; object-src 'none'`。
2. `X-Content-Type-Options: nosniff`、`X-Frame-Options: DENY`。
3. `Referrer-Policy: strict-origin-when-cross-origin`。

**解答：**以上四项加上 HTTPS 与 HSTS，已涵盖大多数基础防护。
:::

:::example[📝 例题 2：逐步导入 CSP]
**题目：**直接上线严格 CSP 后，网站的某个嵌入地图突然空白。该如何安全调整？

**步骤：**

1. 先用 Report-Only 模式收集被挡的资源清单。
2. 只为该地图的合法来源加白名单（如 `frame-src https://maps.example`）。
3. 确认无误后再正式启用，避免整站开放 `'unsafe-inline'`。

**解答：**以 Report-Only → 精准白名单 → 正式启用的方式迭代。
:::

:::try[🧪 试试看]
在托管平台或 `_headers` 文件加入上述安全标头，并用 DevTools 或 `curl -I` 确认回应确实带有这些标头。
:::

:::key[🔑 名词卡]
**CSP **：限制页面可载入与执行资源的标头，是防 XSS 的重要纵深。** nosniff **：停用 MIME 猜测。** Referrer-Policy **：控制跨站请求透露多少来源网址信息。
:::

:::quiz[🧠 小测 5-3]
**1. `X-Content-Type-Options: nosniff` 的作用是？**
- [ ] 禁止缓存
- [x] 不让浏览器忽略宣告的 Content-Type 去猜测型别
- [ ] 强制 HTTPS
- [ ] 阻挡爬虫

> 解析：降低上传文件被当成脚本执行的风险。

**2. CSP 最主要在防范？**
- [x] XSS 与未授权资源载入
- [ ] 硬碟老化
- [ ] DNS 过期
- [ ] 密码太短

> 解析：白名单限制可执行脚本与资源来源。

**3. 导入 CSP 较稳健的步骤是？**
- [ ] 直接最严格上线
- [x] 先用 Report-Only 观察，再精准调整并正式启用
- [ ] 开放 unsafe-inline
- [ ] 不做任何测试

> 解析：可避免误挡合法功能后又放宽过头。
:::

:::challenge[🔥 挑战题]
为你的网站设计一份完整的 HTTPS 与安全标头设置：凭证来源与续期、HTTP→HTTPS 转址、HSTS 策略、CSP 与其余标头，并写出验证指令。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| SSL Labs Server Test | 检查 TLS 设置与等级 | 免费 | 上线后必测 |
| `curl -I` | 查看 HTTP 标头 | 内建 | 快速验证 |
| securityheaders.com | 评分安全标头 | 免费 | 健检与追踪 |
| Certbot | Let's Encrypt 自动续期 | 免费 | 自建 VPS |
:::

:::exam[🏆 大测：第 5 章]
**1. TLS 凭证主要验证的是？**
- [ ] 服务器硬件型号
- [x] 域名身分并启用加密通道
- [ ] 图片解析度
- [ ] 代码行数

> 解析：避免连到冒名网站并保护传输内容。

**2. 混合内容指的是？**
- [ ] 不同字体混用
- [x] HTTPS 页面载入 HTTP 资源
- [ ] HTML 与 CSS 混写
- [ ] 多张图片

> 解析：应全部改为 HTTPS 或相对路径。

**3. HSTS preload 启用前最应确认？**
- [x] 所有子域名皆支援 HTTPS
- [ ] 首页有几张图
- [ ] 域名是否便宜
- [ ] 是否使用 CDN

> 解析：preload 生效后无法让使用者略过，影响所有子域名。

**4. `X-Frame-Options: DENY` 防护的是？**
- [x] 点​​击劫持（Clickjacking）
- [ ] SQL 注入
- [ ] 暴力破解
- [ ] DNS 劫持

> 解析：禁止自己的页面被别站嵌进 iframe 诱骗点击。

**5. `Referrer-Policy` 控制？**
- [x] 请求携带多少来源网址信息
- [ ] 浏览器字体
- [ ] TLS 版本
- [ ] 缓存时间

> 解析：避免完整路径或参数经 Referer 外泄。

**6. Let's Encrypt 需要手动每年续期吗？**
- [ ] 需要，且不能自动
- [x] 可透过 Certbot 等工具自动续期
- [ ] 永远不用续
- [ ] 只能付费

> 解析：90 天有效期搭配自动化是标准做法。

**7. CSP 中的 `default-src 'self'` 意思是？**
- [ ] 允许任何来源
- [x] 默认只允许同源资源
- [ ] 关闭 JavaScript
- [ ] 只允许 HTTP

> 解析：以同源为默认白名单，必要时再逐项放开。

**8. HTTP 至 HTTPS 的 301 转址应设在哪一层？**
- [ ] 只能在前端 JS
- [x] CDN 或服务器层
- [ ] DNS TXT
- [ ] 浏览器书签

> 解析：在边缘／服务器处理最可靠，连首次请求都受保护。

**9. 验证安全标头最直接的指令是？**
- [x] curl -I https://example.com
- [ ] ping example.com
- [ ] nslookup
- [ ] ipconfig

> 解析：`curl -I` 可查看回应标头。

**10. 若 CSP 挡掉合法脚本，较好的处理是？**
- [ ] 直接关掉 CSP
- [x] 精准加入可信来源或 nonce，而非开放 unsafe-inline
- [ ] 全站改 http
- [ ] 删掉网页

> 解析：维持最小白名单才能保留防护效果。
:::
