---
title: '实战项目：个人作品集首页'
order: 10
level: 1
minutes: 30
summary: '把前十章的 HTML 与 CSS 整合起来，从规划、写语义结构、设计样式到手机适配，一步一步做出一个完整的个人作品集首页。'
---

:::note[📌 本章重点]
这是最后一章，也是总验收。我们要把前面学到的东西合起来，做出一个**真的可以给别人看**的个人作品集首页：有页首、导航、关于我、作品卡片、联系方式、页尾；有 CSS 的颜色与布局；在手机上也好看。请打开编辑器跟着做，一步一步来。
:::

## 10-1 项目规划：先想清楚再动手

写网页之前，先花十分钟规划。要准备的东西有四样：

**1. 内容清单**——这一页要有什么？

| 区块 | 内容 |
| --- | --- |
| 页首 | 网站名称（你的名字）、导航栏（关于、作品、联系） |
| 首屏（hero） | 一句自我介绍、头像 |
| 关于我 | 两三句自我介绍、几个关键词 |
| 作品 | 三张卡片：作品名称、一句说明、链接 |
| 联系 | 电子邮件、GitHub 链接 |
| 页尾 | 著作权 |

**2. 线框图（wireframe）**——用纸笔画出每个区块的位置，不需要颜色与细节：

```text
┌─────────────────────────────────────┐
│  小美的小天地       关于 作品 联系   │  ← header
├─────────────────────────────────────┤
│                                     │
│   你好，我是小美          [头像]    │  ← hero
│   一位喜欢写网页的高中生               │
│                                     │
├─────────────────────────────────────┤
│  关于我                              │
│  两三句自我介绍                       │  ← section
├─────────────────────────────────────┤
│  作品                                │
│  ┌──────┐ ┌──────┐ ┌──────┐        │
│  │ 作品1 │ │ 作品2 │ │ 作品3 │        │  ← section
│  └──────┘ └──────┘ └──────┘        │
├─────────────────────────────────────┤
│  联系我：mei@example.com             │  ← section
├─────────────────────────────────────┤
│  © 2026 小美                         │  ← footer
└─────────────────────────────────────┘
```

**3. 配色**——挑 3 到 4 个颜色，不要太多：

| 用途 | 颜色 | 色码 |
| --- | --- | --- |
| 主色（按钮、链接） | 深翡翠绿 | `#0c6b5d` |
| 强调色（标签、亮点） | 荧光黄 | `#f2c14e` |
| 深色文字 | 墨色 | `#16212a` |
| 背景 | 纸白 | `#f7f7f2` |

**4. 字体**——用系统内置或网上免费的字体就够了：

```css
font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
```

**文件夹结构**：

```text
my-website/
├─ index.html
├─ style.css
└─ images/
   ├─ avatar.jpg
   └─ work-1.jpg
```

:::tip[💡 小技巧]
第一次做项目，**范围要小**：三张作品卡片就够了，不要一开始就想做五个页面。先把一页做到“自己看了会笑”的程度，再扩充。线框图写在纸上，比直接开编辑器乱写快十倍。
:::

:::warning[⚠️ 常见错误]
直接打开编辑器就开始写 HTML，写到一半才发现“不知道要做什么”，结果做了一个小时还在改来改去。请先用 10 分钟把内容清单和线框图写下来，再打开编辑器——这 10 分钟会替你省下半个小时。
:::

:::example[📝 例题 1：把内容整理成规划表]
**题目**：小华想做一个“摄影作品集”首页。他手上有一张头像照、六张照片、一句自我介绍、一个 IG 链接。请帮他列出一份简单的内容清单（哪些区块、各放什么）。

**步骤**：

1. 首屏：一句自我介绍＋头像照。
2. 作品区：六张照片，每张加标题与一句说明（可用卡片）。
3. 联系区：IG 链接。
4. 加上页首与页尾，所以页首有网站名称与导航。

**解答**：页首（网站名称＋导航）、首屏（自我介绍＋头像照）、作品区（六张照片卡片）、联系区（IG 链接）、页尾（著作权）。
:::

:::example[📝 例题 2：为什么要画线框图？]
**题目**：小美说：“线框图又不能直接变成网页，画它干什么？”请用两点回答她。

**步骤**：

1. 线框图先确定“有什么区块、各在哪里”，写 HTML 时不用边想边改。
2. 它让你先想清楚大小屏幕的布局：大屏幕是几列、手机是几列。
3. 画线框图比改代码快。

**解答**：先确定结构与布局，写代码时不必边写边想；也方便事先想好手机版的样子。
:::

:::quiz[🧠 小测 10-1]
**1. 开始写网页前，第一步最适合做什么？**
- [x] 列出内容清单、画线框图
- [ ] 先买域名
- [ ] 先安装 Photoshop

> 解析：先规划内容与布局，才不会写到一半才发现不知道要做什么。

**2. 线框图（wireframe）是什么？**
- [x] 用线条画出页面区块位置的草图
- [ ] 最终的彩色设计稿
- [ ] 一种图片格式

> 解析：线框图是页面的骨架草图，只表示区块的摆放位置，不含颜色与细节。

**3. 关于配色，哪一个说法比较好？**
- [x] 挑 2–4 个主要颜色，其余用黑白灰
- [ ] 每个区块都选一种鲜艳的颜色
- [ ] 配色完全不重要

> 解析：颜色少而一致，页面才会看起来有设计感；颜色太多会很乱。
:::

## 10-2 写 HTML：语义结构

依照线框图，先把 HTML 写好。注意我们用了第 5 章的语义标签：`<header>`、`<nav>`、`<main>`、`<section>`、`<article>`、`<footer>`，还有第 4 章的 `<a>` 与 `<img>`。

```html
<!DOCTYPE html>
<html lang="zh-Hans">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>小美的小天地｜个人作品集</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header class="site-header">
    <h1 class="site-title">小美的小天地</h1>
    <nav>
      <ul class="nav-list">
        <li><a href="#about">关于</a></li>
        <li><a href="#works">作品</a></li>
        <li><a href="#contact">联系</a></li>
      </ul>
    </nav>
  </header>

  <main>
    <section class="hero">
      <div class="hero-text">
        <h2>你好，我是小美</h2>
        <p>一位喜欢写网页的高中生，正在用 HTML 和 CSS 做出自己的小角落。</p>
        <a class="btn" href="#works">看看我的作品</a>
      </div>
      <img class="avatar" src="images/avatar.jpg" alt="小美的自拍照片" width="180" height="180">
    </section>

    <section id="about" class="section">
      <h2>关于我</h2>
      <p>我是一个高中生，从初中开始对电脑有兴趣。上了高中之后，在图书馆借了一本 HTML 的书，就一头栽进了网页的世界。</p>
      <p>我喜欢用最简单的工具做事情：记事本、浏览器、和一点点好奇心。</p>
    </section>

    <section id="works" class="section">
      <h2>作品</h2>
      <div class="cards">
        <article class="card">
          <h3>第一个网页</h3>
          <p>用记事本写出的第一个 HTML 文件，只有一行大标题和一句话。</p>
          <a href="projects/first.html">看看作品 →</a>
        </article>
        <article class="card">
          <h3>个人介绍页</h3>
          <p>加上图片、清单与链接的自我介绍页面。</p>
          <a href="projects/about.html">看看作品 →</a>
        </article>
        <article class="card">
          <h3>这个网站</h3>
          <p>你正在看的这一页：用 HTML 与 CSS 做的响应式作品集。</p>
          <a href="index.html">就是这里 →</a>
        </article>
      </div>
    </section>

    <section id="contact" class="section">
      <h2>联系我</h2>
      <p>有问题、想聊天，或想给我一点建议，都欢迎写信给我。</p>
      <ul class="contact-list">
        <li>Email：<a href="mailto:mei@example.com">mei@example.com</a></li>
        <li>GitHub：<a href="https://github.com/">github.com</a></li>
      </ul>
    </section>
  </main>

  <footer class="site-footer">
    <p>&copy; 2026 小美．用 HTML 和 CSS 亲手做的。</p>
  </footer>
</body>
</html>
```

**为什么这样写 HTML？** 几个重点：

- `<head>` 里有 `charset`、`viewport`、`title` 与链接 `style.css` 的四行——一个都不能少。
- 标题层级是 `h1`（网站名称）→ `h2`（区块标题）→ `h3`（卡片标题），没有跳级。
- 每个 `<section>` 都有自己的标题与 `id`，让导航栏的 `#about`、`#works`、`#contact` 可以跳过去。
- 图片有 `alt`，按钮是 `<a class="btn">` 不是 `<div onclick>`，语义清楚。
- 所有文件夹路径都是相对路径：`style.css`、`images/avatar.jpg`。

:::tip[💡 小技巧]
先把 HTML 写完、用浏览器打开，会看到一个“没穿衣服”的页面：白底黑字、一大串链接、图片很大张。这是正常的。**先有内容、再套样式**，这样你才能确认内容与结构都对，再去管美观。
:::

:::warning[⚠️ 常见错误]
请留意几件容易漏掉的事：`<meta name="viewport">` 有写吗？`<link rel="stylesheet">` 的路径对吗？`id` 有没有重复（`about`、`works`、`contact` 各一个）？导航链接的 `href="#works"` 有没有对到 `id="works"`？这四个没问题，HTML 才算完成。
:::

:::example[📝 例题 1：找出这个 HTML 的问题]
**题目**：小华在 `<head>` 里只写了 `<meta charset="UTF-8">` 和 `<title>`，忘了两行。他的网页在手机上出现什么问题？新的 CSS 文件怎么也都套不上？

**步骤**：

1. 忘掉的一行是 `<meta name="viewport" content="width=device-width, initial-scale=1.0">`，所以手机上会被缩成小小一张。
2. 另一行是 `<link rel="stylesheet" href="style.css">`，所以 CSS 完全没套用。
3. 补回这两行即可。

**解答**：少了 viewport 的 `meta`（手机上字很小）与 `<link rel="stylesheet">`（CSS 没有加载）。
:::

:::example[📝 例题 2：把区块对应到语义标签]
**题目**：10-2 的 HTML 里，网站名称与导航栏被包在哪个标签里？“关于我”这一整块呢？最下面的著作权呢？

**步骤**：

1. 网站名称与导航栏在 `<header class="site-header">` 里。
2. “关于我”是一个 `<section>`，id 设为 `about`、class 设为 `section`。
3. 著作权在 `<footer class="site-footer">` 里。

**解答**：网站名称与导航在 `<header>`；“关于我”是 id 为 `about` 的 `<section>`；著作权在 `<footer>`。
:::

:::quiz[🧠 小测 10-2]
**1. 这个项目的 `<head>` 里，哪一行是让手机正确排版用的？**
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
- [ ] `<meta charset="UTF-8">`
- [ ] `<title>小美的小天地</title>`

> 解析：viewport 的 `meta` 让手机用设备宽度排版；`charset` 是编码，`title` 是网页标题。

**2. 导航栏里的 `<a href="#works">` 要对到哪一个元素？**
- [x] `id="works"` 的元素
- [ ] `class="works"` 的元素
- [ ] `<works>` 标签

> 解析：`#works` 是页内锚点，对应的是 `id="works"` 的那个元素。

**3. 什么时候适合用 `<article>` 而不是 `<section>`？**
- [x] 那块内容可以独立拿出来看，像一篇帖子、一个作品卡片
- [ ] 任何区块都可以
- [ ] 页尾的著作权

> 解析：`<article>` 代表可以独立阅读的内容（如卡片、帖子）；一般的主题区块用 `<section>`。
:::

## 10-3 写 CSS：颜色、布局与互动

HTML 好了，现在来“穿衣服”。把上面整段 HTML 当成固定内容，新增一个 `style.css` 如下：

```css
/* ===== 小美的作品集样式 ===== */

/* 1. 基本重置：让宽度包含 padding 与 border */
* {
  box-sizing: border-box;
}

/* 2. 全站的字体与颜色 */
body {
  margin: 0;
  font-family: "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  color: #16212a;
  background-color: #f7f7f2;
  line-height: 1.7;
}

/* 3. 导航栏与页首 */
.site-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px 32px;
  background-color: #16212a;
  color: #f7f7f2;
}

.site-title {
  margin: 0;
  font-size: 1.5rem;
}

.nav-list {
  display: flex;
  gap: 24px;
  list-style: none;
  margin: 0;
  padding: 0;
}

.nav-list a {
  color: #f7f7f2;
  text-decoration: none;
}

.nav-list a:hover {
  color: #f2c14e;
}

/* 4. 主要内容的宽度与留白 */
main {
  max-width: 960px;
  margin: 0 auto;
  padding: 0 24px;
}

/* 5. 首屏：图文并排 */
.hero {
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 48px 0;
}

.hero-text h2 {
  margin-top: 0;
  font-size: 2rem;
}

.avatar {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #0c6b5d;
}

/* 6. 按钮 */
.btn {
  display: inline-block;
  padding: 12px 24px;
  background-color: #0c6b5d;
  color: #fff;
  border-radius: 8px;
  text-decoration: none;
}

.btn:hover {
  background-color: #094f45;
}

/* 7. 每个区块的间距 */
.section {
  padding: 40px 0;
  border-top: 1px solid #d8d8cf;
}

.section h2 {
  color: #0c6b5d;
}

/* 8. 作品卡片墙：三列网格 */
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.card {
  background-color: #fff;
  padding: 20px;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.card h3 {
  margin-top: 0;
}

/* 9. 联系清单 */
.contact-list {
  padding-left: 1.2rem;
}

/* 10. 页尾 */
.site-footer {
  margin-top: 40px;
  padding: 24px;
  text-align: center;
  background-color: #16212a;
  color: #f7f7f2;
  font-size: 0.9rem;
}

/* 11. 手机版：屏幕宽度 700px 以下 */
@media (max-width: 700px) {
  .site-header {
    justify-content: center;
    padding: 20px;
  }

  .hero {
    flex-direction: column;
    text-align: center;
    padding: 32px 0;
  }

  .cards {
    grid-template-columns: 1fr;
  }
}
```

保存后刷新浏览器。你会看到：深色的页首、左右排开的导航；首屏是“左边文字、右边圆形头像”；作品区是三张白色卡片并排；页尾是深色的一条。把窗口拉窄到 700px 以下，首屏变成上下排列、卡片变成单列。

**这段 CSS 用到了哪些章节学的东西？**

| 这一段 | 用到的观念 |
| --- | --- |
| `* { box-sizing: border-box; }` | 盒子模型（第 7 章） |
| `body` 的字体与颜色 | 继承、文字样式（第 6 章） |
| `.site-header` 的 `display: flex` | Flexbox（第 8 章） |
| `.nav-list a:hover` | 选择器（第 6 章） |
| `.avatar` 的 `border-radius: 50%` | 圆角与图片裁切（第 7 章） |
| `.cards` 的 `display: grid` | Grid（第 8 章） |
| `@media (max-width: 700px)` | 响应式设计（第 9 章） |

:::tip[💡 小技巧]
CSS 的设计顺序可以照这样写：**重置 → 全站字体颜色 → 布局 → 各区块样式 → 响应式**。在每个区块前面加一行注释（例如 `/* 8. 作品卡片墙 */`），之后回来改的时候就知道每一段在做什么。
:::

:::warning[⚠️ 常见错误]
`style.css` 和 `index.html` 要放在**同一个文件夹**，`href="style.css"` 才找得到。图片放在 `images/` 文件夹，`src="images/avatar.jpg"` 也对应好。若某段 CSS 没生效，先按 `F12` 看 Elements 里有没有这条规则——多半是选择器名字打错（例如 `.nav-list` 写成 `.navlist`）或少了点 `.`。
:::

:::example[📝 例题 1：这段 CSS 为什么没效？]
**题目**：小美想让卡片有白底，她写了 `card { background-color: #fff; }`，但是没有效果。为什么？

**步骤**：

1. HTML 是 `<article class="card">`，这是一个 class。
2. CSS 写成 `card { ... }`，会被当成选择 `<card>` 这个元素的标签选择器，当然找不到。
3. 改法：加上点，`.card { background-color: #fff; }`。

**解答**：class 选择器前面要加 `.`，改成 `.card` 就会生效。
:::

:::example[📝 例题 2：给每张卡片加不同的颜色？]
**题目**：小美想把三张卡片的标题颜色分别设成不同颜色，但不想改 HTML。该怎么做？

**步骤**：

1. 可以用 `:nth-child()` 选择器：`.card:nth-child(1) { ... }`。
2. 或用后代选择器搭配 `:nth-child`。
3. 不过最好的做法是：“一致比花哨重要”，三张卡片用同一个颜色就好；真的要区分，就用 class 加在 HTML。

**解答**：可以用 `.card:nth-child(1) { ... }` 这种写法；但建议三张卡片统一色调，版面会更整齐。
:::

:::quiz[🧠 小测 10-3]
**1. 让 `.site-header` 的标题与导航“左右分开”的 CSS 是哪一组？**
- [x] `display: flex; justify-content: space-between;`
- [ ] `display: block; margin: 0 auto;`
- [ ] `position: fixed; z-index: 1;`

> 解析：Flexbox 的 `justify-content: space-between` 会把第一项与最后一项推到左右两端。

**2. `.cards { display: grid; grid-template-columns: repeat(3, 1fr); }` 的结果是什么？**
- [x] 三列、每列等宽的卡片墙
- [ ] 一列、三个卡片叠起来
- [ ] 两列的布局

> 解析：`repeat(3, 1fr)` 是三个等宽的列。

**3. 在 `@media (max-width: 700px)` 里写 `.cards { grid-template-columns: 1fr; }` 是为什么？**
- [x] 手机上把三列改成单列
- [ ] 让卡片变大张
- [ ] 把卡片隐藏起来

> 解析：窄屏幕上三列太挤，所以改成单列（`1fr`）让卡片一张一张往下排。
:::

## 10-4 响应式、检查与完成

最后一步是**检查**。在电脑上做完，也要确认手机、平板、大屏幕都没问题。

**检查清单**：

| 检查项目 | 怎么检查 |
| --- | --- |
| 手机版 | 按 `F12` → 手机模式 → 选 iPhone、Pixel 等机型，滚动看一遍 |
| 有没有水平滚动条 | 拉窄窗口，看下方有没有出现横向滚动条（不该有） |
| 图片 | 有没有破图、有没有变形、是否超出容器 |
| 链接 | 每个导航链接都能跳到对应的 `id`；外部链接写完整网址 |
| 标题层级 | 有没有跳级？`<h1>` 只有一个吗？ |
| `alt` | 每张图片都有 `alt`（装饰图片用 `alt=""`） |
| 对比 | 文字与背景的颜色对比够不够（深色字配浅色底、浅色字配深色底） |
| 键盘 | 按 `Tab` 能不能依序停在每个链接、按钮上 |
| HTML 验证 | 用 W3C validator 检查，应该没有错误 |

**修饰与加分（有时间再做）**：

- 在你的 CSS 里加 `html { scroll-behavior: smooth; }`，让 `#works` 的锚点跳转会“平滑地滚动过去”。
- 用 `:focus-visible` 做键盘焦点样式：`a:focus-visible { outline: 3px solid #f2c14e; outline-offset: 2px; }`。
- 在页尾的著作权符号用 `&copy;`（HTML 实体），不要直接打“©”。

**用浏览器的开发者工具看懂网页**：

1. `F12` → Elements：看 HTML 结构，鼠标移上去会看到盒子模型图。
2. `F12` → Console：如果画面坏了，先看这里有没有红字错误。
3. 在 Elements 里点两下可以**即时改文字**，用来测试某个文案长了好不好看；但这只是暂时的，真正的修改要回编辑器改源文件。

**接下来呢？** 你已经完成了第一个网站。想让它“上线”给别人看，需要一个告诉大家网址的地方：可以在 GitHub Pages 或 Cloudflare Pages 免费放一个静态网站（把 `my-website` 文件夹的文件上传上去），这部分属于“部署与上线”那份教材。想看更多 HTML 与 CSS，可以到 MDN Web Docs 查询（搜索“MDN 元素 说明”）。想让网页“动起来”——按钮会展开、表单会检查——接着可以读《JavaScript 入门》。

:::tip[💡 小技巧]
把整个 `my-website` 文件夹压缩成一个 zip 文件，另存一份在云端，这就是你的第一个“作品备份”。之后每改完一个版本就备份一次，需要时可以随时退回去——这是你最早学到的“版本控制”。
:::

:::warning[⚠️ 常见错误]
项目“做完”不是“写完最后一行”，而是“**在别人的设备上也能正常打开**”。上传或传文件给别人之前，先做三件事：在手机模式看一遍、把文件夹改个名字再打开确认路径没问题、把整个文件夹一起分享（不能只传 `index.html`，CSS 和图片都要）。
:::

:::example[📝 例题 1：手机上卡片变一栏了，但字太长？]
**题目**：小美的网页在手机上，卡片是单栏，但文字一行太长、读起来很累。她可以在 `@media` 里加什么？

**步骤**：

1. 行宽太长是因为没有宽度限制。
2. 可以在手机的 media query 里加 `main { padding: 0 16px; }` 或给 `p { max-width: 36em; }`。
3. 也可以在台式机版就给 `main` 设 `max-width: 960px`（她已经有了）。

**解答**：在 media query 里限制段落行宽（例如 `p { max-width: 36em; }`），或把 `main` 的左右 padding 设置好。
:::

:::example[📝 例题 2：这份检查清单哪里没过？]
**题目**：小华交出来的网页：导航栏的链接点下去没反应；图片有 `alt="图片"`；按下 `Tab` 什么都停不下来。请指出两个应该修的问题。

**步骤**：

1. 导航链接可能没写 `href="#works"`，或 `id` 拼错 → 检查两者是否一致。
2. `alt="图片"` 没有说明图片内容 → 改成具体的描述或 `alt=""`。
3. `Tab` 停不下来 → 可能把链接写成 `<div>` 而不是 `<a>`，或把链接的颜色和背景设成一样。

**解答**：修好导航的 `href` 与 `id`；把 `alt` 改成有意义的描述；确认可点的元素是 `<a>` 或 `<button>`。
:::

:::quiz[🧠 小测 10-4]
**1. 检查手机版最方便的办法是什么？**
- [x] 按 `F12` 打开开发者工具，切换手机模式
- [ ] 把电脑重新开机
- [ ] 把窗口缩到最小

> 解析：开发者工具提供多种手机机型的模拟，可以即时看到 media query 的效果。

**2. 下列哪一个是“该修”的问题？**
- [x] 手机上出现水平滚动条
- [ ] 页面用深色背景
- [ ] 卡片有圆角

> 解析：出现水平滚动条代表有元素超出画面，是布局错误；深色背景与圆角只是设计选择。

**3. 如果想让页尾的著作权符号正确显示，应该用哪一种写法？**
- [x] `&copy;`
- [ ] `©` 直接在 HTML 里打
- [ ] `(c)`

> 解析：`&copy;` 是 HTML 实体字符引用，浏览器会显示出 ©，四语系与各种编码都好读。
:::

:::try[🧪 试试看]
照着 10-2 与 10-3 把作品集做出来（可以改成你自己的内容：名字、自我介绍、三个作品）。做到能打开看到深色页首、首屏图文并排、三列卡片之后，按 `F12` 切到手机模式，用两种不同的手机尺寸各测一次。
:::

:::challenge[🔥 挑战题]
把作品集升级成一个**小型多页网站**：新增 `about.html` 和 `projects.html`，三个文件都用同一份 `style.css`。导航栏改成连到真正的页面（而不是 `#锚点`）。最后把文件夹压缩成 `my-website.zip`，拿给一位朋友，请他在自己的电脑上解压并打开 `index.html`，看看能不能正常显示——如果他那边的图片或样式不见了，就是路径写错了。
:::

:::key[🔑 名词卡]
**线框图**：用线条画出页面区块位置的草图。**断点**：布局切换的宽度，例如 700px。**`:hover`**：鼠标移上去时的样式。**项目文件夹**：放着 HTML、CSS 与图片的文件夹，分享时要整个带走。**响应式检查**：用开发者工具的手机模式确认布局。**HTML 验证器**：检查 HTML 结构的工具。**`scroll-behavior: smooth`**：让锚点跳转是平滑滚动。**`:focus-visible`**：键盘焦点时才显示的样式。
:::

:::exam[🏆 大测：第 10 章]
**1. 做一个网页项目，第一步应该做什么？**
- [x] 列内容清单、画线框图
- [ ] 先写 CSS
- [ ] 先上线

> 解析：先确定内容与布局，再写 HTML 与 CSS 才不会一直重做。

**2. 这份作品集的 `<head>` 里，四行关键分别是什么？**
- [x] `charset`、`viewport`、`title`、`link rel="stylesheet"`
- [ ] `<h1>`、`<h2>`、`<p>`、`<img>`
- [ ] `<header>`、`<nav>`、`<main>`、`<footer>`

> 解析：这四行在 `<head>`：编码、窗口设置、网页标题、CSS 链接；后两者一个是 HTML 内容、一个是 body 的结构。

**3. 作品集页首的“网站名称在左、导航在右”是用哪一个做法？**
- [x] `.site-header { display: flex; justify-content: space-between; }`
- [ ] `.site-header { display: block; }`
- [ ] `.site-header { position: fixed; }`

> 解析：Flexbox 的 `justify-content: space-between` 把两个子元素推到左右两端。

**4. `.cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }` 是什么布局？**
- [x] 三列等宽、间距 20px 的卡片墙
- [ ] 三行等高的清单
- [ ] 只有一张卡片

> 解析：`repeat(3, 1fr)` 是三个等宽列，`gap: 20px` 是列与列的间距。

**5. 在手机的 media query 里，`.hero` 用哪一组样式可以把“图文并排”变成“上下排列”？**
- [x] `flex-direction: column;`
- [ ] `flex-direction: row;`
- [ ] `display: none;`

> 解析：`flex-direction: column` 让 Flexbox 的项目从横排变竖排；`display: none` 是把内容藏起来。

**6. 为什么在 CSS 最上面要写 `* { box-sizing: border-box; }`？**
- [x] 让设置的宽高包含 padding 与 border，大小比较好算
- [ ] 让所有文字变粗
- [ ] 把所有元素隐藏起来

> 解析：`border-box` 让宽度包含内边距与边框，`width` 设多少就是多少。

**7. 检查响应式布局最方便的工具是什么？**
- [x] 浏览器开发者工具（`F12`）的手机模式
- [ ] Word 的页面设置
- [ ] 计算器

> 解析：开发者工具可以模拟多种手机尺寸，即时看到 media query 的效果。

**8. 下列哪一项**不是**完成作品集前该做的检查？**
- [x] 把图片全部删掉
- [ ] 检查手机版有没有水平滚动条
- [ ] 确认每个导航链接都跳到正确的 `id`

> 解析：删掉图片会让作品集少内容；检查滚动条、链接与图片都是必要的确认。

**9. 想让页内锚点的跳转是平滑滚动，可以加哪一行 CSS？**
- [x] `html { scroll-behavior: smooth; }`
- [ ] `html { overflow: hidden; }`
- [ ] `html { font-size: 0; }`

> 解析：`scroll-behavior: smooth` 让锚点跳转以平滑滚动的方式进行。

**10. 要让作品集可以在别人的电脑上正常显示，分享时应该怎么做？**
- [x] 把整个项目文件夹（HTML、CSS、图片）一起压缩给对方
- [ ] 只传 `index.html`
- [ ] 只传 CSS 文件

> 解析：网页需要 HTML、CSS 与图片，缺一个就会破图或没样式；整个文件夹一起分享才完整。
:::
