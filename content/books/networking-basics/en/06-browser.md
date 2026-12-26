---
title: 'What the Browser Does'
order: 6
level: 2
minutes: 22
summary: 'Starting from the first received byte, trace how the browser parses HTML into the DOM, combines CSS to compute layout, runs JavaScript, paints pixels, and leverages browser caching and validation to make repeat visits dramatically faster.'
---

:::note[📌 Chapter Highlights]
The first five chapters focused on "getting data to the browser": DNS, TCP, HTTP, and HTTPS. Once response bytes arrive, the browser's real work begins. It turns text markup into a structured tree, applies styles, computes positions and sizes, runs scripts, paints pixels onto the screen, and smartly caches assets to avoid redownloading. After this chapter, you will understand every stage of the critical rendering path, why one CSS tweak can stutter a page, and what happens when you hit Reload.
:::

## 6-1 Parsing HTML and Building the DOM

HTML arrives as raw bytes. The browser decodes bytes into characters (e.g., UTF-8), **tokenizes** markup like `<div>`, `class="card"`, and text, and builds a tree reflecting tag nesting: the **DOM (Document Object Model)**. The DOM is a live object tree accessible to JavaScript—every element is a node, so scripts can add, remove, or modify nodes to update the page.

HTML parsing is famously **forgiving**: unclosed tags or misplaced quotes don't halt execution like a compiler error; instead the browser applies error-recovery rules to guess intent and patch the tree. That is why sloppy HTML can behave slightly differently across browsers.

| Stage | Input | Output | Key Details |
| --- | --- | --- | --- |
| Decode | Byte stream | Character stream | Encoding from `Content-Type` or `<meta charset>` |
| Tokenize | Characters | Tokens | Recognizes start tags, end tags, attributes, text, comments |
| Tree building | Token sequence | DOM tree | Creates nodes and parent-child relations |
| Subresource loading | Links in DOM | Extra requests | Dispatches fetches for `<img>`, `<link>`, `<script>` |

Parsing is **streaming**: the browser decodes and builds parts of the tree as bytes arrive without waiting for the entire file. A **preload scanner** also peeks ahead to kick off requests for images, stylesheets, and scripts early.

- **DOM underpins rendering and scripts**: Layout and JS both read/write this tree.
- **`<script>` can block parsing**: Classic synchronous scripts pause HTML parsing until downloaded and executed.
- **`defer` and `async` ease blocking**: Both download in the background; `defer` runs in order after parsing finishes, while `async` runs immediately upon download with no guaranteed order.
- **Two key events**: `DOMContentLoaded` fires when the DOM is ready (doesn't wait for images); `load` waits for all subresources.

:::tip[💡 Quick Tip]
Inspect the real DOM in DevTools' "Elements" panel rather than viewing raw source—that way you can spot whether the browser automatically fixed misplaced tags like a `<div>` directly inside a `<table>`.
:::

:::warning[⚠️ Common Mistakes]
Equating raw HTML source with the DOM. Source is server text; the DOM is the parsed, auto-repaired, JS-modified tree. Also, `DOMContentLoaded` does not mean "everything finished loading"—images and subresources finish by the `load` event.
:::

:::example[📝 Example 1: Tracing Parse Order and Subresource Fetches]
**Question**: `<head>` contains `<link rel="stylesheet" href="a.css">` and `<script src="b.js"></script>`; `<body>` has `<img src="pic.png">`. Explain what happens up to `DOMContentLoaded` and which requests the preload scanner might send early.

**Steps**:

1. Decoding and tokenizing HTML encounters `<link>` and requests `a.css`.
2. Hitting synchronous `<script src="b.js">` pauses parsing until `b.js` downloads and runs.
3. CSS blocks rendering (and often delays script execution until CSSOM is ready).
4. Reaching `<img>` requests `pic.png`; preload scanner may have already fetched `b.js` and `pic.png` earlier.
5. Once HTML parsing and blocking scripts complete, `DOMContentLoaded` fires regardless of whether `pic.png` finished.

**Answer**: Parse HTML → load CSS / run sync script → finish DOM → fire `DOMContentLoaded`. The preload scanner can fetch `a.css`, `b.js`, and `pic.png` ahead of time.
:::

:::example[📝 Example 2: `defer`, `async`, and Events]
**Question**: A page has `<script src="first.js" defer></script>` and `<script src="second.js" async></script>`. If `second.js` finishes downloading first, is execution order guaranteed? Compare `DOMContentLoaded` and `load`.

**Steps**:

1. `defer` downloads in the background and **always executes in order after parsing completes**.
2. `async` executes **immediately upon download**, potentially before or after `defer`, interrupting parsing with no order guarantee.
3. `DOMContentLoaded` waits for `defer` scripts, not images.
4. `load` waits for all resources including images, stylesheets, and `async` scripts.

**Answer**: `second.js` (`async`) can run before `first.js` (`defer`)—order is not guaranteed relative to each other. `DOMContentLoaded` waits for DOM + `defer`; `load` waits for everything.
:::

:::quiz[🧠 Quiz 6-1]
**1. What is the right order for turning HTML bytes into a DOM tree?**
- [x] Decode to characters → tokenize → build nested node tree
- [ ] Build DOM tree → tokenize → decode
- [ ] Treat raw HTML text directly as DOM

> Explanation: Bytes are decoded by charset, tokenized, and assembled into the DOM tree.

**2. Which statement about `<script>` tags is correct?**
- [x] Classic sync scripts pause parsing until downloaded and executed
- [ ] No script ever affects parsing
- [ ] `async` scripts always run in document order

> Explanation: Sync scripts block parsing; `async` runs ASAP unordered; `defer` runs in order after parsing.

**3. What does `DOMContentLoaded` signal?**
- [x] DOM is built; does not wait for all images or subresources
- [ ] All images and stylesheets finished downloading
- [ ] TLS handshake just finished

> Explanation: `DOMContentLoaded` fires when DOM and `defer` scripts are ready; `load` waits for all subresources.
:::

## 6-2 CSS and Layout Calculation

The DOM alone lacks appearance and geometry. The browser parses CSS into the **CSSOM (CSS Object Model)**, merges DOM + CSSOM into a **render tree** (visible nodes only; `display: none` is excluded while `::before`/`::after` are included), then runs **layout (reflow)** to calculate positions and sizes, **paint** to draw text/colors/shadows, and **composite** to stack layers on the GPU for display.

| Stage | Basis | Output | Typical Triggers |
| --- | --- | --- | --- |
| Parse CSS → CSSOM | Stylesheets, inline styles | Style rule tree | Initial stylesheet load |
| Build render tree | DOM + CSSOM | Visible nodes + computed styles | DOM or style changes |
| Layout / Reflow | Render tree + viewport | Positions and dimensions | Changing width/height, fonts, adding/removing nodes, resizing |
| Paint | Geometry + appearance | Drawing commands / bitmaps | Changing color, background, box-shadow |
| Composite | Layers + stacking order | Final pixels | `transform`, `opacity` |

The **critical rendering path** covers the steps from receiving HTML/CSS/JS to first paint. **CSS is render-blocking**: browsers wait for CSSOM before painting to avoid flashing unstyled content and repainting twice. That's why stylesheets belong in `<head>`.

Property changes carry vastly different costs:

- **Composite only**: `transform`, `opacity` (smoothest; ideal for animations).
- **Triggers paint**: `color`, `background-color`, `box-shadow`.
- **Triggers layout**: `width`, `height`, `font-size`, `margin`, adding/removing nodes (costliest; cascades).

:::tip[💡 Quick Tip]
Record an interaction in DevTools' "Performance" panel to see purple (Layout) and green (Paint) bars. If an animation stutters, swap `width`/`top` animations for `transform: translateX(...)`. Turn on "Paint flashing" in the Rendering panel to spot repeated repaints visually.
:::

:::warning[⚠️ Common Mistakes]
Assuming all CSS changes cost the same. `opacity` is cheap (composite only), whereas `width` triggers expensive reflow. Also, `display: none` omits nodes from the render tree (no space taken), while `visibility: hidden` keeps space reserved.
:::

:::example[📝 Example 1: Evaluating Animation Cost]
**Question**: An animation modifies `left` and `width` every frame and stutters. Explain which stages trigger and suggest a faster approach.

**Steps**:

1. `width` changes geometry → layout, paint, composite.
2. `left` changes position → layout, paint, composite.
3. Doing reflow every frame burdens the main thread and drops frames.
4. Replacing displacement with `transform: translateX(...)` skips layout and runs on the compositor.

**Answer**: `width` and `left` trigger layout → paint → composite; use `transform` to stay in composite only for smooth animations.
:::

:::example[📝 Example 2: Why Stylesheets Block Rendering]
**Question**: Moving `<link rel="stylesheet">` before `</body>` caused a brief flash of unstyled text. Why?

**Steps**:

1. Render tree requires both DOM and CSSOM.
2. Placing CSS at the bottom delays CSSOM creation while HTML is already parsed.
3. Painting early causes FOUC (Flash of Unstyled Content); waiting delays first paint.
4. Moving critical CSS back to `<head>` fixes both.

**Answer**: CSSOM is required for the render tree; place critical stylesheets in `<head>` to load early and prevent flashing.
:::

:::quiz[🧠 Quiz 6-2]
**1. Which two trees merge to form the render tree?**
- [x] DOM and CSSOM
- [ ] DOM and TCP segments
- [ ] Raw HTML and Cookies

> Explanation: The render tree combines structure (DOM) and style (CSSOM) for visible nodes only.

**2. Which property typically triggers ONLY composite, making it best for smooth animations?**
- [x] `transform`
- [ ] `width`
- [ ] `font-size`

> Explanation: `transform` and `opacity` run mostly on the compositor; `width` and `font-size` trigger layout.

**3. Which statement about `display: none` vs. `visibility: hidden` is correct?**
- [x] The former is omitted from the render tree and takes no space; the latter still reserves layout space
- [ ] Neither takes space
- [ ] Both enter the render tree and take space

> Explanation: `display: none` removes the element from layout entirely; `visibility: hidden` simply skips painting.
:::

## 6-3 JavaScript and Rendering

JavaScript runs on the browser's single **main thread**, shared with parsing, styling, layout, and painting. Long synchronous tasks freeze the page. The **event loop** coordinates execution: synchronous code runs first, then callbacks from the **microtask queue** (Promises, higher priority), followed by the **task queue** (clicks, timers, network responses) before the next render.

Reading a geometric property right after mutating styles in a loop (e.g., reading `offsetHeight` then setting `style.height`) triggers **forced synchronous layout (layout thrashing)**, forcing repeated reflows.

| Mechanism | Role | Impact on Rendering |
| --- | --- | --- |
| Main thread | Parsing, style, layout, paint, and JS | Long tasks freeze the UI |
| Event loop | Schedules sync code and async callbacks | Controls callback timing |
| Microtask queue | Promise callbacks; higher priority than tasks | Drained before next render |
| `requestAnimationFrame` | Runs animation updates before next paint | Synced with display refresh rate |
| Web Worker | Background thread for computation | Cannot touch DOM; frees main thread |

Modern frameworks batch DOM updates by diffing state. Server-side rendering (SSR) sends initial HTML for fast display, then runs **hydration** so client-side JS attaches interactivity.

- **Separate reads from writes** to avoid layout thrashing.
- **Animate with `requestAnimationFrame`** instead of `setInterval`.
- **Offload heavy compute to Web Workers**.
- **Audit third-party scripts** that often block initial paint.

:::tip[💡 Quick Tip]
Spot "long tasks" (>50 ms) in DevTools' Performance panel to pinpoint sluggish JS. Dense stacks of purple Layout bars reveal layout thrashing.
:::

:::warning[⚠️ Common Mistakes]
Thinking JS is multithreaded and won't freeze rendering. The JS main thread is single-threaded and shared with rendering; Web Workers run in the background but **cannot access the DOM directly**. Also, avoid `setInterval(fn, 16)` for animations—use `requestAnimationFrame`.
:::

:::example[📝 Example 1: Fixing Layout Thrashing]
**Question**: Why is this loop slow, and how would you rewrite it?

```js
for (let i = 0; i < 50; i++) {
  element.style.height = element.offsetHeight + 10 + 'px';
}
```

**Steps**:

1. `offsetHeight` demands the latest layout value.
2. Setting `style.height` just before invalidates layout, forcing a reflow on every read.
3. 50 iterations trigger dozens of forced reflows.
4. Read once before updating, then write once.

**Answer**:

```js
const start = element.offsetHeight;
element.style.height = start + 500 + 'px';
```
:::

:::example[📝 Example 2: Event Loop Execution Order]
**Question**: `setTimeout(() => console.log('timer'), 0)` and `Promise.resolve().then(() => console.log('Promise'))` follow synchronous code. What prints first, and what happens if sync code takes too long?

**Steps**:

1. Sync code finishes completely first.
2. Microtask queue drains next → `'Promise'`.
3. Task queue runs after → `'timer'`.
4. Long sync code delays microtasks, timers, and rendering alike.

**Answer**: Sync code → `Promise` → `timer`. Microtasks outrank regular tasks.
:::

:::quiz[🧠 Quiz 6-3]
**1. How do JavaScript execution and rendering relate in browsers?**
- [x] They share the main thread; long sync scripts block rendering
- [ ] They run on completely separate main threads
- [ ] Rendering never waits for JavaScript

> Explanation: Both run on the single main thread, so long tasks stall UI updates.

**2. Repeatedly reading geometry right after writing styles causes:**
- [x] Forced synchronous layout (layout thrashing)
- [ ] Automatic Web Worker spawning
- [ ] Disabled CSS parsing

> Explanation: Reading geometry forces pending layout recalculations immediately, hurting performance.

**3. Best practice for smooth animations:**
- [x] `requestAnimationFrame` with `transform` / `opacity`
- [ ] `setInterval(fn, 16)` mutating `width`
- [ ] Adding/removing DOM nodes on every timer tick

> Explanation: `requestAnimationFrame` syncs with screen refreshes, and `transform`/`opacity` stay on the compositor.
:::

## 6-4 Caching and Revalidation

Downloading assets on every visit wastes bandwidth and hurts speed. **Browser caching** stores responses in memory or on disk (and **Service Workers** let JS intercept requests for offline caching).

The server's **`Cache-Control`** header governs storage and freshness:

| Directive | Meaning | Typical Use |
| --- | --- | --- |
| `max-age=3600` | Fresh for 1 hour; use directly | Rarely changing static assets |
| `no-cache` | May store, but must revalidate before every use | HTML that updates often |
| `no-store` | Never store | Sensitive data, login pages |
| `public` | Storable by shared caches (like CDNs) | Public static files |
| `private` | Storable only in the user's browser | Personalized responses |
| `immutable` | Won't change while valid; skip revalidate on reload | Content-hashed assets |

When a cached item becomes **stale**, the browser **revalidates** it instead of redownloading blindly:

- **`ETag` / `If-None-Match`**: Server assigns a resource tag; browser sends `If-None-Match: <old>`. If unchanged, server returns **`304 Not Modified`** (empty body).
- **`Last-Modified` / `If-Modified-Since`**: Compares timestamps (second precision); returns 304 if unchanged. `ETag` takes precedence when both exist.

| User Action | Typical Browser Behavior |
| --- | --- |
| Revisit within freshness window | Reads from cache; zero requests |
| Reload | Sends conditional request (`If-None-Match`, etc.); gets 304 if unchanged |
| Hard Reload | Bypasses cache and downloads fresh copy |
| Incognito mode | Starts without existing disk cache; wipes on close |

Cache entries are keyed by method + URL (plus headers named in `Vary`, e.g., `Vary: Accept-Encoding`). That is why **content-hashed filenames** (like `app.a1b2c3.js`) with long `max-age` are the modern gold standard: changing content changes the URL, invalidating cache naturally.

:::tip[💡 Quick Tip]
Toggle "Disable cache" in DevTools' Network panel to simulate first visits. Size values like `(disk cache)`, `(memory cache)`, or status `304` reveal hits vs. revalidations.
:::

:::warning[⚠️ Common Mistakes]
Thinking `no-cache` forbids caching—it means **"store, but revalidate before use."** `no-store` is what forbids storage entirely. Also, users seeing stale assets after deploys usually stems from long TTLs without changing URLs/hashes.
:::

:::example[📝 Example 1: Reading Cache Headers and 304]
**Question**: A CSS file returns `Cache-Control: max-age=3600` and `ETag: "v3"`. What happens when revisiting after 10 minutes vs. reloading after 2 hours?

**Steps**:

1. After 10 min: within `max-age=3600`, fresh—used directly with zero requests.
2. After 2 hrs: stale; reload sends `If-None-Match: "v3"`.
3. Unchanged → `304 Not Modified`, reusing local copy.
4. Changed → `200 OK` with new body and new `ETag`.

**Answer**: Zero requests at 10 minutes; conditional revalidation at 2 hours yielding 304 if unchanged or 200 if updated.
:::

:::example[📝 Example 2: Cache Strategy for Static Assets]
**Question**: Recommend `Cache-Control` headers for `app.8f3a21.js` (content-hashed) and `index.html`.

**Steps**:

1. `app.8f3a21.js`: URL changes whenever content changes → `Cache-Control: public, max-age=31536000, immutable`.
2. `index.html`: references hashed assets and must update promptly → `Cache-Control: no-cache`.

**Answer**: Long immutable caching for hashed JS; `no-cache` revalidation for `index.html`—fast repeat loads with instant reliable updates.
:::

:::quiz[🧠 Quiz 6-4]
**1. What does `Cache-Control: no-cache` mean?**
- [x] May store, but must revalidate with the server before every use
- [ ] Forbids storing anywhere
- [ ] Never expires

> Explanation: `no-cache` requires revalidation; `no-store` forbids storage.

**2. What does `304 Not Modified` indicate?**
- [x] Resource unchanged; reuse local cached copy without re-downloading the body
- [ ] Malformed request
- [ ] Connection refused

> Explanation: 304 confirms freshness with an empty body to save bandwidth.

**3. Why append content hashes to static filenames (e.g., `app.a1b2c3.js`) with long TTLs?**
- [x] Content changes change the filename/URL, keeping caches safe and long-lived without stale reads
- [ ] Shrinks file size
- [ ] Bypasses HTTPS

> Explanation: Content addressing guarantees "same URL = same bytes," isolating versions cleanly.
:::

:::try[🧪 Try It Out]
Open DevTools → Network, check "Disable cache," and reload a favorite site, noting status codes, sizes, and times. Uncheck "Disable cache" and reload again to spot `(disk cache)`, `(memory cache)`, and `304`. Then toggle `display` vs. `opacity` in the Elements panel with "Paint flashing" turned on to compare repaint areas.
:::

:::challenge[🔥 Challenge]
Profile a slow webpage load in the Performance panel: ① Which resource caused the longest wait before first paint (blocking CSS or sync JS)? ② Are there >50 ms long tasks or dense purple Layout blocks? ③ If a sync script became `defer` or a `width` animation became `transform`, which stage improves? Propose three prioritized optimizations grounded in the critical rendering path and caching.
:::

:::key[🔑 Glossary Card]
**DOM**: Tree built from parsed HTML for JS manipulation. **CSSOM**: Tree of parsed CSS rules and cascade. **Render tree**: Combined visible nodes from DOM + CSSOM. **Layout / Reflow**: Computing node positions and sizes. **Paint**: Turning geometry/styles into draw calls. **Composite**: Layering bitmaps onto the screen. **Critical rendering path**: Required steps before first paint. **Event loop**: Coordinates sync code and async callbacks. **Layout thrashing**: Repeated reflows from interleaved geometry reads/writes. **Browser cache**: Local response storage. **`Cache-Control`**: Header governing storage and freshness. **`ETag` / `If-None-Match`**: Tag-based cache revalidation. **`304 Not Modified`**: Unchanged response omitting body. **Service Worker**: Background script customizing caching and offline support.
:::

:::exam[🏆 Chapter 6 Exam]
**1. Proper order for turning HTML into the DOM:**
- [x] Decode bytes → tokenize → build node tree
- [ ] Build tree → decode → tokenize
- [ ] Use raw HTML text directly

> Explanation: Bytes decode per charset, tokenize, and assemble into a nested DOM tree.

**2. How do browsers handle unclosed tags during HTML parsing?**
- [x] Apply error-recovery rules to repair the tree without halting
- [ ] Halt with a syntax error
- [ ] Display the file as plain text

> Explanation: HTML parsers are intentionally forgiving.

**3. Which statement about `<script defer>` and `<script async>` is right?**
- [x] `defer` runs in order after parsing; `async` runs ASAP upon download unordered
- [ ] Both guarantee document order
- [ ] `async` blocks parsing until execution finishes

> Explanation: `defer` preserves order post-parse; `async` runs unordered as soon as ready.

**4. What merges to build the render tree?**
- [x] DOM and CSSOM
- [ ] DOM and DNS records
- [ ] CSSOM and TLS certificates

> Explanation: Structure + styles, excluding `display: none` nodes.

**5. Which property change most likely needs ONLY composite?**
- [x] `opacity`
- [ ] `width`
- [ ] `margin`

> Explanation: `opacity` and `transform` stay on the compositor.

**6. Which is true about `display: none`?**
- [x] Omitted from render tree and takes no layout space
- [ ] In render tree, reserves space, not painted
- [ ] Triggers a JS error

> Explanation: `display: none` removes it from layout; `visibility: hidden` keeps space.

**7. What happens when a 300 ms synchronous JS task occupies the main thread?**
- [x] Parsing, styling, layout, and paint are delayed; UI freezes
- [ ] Web Workers take over rendering
- [ ] Browser kills the script automatically

> Explanation: JS and rendering share the main thread.

**8. Interleaving `offsetHeight` reads and `style.height` writes in a loop causes:**
- [x] Layout thrashing, hurting performance
- [ ] Automatic GPU compositing
- [ ] Higher cache hit rate

> Explanation: Separate reads from writes to prevent repeated forced reflows.

**9. What does `Cache-Control: no-cache` mean?**
- [x] Store, but revalidate before every use
- [ ] Never store anywhere
- [ ] Never expires

> Explanation: `no-cache` means revalidate; `no-store` forbids storage.

**10. What does `304 Not Modified` mean after sending `If-None-Match: "v3"`?**
- [x] Unchanged; reuse local copy without re-sending body
- [ ] Access denied; log in again
- [ ] Internal server error

> Explanation: 304 confirms freshness with an empty body to save bandwidth.
:::
