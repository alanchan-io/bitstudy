---
title: 'Performance & Deployment Prep'
order: 9
level: 3
minutes: 23
summary: 'Start from how long users feel they wait, learn Core Web Vitals and how to measure them, speed things up with image optimization, caching, and compression, separate secrets from code using environment variables, and follow a pre-launch checklist to deliver your site safely to real users.'
---

:::note[📌 Chapter Overview]
All features work and every test is green. Now the questions become: "Will other people have to wait too long? Are data and secrets safe? What do we do if something goes wrong after launch?" This chapter shifts the focus from "we can build it" to "we build it well and ship it steadily". You will quantify speed with Core Web Vitals, apply targeted fixes with images and caching, manage per-environment settings with environment variables, and finally complete launch preparation using a checklist. By the end you can hand a local project confidently into real users' hands.
:::

## 9-1 Load Speed and Core Web Vitals

Speed is not an abstract "feels fast" — it is measurable. Google's **Core Web Vitals** focus on three things that directly affect user perception:

| Metric | What it measures | Good threshold | Intuitive meaning |
| --- | --- | --- | --- |
| LCP (Largest Contentful Paint) | When the largest block (often hero image or headline) appears | Within 2.5 s | "Has the main content arrived?" |
| INP (Interaction to Next Paint) | How quickly the page responds after a click or keypress | Within 200 ms | "Does it feel responsive?" |
| CLS (Cumulative Layout Shift) | Total amount of visible layout jumping during load | Below 0.1 | "Does what I'm about to click move away?" |

Other useful supporting metrics: **TTFB** (time to first byte, reflecting backend and network) and **FCP** (First Contentful Paint). Slow LCP usually means an oversized image or slow backend; poor INP usually means heavy JavaScript monopolizing the main thread; high CLS almost always comes from "images or fonts without reserved space pushing content down once loaded".

Measurement tools each serve a purpose:

- **Lighthouse**: simulates a phone and slow network in a lab environment, giving scores and concrete suggestions — ideal during development.
- **Browser Network tab**: observe queuing, download time, and size of each request to find the files dragging you down.
- **Real User Monitoring (RUM)**: collect metrics from real visitors, reflecting actual devices and networks across regions.

```html
<!-- Reserve image dimensions to prevent layout shift after load (improves CLS) -->
<img src="cover.jpg" width="1200" height="630" alt="Cover">
```

Two more common techniques: **code splitting** (loading only the JavaScript needed for the current page, fetching the rest on demand) and **lazy loading** (deferring off-screen images or components until scrolled near). Always measure before optimizing: tuning without data is just guessing.

:::tip[💡 Tip]
Set a "performance budget" for your project, e.g. homepage JavaScript under 200 KB and LCP under 2.5 s. Comparing against the budget on every commit prevents features from accumulating while performance quietly collapses. When measuring, enable the browser's Slow 4G simulation rather than judging only on fast local fiber.
:::

:::warning[⚠️ Common mistakes]
Judging "it's fast" solely from your own computer's high-speed network, ignoring that real visitors may use mid-range phones and unreliable mobile connections. The opposite mistake is chasing a perfect Lighthouse score by splitting code into tiny fragments and firing many requests, making the first paint slower — the goal is user perception, not the score itself.
:::

:::example[📝 Example 1: Reading a Lighthouse report and ranking fixes]
**Problem**: A homepage report shows LCP 4.8 s, INP 120 ms, CLS 0.25, with notes "hero image 3.2 MB, image dimensions not specified, render-blocking external font". Rank the improvements.

**Steps**:

1. LCP 4.8 s is the worst, with the 3.2 MB hero image as the main cause: compress it and switch to a modern format first.
2. CLS 0.25 exceeds the threshold: add `width` and `height` to images and reserve space for fonts to stop jumping immediately.
3. The external font blocks rendering: use `font-display: swap` or reduce the number of font files.
4. INP is already good, so leave the main thread alone for now.

**Solution**: Priority is "shrink hero image (LCP) → add dimensions (CLS) → adjust font loading", ranked by impact and effort — tackle the two most painful issues first.
:::

:::example[📝 Example 2: Diagnosing slow LCP]
**Problem**: Homepage LCP is high. The Network tab shows HTML arrived only at 1.8 s, then the hero image took another 2 s to download. Identify the bottleneck and propose fixes.

**Steps**:

1. HTML waited 1.8 s to arrive, meaning TTFB is high — the problem is backend processing or server response, not the frontend image.
2. Improve the backend first: cache homepage data, reduce unnecessary database queries, enable CDN or Gzip compression.
3. Once HTML arrives, the hero still takes 2 s; then apply image compression and `preload` to fetch it earlier.

**Solution**: Handle "backend first, frontend second": lower TTFB, then optimize the hero image. Reading the waterfall to see which comes first lets you treat the real cause instead of wasting effort.
:::

:::quiz[🧠 Quiz 9-1]
**1. Which Core Web Vital measures "how soon the page's main content appears"?**
- [x] LCP (Largest Contentful Paint)
- [ ] CLS (Cumulative Layout Shift)
- [ ] INP (Interaction to Next Paint)

> Explanation: LCP tracks when the largest content block is painted, directly reflecting how long users feel the page took to load.

**2. Missing `width` and `height` on an image most likely worsens which metric?**
- [x] CLS (Cumulative Layout Shift)
- [ ] TTFB
- [ ] INP

> Explanation: Without reserved dimensions the browser expands the layout once the image loads, pushing content around and raising CLS.

**3. Which tool best identifies "which file is slowing down the homepage"?**
- [x] The browser's Network tab waterfall
- [ ] Version-control commit history
- [ ] A list of database indexes

> Explanation: The Network tab shows each request's timing and size, directly pinpointing slow requests and large files.
:::

## 9-2 Images, Caching, and Compression

Once you know the bottleneck, three tools speed things up: **image optimization**, **caching**, and **compression**.

**Images** are often the heaviest homepage assets. Three things to do:

- Choose the right format: prefer WebP or AVIF for photos (often 20–30% smaller than JPEG); use SVG for icons.
- Serve the right size: use `srcset` so phones get small images and desktops get larger ones, avoiding "loading a 4K original on a phone".
- Add `loading="lazy"` to off-screen images and always specify `width` and `height` (also helping CLS).

```html
<img src="cover-800.webp"
     srcset="cover-400.webp 400w, cover-800.webp 800w, cover-1600.webp 1600w"
     sizes="(max-width: 600px) 400px, 800px"
     width="800" height="450" loading="lazy" alt="Article cover">
```

**Caching** embodies "compute once, don't recompute". Layers span browser to server:

| Layer | Mechanism | Typical use |
| --- | --- | --- |
| Browser cache | `Cache-Control`, `ETag` | Static JS, CSS, images |
| CDN | Edge-node storage | Images, static files, popular pages |
| App / DB cache | Redis, in-memory cache | Expensive queries, popular post lists |

**Compression** reduces bytes on the wire: enable Gzip or Brotli for text responses on the server, and minify plus tree-shake JavaScript and CSS at build time.

The trickiest caching problem is "users still see old files after an update". The solution is **fingerprinted filenames**: append a content hash at build time, e.g. `app.a3f9c2.js`, so a content change changes the filename and you can safely set long cache lifetimes; `index.html` carries no fingerprint and gets a short cache or `no-cache`, so it always points to the latest filenames.

```http
Cache-Control: public, max-age=31536000, immutable   # fingerprinted static assets
Cache-Control: no-cache                              # HTML entry, revalidate each visit
```

:::tip[💡 Tip]
Remember this pairing: "one-year immutable cache for fingerprinted static files, `no-cache` for the HTML entry". Returning visitors load instantly, and a new release immediately hands out new filenames without stale caches blocking updates.
:::

:::warning[⚠️ Common mistakes]
Setting a one-year cache on everything including `index.html`, so users do not see a redesigned site after launch; or the opposite, setting `no-cache` on everything and redownloading every time, throwing away caching entirely. Also avoid uploading a full-resolution original as a thumbnail, wasting bandwidth and slowing LCP.
:::

:::example[📝 Example 1: Optimizing a 3 MB homepage hero image]
**Problem**: The homepage hero is a 3 MB PNG served identically to phones and desktops, pushing LCP over the threshold. Propose a concrete optimization plan.

**Steps**:

1. Convert to WebP (or AVIF) and output 400 / 800 / 1600 px versions matched to actual display sizes.
2. Use `srcset` and `sizes` so each screen gets what it needs; do **not** add `loading="lazy"` to the hero because it is above the fold.
3. Add `width` and `height` to prevent CLS, and consider `<link rel="preload">` to fetch it earlier.

**Solution**:

```html
<img src="hero-800.webp"
     srcset="hero-400.webp 400w, hero-800.webp 800w, hero-1600.webp 1600w"
     sizes="(max-width: 600px) 400px, 800px"
     width="800" height="450" alt="Homepage hero">
```

Size drops from 3 MB to tens or hundreds of KB, phones no longer download unused pixels, and LCP improves noticeably.
:::

:::example[📝 Example 2: Designing a cache strategy for a new release]
**Problem**: A site just updated JavaScript and CSS, but some returning visitors still see the old interface. Design a caching strategy that cannot "stick" on old files.

**Steps**:

1. Have the build tool add a content hash to JS and CSS filenames, e.g. `main.d41d8c.js`.
2. Return `Cache-Control: public, max-age=31536000, immutable` for fingerprinted paths such as `/assets/*`.
3. Return `Cache-Control: no-cache` for `index.html` so it always checks the server for the latest version.
4. If API data changes frequently, give it a shorter `max-age` or validate with `ETag`.

**Solution**: Fingerprinted names make "new content = new URL", allowing long caching; HTML fetches the newest references on every visit, balancing speed with correctness.
:::

:::quiz[🧠 Quiz 9-2]
**1. Which HTML attributes let phones automatically pick smaller images?**
- [x] `srcset` with `sizes`
- [ ] `alt` alone
- [ ] `title`

> Explanation: `srcset` offers candidate sizes and `sizes` tells the browser the display width at each breakpoint, so it picks the best fit.

**2. Why can a content-fingerprinted filename like `app.a3f9c2.js` safely use a very long cache?**
- [x] When content changes the filename changes, so old and new content never share one URL
- [ ] Fingerprints automatically compress the file
- [ ] Browsers refuse to cache filenames containing dots

> Explanation: New versions have new URLs, so old caches naturally become unused; no need to shorten cache lifetimes to avoid stale files.

**3. What is the more appropriate cache setting for `index.html`?**
- [x] `no-cache` (revalidate with the server each visit)
- [ ] `max-age=31536000, immutable`
- [ ] No headers and no compression at all

> Explanation: HTML is the entry that loads other assets, so it must be able to point to the newest fingerprinted files promptly.
:::

## 9-3 Environment Variables and Configuration Management

The same code needs different settings locally, in testing, and in production: database locations, ports, third-party keys. Hardcoding them means editing code to switch environments and leaks secrets into version control. **Environment variables** inject settings from outside while code stays unchanged.

| Variable | Example | Secret? | Purpose |
| --- | --- | --- | --- |
| `PORT` | `3000` | No | Server listening port |
| `NODE_ENV` | `production` | No | Current execution environment |
| `DATABASE_URL` | `postgres://...` | Yes | Database connection and password |
| `SESSION_SECRET` | long random string | Yes | Signing and Session key |

The standard practice:

1. Put `.env.example` at the project root listing only "which variable names are needed" with placeholder values, and commit it.
2. Each person creates a local `.env` with real values, adds `.env` to `.gitignore`, and never commits it.
3. Production secrets are set in the hosting platform's dashboard (Secrets / Environment Variables) and injected at deploy time.
4. At startup, check that required variables exist and fail fast with a clear message if missing, so you never launch with bad config.

```env
# .env.example (committable)
PORT=3000
DATABASE_URL=postgres://user:password@localhost:5432/app
SESSION_SECRET=replace-with-a-long-random-string
```

```js
if (!process.env.DATABASE_URL || !process.env.SESSION_SECRET) {
  throw new Error('Missing required environment variables; check configuration');
}
```

One critical boundary: **the frontend also needs secret discipline**. With Vite, only variables prefixed with `VITE_` are bundled into frontend code and visible to anyone reading the source; private keys must never go there or appear in the frontend. Rotate keys periodically at deploy time and use distinct credentials per environment so a testing leak cannot affect production data.

:::tip[💡 Tip]
Treat `.env.example` as a "configuration manual": whenever you add an environment variable, update it and add the variable to the startup check. Team members clone the project and fill in the table to run it, without having to ask "what else do I need to set?"
:::

:::warning[⚠️ Common mistakes]
Committing `.env` to Git, or reusing development database passwords in production for convenience. The first leaves secrets permanently in version history, where they can still be recovered after deletion; the second lets a development mistake directly hit production data. Once a secret leaks, the first response is **rotation**, not merely deletion.
:::

:::example[📝 Example 1: Organizing environment variables for a project]
**Problem**: A site needs a port, a SQLite file path, a Session secret, and a third-party key. Separate public from secret, and write `.env.example` plus a startup check.

**Steps**:

1. Public: `PORT`, default `DB_PATH`. Secret: `SESSION_SECRET`, `API_KEY`, production `DATABASE_URL`.
2. `.env.example` holds names and dummy values and is committed; `.env` holds real values and is added to `.gitignore`.
3. On startup verify `SESSION_SECRET` and `API_KEY` exist and are long enough.

**Solution**:

```env
PORT=3000
DB_PATH=./data/app.db
SESSION_SECRET=replace-with-random-32-chars
API_KEY=replace-with-your-key
```

```js
const required = ['SESSION_SECRET', 'API_KEY'];
for (const k of required) if (!process.env[k]) throw new Error(`Missing ${k}`);
```

Settings are separated from code, so changing environments only changes configuration and keys cannot accidentally enter the repository.
:::

:::example[📝 Example 2: Handling an accidentally committed .env]
**Problem**: A colleague accidentally committed and pushed a `.env` containing the production database password. Write the correct response steps.

**Steps**:

1. Immediately **rotate** every leaked password and key at the database and third-party services (top priority: revoke old credentials).
2. Confirm `.gitignore` excludes `.env` and remove the file from the latest commit; if the secret entered history, rewrite history with a tool or at minimum have everyone re-clone.
3. Check access logs for anomalies and introduce pre-commit checks (such as a pre-commit hook) for the team.

**Solution**: The key is "rotate first, clean up second"; deleting the file without changing the password leaves the old credential valid and the risk unresolved.
:::

:::quiz[🧠 Quiz 9-3]
**1. What is the correct division of labor between `.env` and `.env.example`?**
- [x] Commit `.env.example` listing variable names; keep real values in `.env` and do not commit it
- [ ] Commit both to ease collaboration
- [ ] Commit neither and communicate verbally

> Explanation: The example file tells the team which settings exist; real values (especially secrets) stay local and in platform environments.

**2. With Vite, why must private keys not go into `VITE_`-prefixed environment variables?**
- [x] They are bundled into frontend code and directly visible to users
- [ ] The frontend does not support environment variables
- [ ] `VITE_` variables cannot be read at build time

> Explanation: Frontend code is downloaded to the browser, so anything bundled in is effectively public; secrets belong only on the backend.

**3. What is the top-priority action when a secret is accidentally pushed to the repository?**
- [x] Immediately rotate all leaked passwords and keys
- [ ] Just delete the file
- [ ] Wait a few days to see if anything looks abnormal

> Explanation: History may already be cached or cloned; deleting a file does not revoke a credential, only rotation stops misuse.
:::

## 9-4 Pre-Launch Checklist

Launching is not merely "uploading files" but a series of confirmations. Organizing items into a checklist and ticking them through avoids the oversight of "the page opened, so we're done".

| Area | Check item | Why it matters |
| --- | --- | --- |
| Domain & connection | DNS resolves correctly, HTTPS and automatic certificate renewal enabled | Protects data in transit and avoids browser warnings |
| Configuration | Secrets in environment variables, `NODE_ENV=production` | Prevents leakage and launching in development mode |
| Database | Migrations applied, scheduled backups, connection points to production DB | Prevents data loss or writing to the wrong environment |
| Quality | CI passing, tests green, production build succeeds | Blocks known defects |
| Security | Security headers, rate limiting, admin MFA | Reduces common attack surface |
| Observability | Error tracking, logs, health-check endpoint | Lets you detect and locate problems immediately |
| Contingency | Rollback plan and post-launch verification steps | Reduces downtime and blast radius |

A few often-overlooked details:

- **Security headers**: `Strict-Transport-Security` (enforce HTTPS), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and CSP from Chapter 7.
- **Health-check endpoint**: e.g. `GET /health` returning `200` and a simple status so the platform or monitoring can confirm the process is alive.
- **Rollback plan**: decide in advance "if the new version misbehaves, how do we return to the last working version", and whether database schema changes remain compatible with the old code.

After launch, run a **smoke test**: actually open the homepage, log in, and perform one core operation to confirm the key paths truly work in production, then watch error logs and performance metrics for a while.

:::tip[💡 Tip]
Rehearse a full launch in the staging environment using the same settings, migrations, and deployment steps as production. Walking through the whole runbook exposes environment differences such as "worked locally but cannot reach the database in production" ahead of time.
:::

:::warning[⚠️ Common mistakes]
Running unbacked-up schema changes directly against the production database, or never looking at logs and monitoring after deployment. The first is hard to recover from when something fails; the second lets errors grow silently before users complain. Launch is the start of observation, not the end.
:::

:::example[📝 Example 1: Ordering checks for a first launch]
**Problem**: Chen is deploying a reading-notes site for the first time. Tasks: set domain and HTTPS, run CI, back up and migrate the database, inject environment variables, set up error monitoring, and run a smoke test. Arrange a reasonable order and explain why.

**Steps**:

1. Run CI and tests first to ensure the code itself is sound.
2. Configure production environment variables (secrets injected by the platform), back up the database, then run migrations.
3. Set up the domain, HTTPS, and security headers, and complete deployment.
4. Enable error monitoring and health checks, then run a smoke test and keep observing.

**Solution**: Follow "verify code → prepare data and config → deploy → observe and verify", completing each step before the next so problems are caught at the earliest, easiest stage to fix.
:::

:::example[📝 Example 2: Designing rollback and post-launch verification]
**Problem**: After a new release, the login API suddenly returns 500. Explain how to roll back quickly and what verification before launch could have caught it earlier.

**Steps**:

1. If the platform supports it, immediately switch deployment back to the last working version (redeploy the previous image or commit).
2. If this release changed the database schema, confirm the old code remains compatible or run a reverse migration.
3. Inspect error logs to locate the cause, fix it, and go through CI and deployment again.
4. Prepare a smoke-test checklist (homepage, login, posting) and health checks before launch and execute them immediately after deploy.

**Solution**: The essence of rollback is "having the previous version ready to restore at any time" plus "backward-compatible database changes"; combined with immediate smoke testing, this minimizes downtime and impact.
:::

:::quiz[🧠 Quiz 9-4]
**1. Which is NOT a necessary pre-launch preparation?**
- [x] Posting the production database password on the homepage for the team to view
- [ ] Confirming CI and tests pass
- [ ] Setting up HTTPS and environment variables

> Explanation: Secrets must be separated from code and injected via the platform environment; publishing credentials is a serious vulnerability.

**2. What is the main purpose of a health-check endpoint such as `GET /health`?**
- [x] Letting the platform or monitoring service confirm the program is running
- [ ] Displaying user passwords for debugging
- [ ] Replacing database backups

> Explanation: A health check provides a simple liveness signal enabling automated monitoring and failure alerts.

**3. Why prepare a "rollback plan" before launch?**
- [x] So a faulty new version can be reverted quickly to the last working version, shortening downtime
- [ ] So tests can be skipped
- [ ] So backups are unnecessary

> Explanation: Rollback is an important part of risk control, complementing rather than replacing backups and tests.
:::

:::try[🧪 Try it]
Run Lighthouse once for your own project (available in browser DevTools) and note the three numbers LCP, INP, and CLS. Then open the Network tab and find the three largest files. Pick one heavy image or script, actually compress it or add `loading="lazy"`, remeasure, compare before and after, and record further findings as an optimization list.
:::

:::challenge[🔥 Challenge]
Write a complete launch plan for the Chapter 10 project: list required environment variables (marking which are secret), the contents of `.env.example`, database backup and migration strategy, security header configuration, health-check and monitoring plan, rollback steps, and a post-launch smoke-test checklist.
:::

:::key[🔑 Key terms]
**Core Web Vitals**: three metrics measuring loading, interactivity, and visual stability. **LCP**: Largest Contentful Paint. **INP**: Interaction to Next Paint. **CLS**: Cumulative Layout Shift. **TTFB**: time to first response byte. **Lighthouse**: a lab-environment performance audit tool. **Real User Monitoring (RUM)**: collecting metrics from real visitors. **Code splitting**: loading JavaScript on demand. **Lazy loading**: loading resources only when needed. **Cache**: storing results for reuse. **CDN**: edge cache nodes distributed worldwide. **Gzip / Brotli**: common text compression formats. **Fingerprinted filename**: naming by content hash to enable long-term caching. **Environment variable**: configuration injected from outside. **Secrets**: a platform mechanism for securely storing credentials. **Health-check endpoint**: a route reporting liveness. **Smoke test**: quickly verifying core paths after launch. **Rollback**: reverting to the last working version.
:::

:::exam[🏆 Chapter 9 exam]
**1. Which Core Web Vital measures "whether interaction feels responsive"?**
- [x] INP (Interaction to Next Paint)
- [ ] LCP
- [ ] CLS

> Explanation: INP measures the delay from user interaction to visual response, directly reflecting smoothness.

**2. "The button I was about to click got pushed down" is a worsening of which metric?**
- [x] CLS (Cumulative Layout Shift)
- [ ] TTFB
- [ ] INP

> Explanation: Elements changing position after loading is layout shift, usually caused by not reserving space for images or fonts.

**3. Which HTML technique lets phones automatically pick smaller images?**
- [x] `srcset` with `sizes`
- [ ] `loading="lazy"` alone
- [ ] Converting all images to PNG

> Explanation: `srcset` and `sizes` let the browser choose a size matched to screen width, saving mobile bandwidth.

**4. Should `loading="lazy"` be added to the above-the-fold hero image?**
- [x] No; it delays the most important content and worsens LCP
- [ ] Yes; every image should have it
- [ ] It has nothing to do with LCP

> Explanation: Lazy loading is for off-screen images; the hero should load as early as possible, optionally accelerated with `preload`.

**5. Why can content-fingerprinted filenames use very long cache lifetimes?**
- [x] Content updates change the filename, so old and new versions never share one URL
- [ ] Browsers refuse to cache fingerprinted files
- [ ] Fingerprints automatically compress images

> Explanation: New content gets a new URL so old caches age out naturally, enabling both long caching and immediate updates.

**6. What is the more appropriate cache strategy for `index.html`?**
- [x] `no-cache`, revalidating with the server each visit
- [ ] `immutable` for one year
- [ ] Disabling compression entirely

> Explanation: HTML is the entry that loads new fingerprinted assets, so it must be able to update its references promptly.

**7. Which statement about `.env.example` and `.env` is correct?**
- [x] Commit the former with variable names and examples; put real values in the latter and add it to `.gitignore`
- [ ] Commit both for easier collaboration
- [ ] Write secrets directly in code for convenience

> Explanation: The example file documents configuration, while real values (especially secrets) must stay out of version control.

**8. What needs attention about `VITE_`-prefixed environment variables in frontend frameworks?**
- [x] They are bundled into frontend code and must not hold private keys
- [ ] They can only be read on the backend
- [ ] They are automatically encrypted

> Explanation: Frontend source is downloaded to users' browsers, so anything bundled in is effectively public.

**9. What is the top-priority response when a secret enters the repository?**
- [x] Immediately rotate the leaked passwords and keys
- [ ] Delete the file only
- [ ] Wait and see

> Explanation: History may already have been fetched; only replacing credentials truly stops misuse.

**10. Which statement about launch preparation and follow-up is most accurate?**
- [x] Complete tests, secret separation, HTTPS, backups, and a rollback plan, then run smoke tests and monitoring after launch
- [ ] Uploading files to the server means everything is done
- [ ] No need to watch logs or user feedback after launch

> Explanation: Launch is the start of multiple confirmations and ongoing observation; monitoring and contingency are part of delivery.
:::
