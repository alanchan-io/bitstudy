---
title: 'Capstone Project: Build and Launch from Scratch'
order: 10
level: 3
minutes: 24
summary: 'Chain everything from Chapters 1–9 into one complete work: using a "reading-notes sharing site" as the example, go from topic selection and planning through building frontend, backend, and database, to testing, continuous integration, deployment and domain binding, and finally post-launch monitoring and iteration.'
---

:::note[📌 Chapter Overview]
By now you have studied pages, styles, interaction, APIs, databases, security, testing, and deployment separately. Real growth happens when you assemble these pieces into a complete product someone else can actually use. This chapter uses a "reading-notes sharing site" as its thread, walking through topic trade-offs, data and API planning, building frontend, backend, and database, testing and CI, deployment and domain binding, and post-launch monitoring and iteration. This is not just a tutorial — it is your first "from zero to launch" report card to yourself.
:::

## 10-1 Choosing a Topic and Planning

The first step is not writing code but **choosing a topic you can finish**. A good practice project meets three conditions: small enough to complete in a week or two, grounded in a real use case, and able to tie together the three pillars of "data, validation, and permissions". Rather than ambitiously building "a social platform", make one concrete feature solid first.

Taking the "reading-notes sharing site" as an example, start by writing **user stories** describing features from the user's perspective:

| Role | User story | Priority |
| --- | --- | --- |
| Visitor | I can browse all notes without logging in | Must-have (MVP) |
| Member | I can register, log in, and log out | Must-have (MVP) |
| Member | I can publish and edit my own notes | Must-have (MVP) |
| Member | I can comment on notes | Phase 2 |
| Admin | I can delete inappropriate notes | Phase 2 |

The MVP (Minimum Viable Product) includes only the main trunk — "can see, can log in, can publish" — so the site runs and can be validated before gradually adding comments and administration. This is **iteration**: deliver a usable core first, then expand based on feedback.

Next, translate features into a **data model** and an **API list**. The data model reuses Chapter 6's `users` and `posts`, adding `comments` when you add comments; the API follows Chapter 5's RESTful design:

| Method & path | Purpose | Permission |
| --- | --- | --- |
| `GET /api/posts` | List notes | Public |
| `POST /api/posts` | Create a note | Logged in |
| `PATCH /api/posts/:id` | Edit a note | Author only |
| `DELETE /api/posts/:id` | Delete a note | Author or admin |
| `POST /api/auth/register` / `login` / `logout` | Register, log in, log out | Public / Public / Logged in |

Fixing these agreements first lets frontend and backend develop in parallel and prevents the mid-project discovery that "the screen needs a field the API never returns".

:::tip[💡 Tip]
Before coding, sketch a three-column map on paper: "Page → API → Table": what data each page needs, which endpoints it calls, and which fields it reads or writes. That map is your blueprint, giving every later step a clear basis and making omissions easy to spot.
:::

:::warning[⚠️ Common mistakes]
Listing a dozen features at the start — real-time notifications, likes, tags, leaderboards, private messages — and doing half of each so the site never launches. Another mistake is rushing into screens before defining tables, then discovering at save time that the schema must be rebuilt from scratch. Narrowing scope and fixing the model first is what lets a project finish on time.
:::

:::example[📝 Example 1: Splitting features into MVP and Phase 2]
**Problem**: Chen wants a "recipe collection site". His list: browse recipes, favorite, rate, search, upload recipes, log in, and social sharing. Draw the MVP/Phase 2 boundary.

**Steps**:

1. Identify the core value: "see recipes, log in, and favorite the ones I like" — this path cannot be missing.
2. Uploading and searching are useful but can wait: Phase 2.
3. Rating and social sharing involve more data and interaction: later phases.

**Solution**: MVP = "register/login + browse recipes + favorite"; Phase 2 adds "upload and search"; Phase 3 adds "rating and sharing". Getting the core loop running first is easier to finish and debug than doing everything at once.
:::

:::example[📝 Example 2: Adding permission agreements to the API]
**Problem**: Continuing the notes site, suppose we add `GET /api/users/:id` and `PATCH /api/users/:id` (change nickname). Specify permissions for each and explain how the backend should check them.

**Steps**:

1. `GET /api/users/:id` may expose public fields such as nickname, but must not return email or the password hash.
2. `PATCH /api/users/:id` requires login and `req.session.userId === :id`; otherwise return 403.
3. Always select returned fields with an allowlist to avoid leaking sensitive columns.

**Solution**: Read is public but filtered; write requires both authentication and authorization and accepts only permitted fields. Writing "who may see what, who may change what" into the specification puts Chapter 7's authorization principles into practice.
:::

:::quiz[🧠 Quiz 10-1]
**1. Which is the most appropriate consideration when choosing a first complete project?**
- [x] Small scope, a real use case, and covering data and permissions
- [ ] The more features the better; build a large all-in-one platform
- [ ] A purely static page with no data at all

> Explanation: A small but complete project can traverse the full zero-to-launch cycle in reasonable time and genuinely ties together data and security concepts.

**2. What does MVP mean?**
- [x] The smallest viable product containing only core features, actually runnable and verifiable
- [ ] The final version with every feature finished
- [ ] Only a design mockup with no code

> Explanation: An MVP focuses on core user value, launches to validate it, then expands through iteration based on feedback.

**3. What is the main benefit of defining the data model and API list before coding?**
- [x] Giving frontend and backend a shared contract, reducing rework and field mismatches
- [ ] Allowing tests to be skipped
- [ ] Automatically creating database indexes

> Explanation: Fixing the contract first keeps screens, endpoints, and tables aligned, avoiding major rewrites halfway through.
:::

## 10-2 Building Frontend, Backend, and Database

With planning done, start construction. Establish a clear directory structure so each layer has a distinct responsibility:

```text
book-notes/
├─ server/
│  ├─ db.js          # connection and table creation (migrations)
│  ├─ auth.js        # registration, login, Session middleware
│  ├─ posts.js       # notes CRUD, all parameterized queries
│  └─ app.js         # routes and error handling
├─ public/
│  ├─ index.html, posts.html, login.html
│  ├─ styles.css
│  └─ app.js         # fetch calls to API, DOM updates
├─ tests/            # unit, integration, end-to-end tests
├─ .env.example
└─ package.json
```

Create `users` and `posts` using Chapter 6's SQL; integrate Chapter 7's bcrypt hashing and HttpOnly Cookie Session on the backend with middleware guarding routes. The key snippet for creating a post:

```js
import express from 'express';
import bcrypt from 'bcrypt';
import session from 'express-session';
import { getPost, createPost, updatePost, deletePost } from './posts.js';
const app = express();
app.use(express.json());
app.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, secure: true, sameSite: 'lax' } }));
const requireLogin = (req, res, next) =>
  req.session.userId ? next() : res.status(401).json({ error: 'Please log in' });
app.post('/api/posts', requireLogin, (req, res) => {
  const { bookTitle, content } = req.body;
  if (!bookTitle?.trim() || !content?.trim()) return res.status(400).json({ error: 'Book title and content are required' });
  const post = createPost({ userId: req.session.userId, bookTitle, content });
  res.status(201).json({ data: post });
});
```

The frontend uses Chapter 4's `fetch` to call the API and reports errors clearly to the user:

```js
async function submitPost(bookTitle, content) {
  const res = await fetch('/api/posts', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookTitle, content }),
  });
  const body = await res.json();
  if (!res.ok) throw new Error(body.error ?? 'Submission failed; please try again');
  return body.data;
}
```

Agree on a consistent response format (success in `data`, failure in `error`), and always render user input as plain text (`textContent`) on the frontend to avoid Chapter 7's XSS.

:::tip[💡 Tip]
Turn "validate input → check authorization → call database → return result" into a fixed rhythm shared by all routes, with one common error-handling middleware. Consistency makes it much harder to forget validation or authorization on a new endpoint and simplifies debugging.
:::

:::warning[⚠️ Common mistakes]
Writing `SESSION_SECRET` or the database password directly into `app.js`, turning off `secure` for convenience before launching, or letting the frontend send `userId` to tell the backend "who I am". Identity must be determined by the server from the Session; never trust a self-reported ID in the request.
:::

:::example[📝 Example 1: Tracing the full "create a note" path]
**Problem**: Describe step by step how data flows through frontend, backend, and database after the user presses "Submit note", and identify the validation at each step.

**Steps**:

1. Frontend: collect book title and content, show a basic non-empty prompt, then send JSON via `POST /api/posts`.
2. Backend middleware: `requireLogin` checks the Session; return 401 if not logged in.
3. Backend route: re-validate that title and content are non-blank in case the frontend was bypassed; return 400 if invalid.
4. Database: `createPost` writes `user_id`, `book_title`, and `content` with a parameterized `INSERT`.
5. Response: return 201 with the new post; the frontend renders it into the list with `textContent`.

**Solution**: This path chains Chapters 4, 5, 6, and 7: frontend delivers experience, backend provides validation and authorization, database provides persistence, and input is handled only with parameterization and output encoding throughout.
:::

:::example[📝 Example 2: Adding authorization to "delete a note"]
**Problem**: `DELETE /api/posts/:id` with only `requireLogin` lets any logged-in user delete someone else's note. Add the authorization check.

**Steps**:

1. Look up that post's `user_id` using a parameterized query.
2. If not found, return 404; if found but `post.user_id !== req.session.userId`, return 403.
3. Only then execute `DELETE` with `?` binding for `id`, returning 204.

**Solution**:

```js
app.delete('/api/posts/:id', requireLogin, (req, res) => {
  const post = getPost(req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  if (post.user_id !== req.session.userId) return res.status(403).json({ error: 'Forbidden' });
  deletePost(req.params.id);
  res.status(204).end();
});
```

Only with "authentication + authorization + parameterization" complete does the login mechanism stop being an accomplice to privilege escalation.
:::

:::quiz[🧠 Quiz 10-2]
**1. In the "create a note" API, where should the author's identity come from?**
- [x] Server-side from the Session (`req.session.userId`)
- [ ] Trusting a `userId` sent by the frontend in the request body
- [ ] Taking the first user row in the database

> Explanation: The frontend can be tampered with; identity must come from the server's verified Session, never a self-reported ID.

**2. Which frontend approach avoids XSS when displaying a note's title?**
- [x] Using `textContent` or output encoding, never concatenating `innerHTML`
- [ ] Directly `innerHTML = post.book_title`
- [ ] Stripping whitespace characters only

> Explanation: Writing user input as plain text ensures the browser never parses it as executable markup or script.

**3. Which statement about backend validation is correct?**
- [x] Even if the frontend validated, the backend must independently validate again
- [ ] Backend validation is unnecessary once the frontend validates
- [ ] Login makes validation unnecessary

> Explanation: Frontend checks exist for user experience and can be bypassed; rules affecting data correctness and security must be enforced on the backend.
:::

## 10-3 Testing, Deployment, and Domain

With features complete, follow Chapters 8 and 9 to ship. Build three layers of tests:

- **Unit tests**: verify pure functions such as `validateEmail` and note-content validation.
- **Integration tests**: use Supertest against registration, login, posting, authorization, and 404/403 responses with a dedicated test database.
- **End-to-end tests**: use Playwright to run "register → log in → publish → see the new post in the list".

Then wire up CI: every push automatically runs `lint`, `test`, and `build`, and a red build cannot be merged. At deployment, hand settings to platform environment variables and choose **persistent storage** for data:

| Item | Local | Production |
| --- | --- | --- |
| Database | Local SQLite file | Managed database or mounted persistent disk |
| Secrets | `.env` (not committed) | Injected from platform Secrets |
| Connection | `http://localhost:3000` | Domain + HTTPS |
| Mode | `NODE_ENV=development` | `NODE_ENV=production` |

Deployment and launch order:

1. Push code, confirm CI is all green, and trigger automatic platform deployment.
2. Configure production environment variables and the persistent database; run migrations and backups.
3. Bind the domain: add it on the platform, point DNS records to the platform, wait for propagation, and enable an HTTPS certificate.
4. Set security headers and a health-check endpoint, then run a smoke test.
5. Keep the previous version available for rollback if needed.

:::tip[💡 Tip]
If using SQLite while learning, verify the deployment platform's filesystem is **persistent**; many platforms reset containers on each deploy, so storing the database at the default path makes data disappear with every release. Before launch, write one test record, redeploy once, and confirm it is still there — nothing is more reassuring.
:::

:::warning[⚠️ Common mistakes]
Placing the SQLite file in a temporary directory that gets wiped, or forgetting to set `SESSION_SECRET` in production so every user is logged out on each restart. Another common error is pointing the domain at the platform without enabling HTTPS, causing browser warnings and refused credential submissions.
:::

:::example[📝 Example 1: Designing tests and CI for the project]
**Problem**: Plan a set of tests and a CI configuration for the notes site so no change breaks login or posting.

**Steps**:

1. Unit tests: verify form validation functions on empty and overly long input.
2. Integration tests: with `app_test.db`, test "posting while logged out returns 401", "posting while logged in returns 201", and "deleting another user's post returns 403".
3. E2E test: Playwright verifies the register → log in → publish main flow.
4. CI: on push run `npm ci`, `npm run lint`, `npm test`, `npm run build` in order, with secrets injected from Secrets.

**Solution**:

```yaml
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npm run lint && npm run build
      - run: npm test
        env:
          SESSION_SECRET: ${{ secrets.TEST_SESSION_SECRET }}
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
```

Three test layers balance speed and realism, and CI lets every commit pass with evidence.
:::

:::example[📝 Example 2: Planning first launch and rollback]
**Problem**: The project is about to launch for the first time. List the action order and explain what to do if "login stops working" after launch.

**Steps**:

1. Confirm CI is green; back up and migrate the production database; inject production environment variables including a persistent `SESSION_SECRET`.
2. Deploy, bind the domain and HTTPS, and set up health checks and error monitoring.
3. Run a smoke test: open the homepage, register, log in, and publish once each, then check logs for errors.
4. If login fails: first check whether `SESSION_SECRET` is missing or `secure` Cookie settings conflict with HTTPS; if it cannot be fixed quickly, roll back to the previous version immediately.

**Solution**: Prepare and rehearse thoroughly before launch, smoke-test immediately afterward, and keep a rollback path. On failure, stop the bleeding first and inspect logs to locate the cause — do not experiment directly on production.
:::

:::quiz[🧠 Quiz 10-3]
**1. What matters most when deploying a project that uses SQLite?**
- [x] Confirming the database file sits on persistent storage and is not wiped on each deploy
- [ ] Committing the database file into Git
- [ ] Disabling all environment variables

> Explanation: Container platforms often reset their filesystems; without persistent storage or a managed DB, data vanishes on deployment.

**2. Why must HTTPS still be enabled after binding the domain?**
- [x] To protect login credentials and data in transit and avoid browser warnings and interception
- [ ] To make CSS work
- [ ] To replace database backups

> Explanation: Plain HTTP is interceptable, and Secure Cookies require HTTPS, so encryption is mandatory at launch.

**3. What is the purpose of a smoke test immediately after launch?**
- [x] Quickly verifying that core paths such as homepage, login, and posting work in production
- [ ] Load-testing a million concurrent users
- [ ] Replacing unit tests

> Explanation: A smoke test uses minimal steps to confirm key features work under production settings, catching environment-specific failures early.
:::

## 10-4 Post-Launch Monitoring and Iteration

Launch is not the finish line but the start of interacting with real users. You will begin receiving reports like "posting failed" or "the mobile layout looks odd", and need a response mechanism:

| Signal source | What you see | How to respond |
| --- | --- | --- |
| Error tracking and logs | 500 errors, exception stacks | Locate the cause, fix it, and add a regression test |
| Health checks and uptime | Whether the site is reachable | Alert on downtime; roll back or restart if needed |
| Performance metrics | Real LCP, INP, CLS | Apply Chapter 9 optimizations to the bottleneck |
| User feedback | Friction points, requested features | Turn into user stories for the next iteration |

A good repair loop is: **reproduce the issue → write a failing test → fix the code until the test passes → deploy and observe**. Turning every fixed bug into a test ensures it cannot quietly return (echoing Chapter 8's regression defense).

Do not neglect ongoing maintenance: **back up and rehearse restoring** regularly (an untested backup is not a backup), update dependencies to patch known vulnerabilities, rotate keys, and check that monitoring alerts still work. Once core features stabilize, plan the next version from user needs — perhaps comments, search, or tags — returning to Section 10-1's planning for a fresh iteration.

Looking back, from sketching the big picture in Chapter 1 to launching your own work in Chapter 10, you have walked the very loop real developers run daily: plan, build, verify, deliver, observe, improve. With this project and this method, you are ready for more complex challenges.

:::tip[💡 Tip]
Keep a "launch log" for your project: record each deployment's time, what changed, and which metrics you observed. When something goes wrong later, you can quickly pinpoint "which change it started after" and, combined with version control, debug far more efficiently.
:::

:::warning[⚠️ Common mistakes]
Neglecting backups, monitoring, and package updates after launch until data is corrupted or a vulnerability is exploited. Another mistake is fixing a reported issue by hand on the screen without adding a test or checking logs, so the same problem recurs. Maintenance and iteration are the second half of "launch".
:::

:::example[📝 Example 1: Investigating a "posting failed" report]
**Problem**: A user reports "nothing happens when I press Submit note". Write the steps from gathering evidence through fixing and verifying.

**Steps**:

1. Ask the user for the time and browser, and check error tracking and server logs for 401/400/500.
2. A 401 suggests an expired Session or a `secure` Cookie mismatch with HTTPS; a 500 calls for inspecting the server exception stack.
3. Reproduce locally or in staging with the same data and write a failing test that pins down the issue.
4. Fix the code, pass tests and CI, deploy, then ask the user to verify and watch logs for a while.

**Solution**: Narrow the problem to a concrete cause with logs and status codes, then follow "reproduce → test → fix → observe" rather than blindly changing the screen; add a regression test so it does not recur.
:::

:::example[📝 Example 2: Planning the first post-launch iteration]
**Problem**: Two weeks after launch, users most often wish for "tags on posts and search". Plan the next iteration.

**Steps**:

1. Return to Section 10-1, write "tags and search" as user stories, and break them into small deliverable batches.
2. Add `tags` and `post_tags` association tables in the data layer, and index `book_title` (echoing Chapter 6).
3. Add `GET /api/posts?q=...` and tag endpoints to the API, plus a search bar and tag display in the frontend.
4. Add corresponding tests, verify through CI, deploy, and observe search performance and usage.

**Solution**: Turn feedback into a scoped iteration with a data model and tests rather than ad-hoc feature patching — the healthy rhythm of continuous evolution after launch.
:::

:::quiz[🧠 Quiz 10-4]
**1. After fixing a production bug, which habit is most worthwhile?**
- [x] Add a regression test reproducing the bug so it cannot return
- [ ] Just fix it manually and move on
- [ ] Turn off error monitoring to reduce noise

> Explanation: Turning a bug into a test makes the fix permanent and is one of the test pyramid's greatest practical values.

**2. Which statement about backups is most accurate?**
- [x] Back up regularly and actually rehearse restoring to confirm the backup is usable
- [ ] Setting up a backup schedule means no checking is needed
- [ ] Backups are no longer needed after launch

> Explanation: An unverified backup may be corrupt or incompatible; only rehearsed restores guarantee you can recover data in an incident.

**3. Which approach to post-launch evolution best matches this chapter's spirit?**
- [x] Plan small-batch iterations based on monitoring and user feedback, verifying continuously
- [ ] Pack every new feature into one giant release
- [ ] Freeze the project after launch with no maintenance

> Explanation: A website is an evolving product; small, verified steps carry the least risk and stay closest to real needs.
:::

:::try[🧪 Try it]
Actually build the "reading-notes sharing site" from this chapter: first write one page listing MVP features, tables, and the API list; then implement registration, login, posting, and listing locally; write one test each for "posting while logged out returns 401" and "deleting another user's post returns 403"; finally try deploying to a hosting platform and binding a domain. Even if you get stuck, solving each problem is solid growth.
:::

:::challenge[🔥 Challenge]
Write a "launch runbook" for your own project: include the environment-variable list, database backup and restore commands, deployment and rollback steps, health-check and monitoring setup, a post-launch smoke-test checklist, and a "failure severity and response" table (e.g. what to do and whom to notify when the service is unreachable, login fails, or writes fail).
:::

:::key[🔑 Key terms]
**MVP (Minimum Viable Product)**: the first version with only core features, runnable and verifiable. **User story**: describing a need and its value from the user's perspective. **Iteration**: delivering in batches and improving continuously from feedback. **Data model**: the plan for tables, columns, and relationships. **API list**: agreements on endpoints, methods, purposes, and permissions. **Vertical structure**: a project layout layered by frontend, backend, and database responsibilities. **Middleware**: a gate handling authentication and authorization uniformly. **Persistent storage**: data storage unaffected by deploys or restarts. **Smoke test**: quickly verifying core paths after launch. **Uptime**: the proportion of time a service is available. **Error tracking**: collecting and alerting on production exceptions. **Regression test**: a test ensuring a fix does not recur. **Runbook**: an operations manual documenting deployment, monitoring, and contingency steps. **Backup rehearsal**: actually performing a restore to verify a backup works.
:::

:::exam[🏆 Chapter 10 exam]
**1. What is the most reasonable consideration when choosing your first complete project?**
- [x] Small scope, a real use case, and covering data and permissions
- [ ] The more features the better to prove skill
- [ ] No need to consider whether it can be launched

> Explanation: A small but complete project traverses the full zero-to-launch cycle, making it easier to deliver and learn the whole workflow.

**2. What is the main purpose of an MVP?**
- [x] Delivering a usable product with minimal features to validate core value before iterating
- [ ] Completing every requirement at once
- [ ] Doing visual design only

> Explanation: An MVP opens the core path first, lowers risk, gathers real feedback, and then expands features.

**3. Why define the data model and API list during planning?**
- [x] To establish a shared contract between frontend and backend and avoid rework
- [ ] To skip tests
- [ ] To auto-generate deployment config

> Explanation: Fixing the contract first aligns screens, endpoints, and tables for smoother development and collaboration.

**4. How should `user_id` be determined when creating a note?**
- [x] By the backend from the verified Session
- [ ] Specified by the frontend in the request
- [ ] Hardcoded as 1

> Explanation: Identity must come from the server's Session; trusting a frontend-supplied ID allows impersonation.

**5. Why use `textContent` to display note content in the frontend?**
- [x] To prevent input from being executed as HTML/script (XSS)
- [ ] To make the font larger
- [ ] To speed up database queries

> Explanation: Writing as plain text ensures user input is never parsed as markup or script — a simple, effective defense.

**6. What matters most when deploying a site that uses SQLite?**
- [x] Confirming the database file is on persistent storage and not wiped on deploy
- [ ] Committing the database file to Git
- [ ] Turning off HTTPS

> Explanation: Container platforms frequently reset filesystems; without persistence, data disappears on deployment.

**7. After pointing the domain at the platform, what else must be done before offering login seriously?**
- [x] Enable HTTPS and confirm Secure Cookies work
- [ ] Disable all logs
- [ ] Remove the Session middleware

> Explanation: Plaintext risks interception and Secure Cookies require HTTPS, so encryption is mandatory at launch.

**8. What does an immediate post-launch smoke test verify?**
- [x] That core paths actually work under production settings
- [ ] That the system handles a million concurrent users
- [ ] That it replaces all automated tests

> Explanation: A smoke test uses minimal actions to confirm homepage, login, and posting work, catching environment differences early.

**9. After fixing a production error, which best prevents recurrence?**
- [x] Add a regression test reproducing the error, then deploy and observe
- [ ] Only change the screen text
- [ ] Turn off alert notifications

> Explanation: Converting a bug into a test is the core of regression defense, and monitoring confirms the fix truly works.

**10. Which statement about backups and post-launch maintenance is most accurate?**
- [x] Back up regularly and rehearse restores, update dependencies, and iterate in small batches from feedback
- [ ] No backups or updates are needed after launch
- [ ] Plan backups only after an incident occurs

> Explanation: Launch begins ongoing maintenance; verified backups, timely security updates, and iteration together keep a service stable.
:::
