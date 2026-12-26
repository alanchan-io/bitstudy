---
title: '技术性 SEO：sitemap、robots 与结构化资料'
order: 8
level: 3
minutes: 24
summary: '正确产出 sitemap.xml 与 robots.txt，处理规范网址、多语言 hreflang 与 404，并加入 JSON-LD 与 Open Graph。'
---

:::note[📌 本章重点]
内容做好之后，技术设置决定搜寻引擎能不能顺利读懂你的网站。这些文件通常只要建一次，却能长期省下除错时间。
:::

## 8-1 sitemap.xml 与 robots.txt

**sitemap.xml** 是站内重要网址的清册，帮助爬虫更快发现页面（尤其深层或新发内容）：

```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/works/case-a/</loc>
    <lastmod>2026-12-26</lastmod>
  </url>
</urlset>
```

只列**回传 200、规范（canonical）且允许索引**的网址；提交到 Search Console 并在 `robots.txt` 指路：`Sitemap: https://example.com/sitemap.xml`。

**robots.txt** 告诉爬虫哪些路径不该抓（如 `/admin/`、`/api/`），但它是「礼貌请求」，不是存取控制；机敏资料必须靠验证与权限保护，不能只靠 robots.txt。

:::example[📝 例题 1：撰写 robots.txt]
**题目：**一个网站有公开文章、`/admin/` 后台与 `/api/feedback` 端点。写出合适的 robots.txt。

**步骤：**

1. `User-agent: *` 允许抓取公开路径。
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

:::example[📝 例题 2：避免 sitemap 常见错误]
**题目：**有人把 301 转址页、404 页与 `noindex` 页全放进 sitemap.xml，会怎样？

**步骤：**

1. 浪费爬取预算，并让 Search Console 报出大量排除错误。
2. 可能让爬虫对哪些才是正规页感到混淆。
3. 只保留 200、canonical 且可索引的网址。

**解答：**sitemap 应由建置流程自动过滤，只含健康页面。
:::

:::try[🧪 试试看]
为你的网站产生 `sitemap.xml` 与 `robots.txt`，提交 sitemap 到 Search Console 并观察状态。
:::

:::key[🔑 名词卡]
**sitemap.xml **：列出网站可索引网址的 XML 文件。** robots.txt **：给爬虫的抓取规则文件。**爬取预算**：搜寻引擎有限的抓取资源。
:::

:::quiz[🧠 小测 8-1]
**1. robots.txt 的 Disallow 是？**
- [ ] 存取控制（安全防护）
- [x] 给合规爬虫的抓取建议，不是权限控管
- [ ] HTTPS 设置
- [ ] DNS 记录

> 解析：恶意爬虫可忽略它，机敏路径须靠验证保护。

**2. sitemap.xml 应包含哪类网址？**
- [ ] 所有 404 页
- [x] 200、正规且允许索引的页面
- [ ] 管理员登录页
- [ ] 301 转址页

> 解析：保持清单干净才能节省爬取预算。

**3. 在 robots.txt 指向 sitemap 的语句是？**
- [x] Sitemap: https://example.com/sitemap.xml
- [ ] MAP: ...
- [ ] INDEX: ...
- [ ] Allow: sitemap

> 解析：以 `Sitemap:` 提供绝对网址。
:::

## 8-2 规范网址、多语言 hreflang 与 404

**规范网址（canonical）**：当相似内容有多个 URL（含参数、http/https、www/非 www），用 `<link rel="canonical" href="https://example.com/...">` 指明代表页，并以 301 统一对外网址。

**多语言 hreflang **：若同一页有繁中／简中／英文版本，互相标注让搜寻引擎对正确语言的使用者显示正确版本：

```html
<link rel="alternate" hreflang="zh-Hant" href="https://example.com/zh-hant/about/">
<link rel="alternate" hreflang="en" href="https://example.com/en/about/">
<link rel="alternate" hreflang="x-default" href="https://example.com/en/about/">
```

`hreflang` 必须**双向对等**（A 指 B，B 也要指 A），且各版本互相标为自己的 canonical，避免被判定为重复内容。

**404 与 410 **：不存在的页面回传 404（永久移除可用 410），千万别全部回 200 的「找不到」软404，否则搜寻引擎会误以为都是有效页面。

:::example[📝 例题 1：设计多语言 hreflang]
**题目：**一个页面有 `/zh-hant/about/`、`/zh-hans/about/`、`/en/about/` 三语版本，如何标注？

**步骤：**

1. 三个页面各自列出全部三个版本的 `hreflang` 连结（含自己）。
2. 语言码用 BCP 47（如 `zh-Hant`、`zh-Hans`、`en`）。
3. 加 `x-default` 指向未匹配语言时的默认页。

**解答：**三页互相双向标注，并各自把自身设为 canonical。
:::

:::example[📝 例题 2：诊断软 404]
**题目：**输入不存在的 `/no-such-page` 却回传 HTTP 200 且显示『找不到页面』。有什么影响？

**步骤：**

1. 搜寻引擎可能把大量错误网址当成有效页面收录。
2. 浪费爬取预算并拉低整体品质讯号。
3. 应正确回传 404 状态码，并在页面提供回首页与搜寻的连结。

**解答：**修正为真 404，并定期用爬取工具检查。
:::

:::try[🧪 试试看]
检查你网站不存在路径的 HTTP 状态码是否为 404，并确认各语言页面的 hreflang 与 canonical 是否双向一致。
:::

:::key[🔑 名词卡]
**规范网址**：代表一组相似页面的首选 URL。** hreflang **：标注同一内容不同语言／地区版本的属性。**软 404 **：回传 200 却显示找不到内容的错误设置。
:::

:::quiz[🧠 小测 8-2]
**1. `rel="canonical"` 的作用是？**
- [ ] 强制 HTTPS
- [x] 指定相似／重复内容的代表性网址
- [ ] 设置 DNS
- [ ] 压缩图片

> 解析：把权重集中到首选 URL。

**2. hreflang 标注最重要的要求是？**
- [ ] 只标其中一页
- [x] 相关语言版本间双向对等且互指
- [ ] 随意填写
- [ ] 必须用 IP

> 解析：单向标注会被忽略。

**3. 不存在的页面回传 200＋『找不到』又称？**
- [ ] 硬 404
- [x] 软 404
- [ ] 301
- [ ] HSTS

> 解析：应改为真正的 404 状态码。
:::

## 8-3 JSON-LD 结构化资料与 Open Graph

**结构化资料（JSON-LD）**用标准词汇（Schema.org）告诉搜寻引擎「这是一篇文章／一本书／常见问题」，有机会获得丰富摘要（rich result）：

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

**Open Graph（OG）** 则控制分享到社群软件时的标题、说明与缩图：

```html
<meta property="og:title" content="資料庫入門：表格、查詢與設計">
<meta property="og:description" content="10 章循序學會資料庫設計">
<meta property="og:image" content="https://example.com/covers/db.png">
<meta property="og:type" content="article">
```

:::tip[💡 小技巧]
JSON-LD 内容必须与页面上真实可见的内容一致；为了抢丰富摘要而标注不存在的资料，可能违反搜寻引擎规范。上线后用 Rich Results Test 验证语法。
:::

:::example[📝 例题 1：为文章加入 Open Graph]
**题目：**一篇文章分享到社群时只显示网址、没有缩图。补上哪些 meta 标签？

**步骤：**

1. `og:title`、`og:description`、`og:image`（绝对网址）。
2. `og:type=article`、`og:url`（正规网址）。
3. 确认图片可被公开抓取且尺寸合宜（常见建议 1200×630）。

**解答：**补齐上述 OG 标签并用社群除错工具验证缓存。
:::

:::example[📝 例题 2：新增 Book 结构化资料]
**题目：**一个电子书页面想让搜寻引擎理解书名、作者与语言，该如何做？

**步骤：**

1. 在 `<head>` 加入 `@type: Book` 的 JSON-LD。
2. 填入与页面一致的 `name`、`author`、`inLanguage`。
3. 以 Rich Results Test 验证无语法错误。

**解答：**如本节范例，使用 Schema.org 的 Book 类型。
:::

:::try[🧪 试试看]
替你网站的一篇文章补上 Open Graph 标签与一组 JSON-LD，并用社群分享除错工具与 Rich Results Test 验证。
:::

:::key[🔑 名词卡]
**JSON-LD **：以 JSON 格式置于 `<script type="application/ld+json">` 的结构化资料。** Schema.org **：通用的结构化资料词汇。** Open Graph **：控制社群分享预览卡的 meta 协定。
:::

:::quiz[🧠 小测 8-3]
**1. JSON-LD 通常放在页面的哪里？**
- [ ] CSS 档
- [x] `<head>` 或 `<body>` 的 `<script type="application/ld+json">`
- [ ] robots.txt
- [ ] 图片 ALT

> 解析：以 script 标签嵌入，不影响视觉画面。

**2. Open Graph 主要控制？**
- [ ] DNS 解析
- [x] 社群分享时的标题、说明与缩图
- [ ] TLS 版本
- [ ] 数据库索引

> 解析：让连结在讯息与社群平台呈现完整预览。

**3. 结构化资料的内容应？**
- [x] 与页面可见内容一致
- [ ] 尽量写不存在的信息以获得摘要
- [ ] 放满关键字
- [ ] 加密

> 解析：不一致可能违反规范并遭剔除。
:::

:::challenge[🔥 挑战题]
为你的网站完成一份技术性 SEO 设置包：sitemap.xml、robots.txt、canonical、多语言 hreflang、404 处理、Open Graph 与至少一组 JSON-LD，并列出验证工具与预期结果。
:::

:::info[🧰 工具推荐]
| 工具 | 用途 | 免费／付费 | 怎么选 |
| --- | --- | --- | --- |
| Google Search Console | 提交 sitemap、看索引与错误 | 免费 | 必备 |
| Rich Results Test | 验证 JSON-LD | 免费 | 结构化资料上线前 |
| Facebook Sharing Debugger | 检查 Open Graph 预览 | 免费 | 社群分享验收 |
| Screaming Frog | 抓全站检查 canonical／404 | 免费额度 | 定期健检 |
:::

:::exam[🏆 大测：第 8 章]
**1. sitemap.xml 主要功能是？**
- [ ] 加密网站
- [x] 帮助搜寻引擎发现页面
- [ ] 设置 TLS
- [ ] 产生缩图

> 解析：提供可索引网址清册。

**2. robots.txt 能否保护 `/admin/` 不被入侵？**
- [ ] 可以，完全足够
- [x] 不能，它只是给合规爬虫的建议
- [ ] 只在 HTTPS 有效
- [ ] 只在手机有效

> 解析：存取控制必须靠验证与授权。

**3. 规范连结 rel=canonical 用来？**
- [ ] 设置首页
- [x] 处理重复／相似内容的首选网址
- [ ] 加快 CDN
- [ ] 设置 404

> 解析：集中权重并避免重复内容稀释。

**4. 多语言 hreflang 应如何设置？**
- [ ] 只标一边
- [x] 所有版本互相双向标注
- [ ] 用 IP 判断
- [ ] 放在 robots.txt

> 解析：单向会被视为无效。

**5. 『软 404』是指？**
- [ ] 404 页面设计很柔和
- [x] 回传 200 却显示找不到内容
- [ ] 404 转址到首页
- [ ] 301 永久转址

> 解析：应回传真实 404 状态码。

**6. JSON-LD 使用的词汇多来自？**
- [x] Schema.org
- [ ] CSS Variables
- [ ] DNS RFC
- [ ] Git

> 解析：Schema.org 是通用的结构化资料词汇。

**7. Open Graph 的 `og:image` 建议使用？**
- [ ] 相对路径
- [x] 可被公开存取的绝对网址
- [ ] 本机文件路径
- [ ] data URI

> 解析：社群爬虫需能从外部下载该图片。

**8. 提交 sitemap 的常见平台是？**
- [x] Google Search Console
- [ ] dig
- [ ] WHOIS
- [ ] SSL Labs

> 解析：Search Console 可查看收录状态与错误。

**9. 结构与资料标注与页面内容不一致时，可能？**
- [ ] 加分
- [x] 被视为误导而遭忽视或处罚
- [ ] 自动修正
- [ ] 加快 LCP

> 解析：应忠实反映可见内容。

**10. sitemap 中 `<lastmod>` 的意义是？**
- [x] 上次修改时间提示
- [ ] 到期时间
- [ ] TLS 有效期
- [ ] 缓存秒数

> 解析：协助爬虫判断是否需要重新抓取，应填真实值。
:::
