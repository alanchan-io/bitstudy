---
title: 'Backend Basics: APIs and Servers'
order: 5
level: 3
minutes: 24
summary: 'Starting from frontend needs, understand the backend’s role on the server, design resources and HTTP methods following RESTful principles, write routes, middleware, and validation, and keep APIs clear, reliable, and easy to debug with consistent error formats and status codes.'
---

:::note[📌 Chapter Highlights]
Chapter 4's JavaScript can already ask `/api/users` for data via `fetch`, but who is actually answering behind that URL? This chapter steps onto the server to see how backends receive requests, run business logic, protect data, and return results. You will organize features into RESTful APIs, dispatch handlers with routes, chain shared logic via middleware, enforce backend validation, and communicate clearly with proper status codes and error formats—laying the groundwork for databases in Chapter 6 and authentication in Chapter 7.
:::

## 5-1 What the Backend Does

The frontend handles display and interaction, but certain jobs cannot be trusted to it: verifying credentials, checking stock, calculating money, saving data, and hiding secret keys. The **backend** performs these tasks on a server, listening continuously on a port and answering over HTTP.

Using Node.js and the popular Express framework, a minimal server looks like this:

```javascript
import express from 'express';

const app = express();
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.listen(3000, () => console.log('Server listening on port 3000'));
```

During a single request–response round trip, both sides exchange these pieces:

| Item | Where | Description |
| --- | --- | --- |
| Method | Request | GET, POST, PUT, DELETE, etc., indicating intent |
| Path | Request | E.g., `/api/articles/12`, identifying the target resource |
| Headers | Request / Response | Metadata like content format, language, or auth credentials |
| Query | Request | E.g., `?page=2&sort=new`, used for filtering and pagination |
| Body | Request | JSON data carried in POST / PUT requests |
| Status | Response | 200, 404, 500, etc., summarizing the outcome |
| Body | Response | Usually JSON data or an error message |

:::tip[💡 Quick Tip]
Picture the backend as a restaurant's kitchen: the frontend is the menu and waiter, and the API is the pickup window. When designing, first ask "what data and actions does the frontend need?" and define the pickup window (API) accordingly before coding internals. Agree on the contract first so frontend and backend can build in parallel.
:::

:::warning[⚠️ Common Mistake]
Putting business rules only on the frontend—like "discounts cannot exceed 50%" or "only admins can delete posts." Remember Chapter 1: never trust the frontend. Anyone can skip the UI and hit the API directly, so money, permissions, and data integrity must always be re-checked on the backend. Also never hardcode secrets in code; store them in environment variables (Chapter 9).
:::

:::example[📝 Example 1: Assigning Frontend vs. Backend Jobs]
**Problem**: An "online poll" lets users pick an option and submit. List what belongs to the frontend, what belongs to the backend, and what both should check.

**Steps**:

1. Frontend: Render options, capture clicks, prompt "Please pick one" right away, submit, and show results.
2. Backend: Confirm whether the user already voted, verify the option ID exists, record the vote in the database, return updated totals.
3. Both check: whether an option was picked and if it's valid; only the backend can reliably enforce "no double voting."

**Answer**: Frontend delivers experience; backend guarantees correctness. Instant UI prompts improve usability, but only the backend blocks duplicate votes and protects totals.
:::

:::example[📝 Example 2: Reading an API Round Trip]
**Problem**: Frontend sends `POST /api/votes` with header `Content-Type: application/json` and body `{"optionId": 3}`; backend returns status `201` with `{"optionId": 3, "count": 17}`. Explain what occurred.

**Steps**:

1. Method POST means "create a record"; path `/api/votes` names the voting resource.
2. Header informs the backend the body is JSON containing option ID `3`.
3. Status `201` means "resource created successfully," returning the option's latest count of `17`.

**Answer**: A classic resource creation flow: JSON states intent, backend processes and replies `201`, and the returned payload lets the UI update right away.
:::

:::quiz[🧠 Quiz 5-1]
**1. Which job is NOT suitable to leave solely to the frontend?**
- [x] Checking whether a user already voted and saving the vote to the database
- [ ] Showing an immediate hint "Please select an option"
- [ ] Updating the chart from counts returned by the backend

> Explanation: Rules protecting data integrity and fairness—plus persistent writes—must run on the backend.

**2. In a request, what part is `?page=2&sort=new`?**
- [x] Query string
- [ ] Request body
- [ ] Status code

> Explanation: Key–value pairs after `?` form the query string for pagination, filtering, and sorting; body carries POST/PUT payloads, and status belongs to responses.

**3. What does status code 201 signify?**
- [x] Request succeeded and a new resource was created
- [ ] Success with no content
- [ ] Internal server error

> Explanation: 201 (Created) marks newly created resources; 204 is success with no body, and 500 is an internal server error.
:::

## 5-2 Designing RESTful APIs

**RESTful API** design organizes website functionality into "resources" (nouns) operated on via HTTP methods (verbs). URLs stay readable and predictable so frontends and third-party systems integrate naturally.

| HTTP Method | Semantics | Example Path | Typical Use |
| --- | --- | --- | --- |
| GET | Read | `GET /api/articles` | List articles |
| GET | Read one | `GET /api/articles/12` | Get article #12 |
| POST | Create | `POST /api/articles` | Create a new article |
| PUT | Full replace | `PUT /api/articles/12` | Replace article #12 completely |
| PATCH | Partial update | `PATCH /api/articles/12` | Update only article #12's title |
| DELETE | Delete | `DELETE /api/articles/12` | Remove article #12 |

Handy conventions: use **plural nouns** (`/articles`, not `/getArticle`), reflect hierarchy in paths (`/api/articles/12/comments`), and prefix versions (`/api/v1/articles`) so future upgrades won't break older clients.

Keep response shapes consistent too:

```javascript
// Success: return resource directly or wrapped in data
res.status(200).json({ id: 12, title: 'Understanding the DOM' });

// Lists with pagination metadata
res.json({ data: articles, page: 2, totalPages: 8 });

// Failure: consistent error object
res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Article not found' } });
```

RESTful APIs are also **stateless**: every request carries enough context that the server doesn't have to remember previous requests, enabling horizontal scaling and caching.

:::tip[💡 Quick Tip]
Ask "does this change data on the server?" to pick a method: read-only = GET; create = POST; full replace = PUT; partial update = PATCH; delete = DELETE. GET, PUT, and DELETE are "idempotent"—repeating them has the same effect as calling once, making network retries safe, whereas retrying POST may create duplicates.
:::

:::warning[⚠️ Common Mistake]
Putting verbs in paths like `/api/deleteArticle?id=12` or `/api/getUser`, breaking the "nouns in paths, verbs in methods" principle. Equally dangerous is mutating data via GET (e.g., `/api/like?id=3`), since browsers may cache or prefetch GET requests and double-fire likes. Use POST or PATCH for mutations.
:::

:::example[📝 Example 1: Converting Features into RESTful Routes]
**Problem**: A book notes site needs: list all notes, view one note, add a note, edit one note's title, and delete one note. Design methods and paths.

**Steps**:

1. Resource is notes: plural `/api/v1/notes`.
2. Match verbs: list = GET, single = `GET /api/v1/notes/:id`, create = POST.
3. Title edit changes only one field = `PATCH /api/v1/notes/:id`; removal = `DELETE /api/v1/notes/:id`.

**Answer**: `GET /api/v1/notes`, `GET /api/v1/notes/:id`, `POST /api/v1/notes`, `PATCH /api/v1/notes/:id`, and `DELETE /api/v1/notes/:id`. Clean nouns and standard HTTP verbs keep APIs predictable.
:::

:::example[📝 Example 2: Fixing Non-RESTful Endpoints]
**Problem**: An API has `GET /api/createOrder` (creates an order) and `POST /api/order/delete` (deletes an order). Point out issues and rewrite.

**Steps**:

1. `GET /api/createOrder` mutates data via GET and puts verb `create` in the path → `POST /api/orders`.
2. `POST /api/order/delete` puts verb `delete` in the path and uses singular noun → `DELETE /api/orders/:id`.
3. Add `GET /api/orders/:id` to round out reading single orders.

**Answer**: Rewrite as `POST /api/orders` and `DELETE /api/orders/:id`. Keeping nouns in URLs and actions in HTTP methods supports consistency, caching, and access control.
:::

:::quiz[🧠 Quiz 5-2]
**1. Which method and path best update only an article's title?**
- [x] `PATCH /api/articles/12`
- [ ] `GET /api/articles/12`
- [ ] `POST /api/updateTitle`

> Explanation: PATCH performs partial updates on `/api/articles/12`; GET is read-only, and embedding verbs in URLs breaks REST conventions.

**2. Which HTTP method is idempotent (repeating it yields the same result)?**
- [x] `DELETE`
- [ ] `POST`
- [ ] None of them

> Explanation: GET, PUT, and DELETE are idempotent; POST creates resources and may duplicate records if retried.

**3. What is the main purpose of adding `/api/v1/` to API paths?**
- [x] Versions the API so future upgrades won't break existing clients
- [ ] Makes requests transmit faster
- [ ] Replaces HTTP methods

> Explanation: Version prefixes let old and new APIs coexist for smooth migrations.
:::

## 5-3 Routing, Middleware, and Validation

Once a request arrives, the backend decides who handles it via **routing**. Express matches "HTTP method + path" with `app.get()`, `app.post()`, etc., extracting inputs from three sources:

| Source | Example | How to Read |
| --- | --- | --- |
| Route parameter | `/api/articles/12` | `req.params.id` → `'12'` |
| Query string | `?page=2` | `req.query.page` → `'2'` |
| Request body | `{"title": "..."}` | `req.body.title` (requires `express.json()` first) |

**Middleware** functions run before (or between) routes with the signature `(req, res, next)`. They can inspect/modify requests, log activity, check permissions, and call `next()` to pass control onward—or reply directly to stop the chain:

```javascript
app.use(express.json()); // Parse JSON request body

function logRequest(req, res, next) {
  console.log(`${req.method} ${req.path}`);
  next(); // Hand off to the next step
}

app.get('/api/articles/:id', logRequest, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(400).json({ error: { message: 'Article ID must be an integer' } });
  }
  res.json({ id, title: 'Understanding the DOM' });
});
```

**Validation** verifies incoming data matches rules—required fields present, valid types/lengths/formats, no disallowed fields. Failed validation typically returns `400` or `422` pointing out which field failed.

:::tip[💡 Quick Tip]
Write validation as reusable middleware like `validateArticle` and attach it directly to routes: `app.post('/api/articles', validateArticle, handler)`. Centralizing validation keeps routes clean and easier to test. Remember to register `app.use(express.json())` first, or `req.body` stays `undefined`.
:::

:::warning[⚠️ Common Mistake]
Forgetting to call `next()`, leaving requests hanging forever in middleware until frontend `fetch` times out. Also never insert `req.body` directly into a database without checking types and required fields—and always convert string route params to numbers safely so `Number('abc')` doesn't slip through as `NaN`.
:::

:::example[📝 Example 1: Adding Validation Middleware]
**Problem**: `POST /api/articles` requires `title` (at least 3 chars) and `content` (non-empty). Write middleware returning `400` with the failing field on invalid input.

**Steps**:

1. Pull `title` and `content` from `req.body`.
2. Check string type, non-empty, and min length.
3. Return `400` early on failure without calling `next()`; call `next()` only when valid.

```javascript
function validateArticle(req, res, next) {
  const { title, content } = req.body ?? {};
  if (typeof title !== 'string' || title.trim().length < 3) {
    return res.status(400).json({ error: { field: 'title', message: 'Title must be at least 3 characters' } });
  }
  if (typeof content !== 'string' || content.trim() === '') {
    return res.status(400).json({ error: { field: 'content', message: 'Content cannot be empty' } });
  }
  next();
}
app.post('/api/articles', validateArticle, (req, res) => {
  res.status(201).json({ title: req.body.title, content: req.body.content });
});
```

**Answer**: Centralizing checks inside `validateArticle` returns `400` early and blocks dirty data before reaching creation logic.
:::

:::example[📝 Example 2: Route Ordering and 404 Catch-All]
**Problem**: A server registers `app.get('/api/articles/:id', ...)` before `app.get('/api/articles/latest', ...)`. Why is `/latest` never reached, and how do you fix it?

**Steps**:

1. Express checks routes in registration order; dynamic `:id` greedily matches `'latest'`.
2. Therefore the first route handles the request and the second is never reached.
3. Place the specific static path `/api/articles/latest` *before* `/api/articles/:id`, and end with a 404 middleware catch-all.

```javascript
app.get('/api/articles/latest', (req, res) => res.json({ latest: true }));
app.get('/api/articles/:id', (req, res) => res.json({ id: req.params.id }));
app.use((req, res) => res.status(404).json({ error: { message: 'Path not found' } }));
```

**Answer**: First match wins in Express routing, so concrete paths must precede dynamic parameters, followed by a clean JSON 404 fallback.
:::

:::quiz[🧠 Quiz 5-3]
**1. What must middleware call to pass control to the next handler?**
- [x] `next()`
- [ ] `continue()`
- [ ] `res.end()`

> Explanation: `next()` advances to the next middleware/route; omitting it hangs the request, while `res.end()` finishes the response early.

**2. Which middleware must be registered before reading JSON bodies on `POST /api/articles`?**
- [x] `express.json()`
- [ ] `express.static()`
- [ ] `express.route()`

> Explanation: `express.json()` parses JSON payloads into `req.body`.

**3. Why should `/api/articles/:id` be registered *after* `/api/articles/latest`?**
- [x] Because `:id` would match `'latest'` first and shadow the static route
- [ ] Because `:id` must appear first
- [ ] Because Express sorts paths by length

> Explanation: Express matches routes in declaration order, so specific paths must precede wildcard parameters.
:::

## 5-4 Error Handling and Status Codes

**Status codes** concisely report outcomes so frontends know whether to render, prompt login, retry, or display errors. They fall into five ranges:

| Range | Meaning | Common Codes |
| --- | --- | --- |
| 2xx | Success | 200 OK, 201 Created, 204 No Content |
| 3xx | Redirect | 301 Moved Permanently, 302 Found |
| 4xx | Client Error | 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 409 Conflict, 422 Unprocessable Entity, 429 Too Many Requests |
| 5xx | Server Error | 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable |

Keep `401` and `403` distinct: **401 (Unauthorized)** means "who are you? Please log in," while **403 (Forbidden)** means "I know who you are, but you lack permission." Similarly, `400` handles malformed requests and `422` emphasizes semantic validation failures—both should include clear field messages.

For centralized handling, Express identifies error middleware by its four parameters `(err, req, res, next)`, placed after all routes:

```javascript
function errorHandler(err, req, res, next) {
  console.error(err); // Log full details on server for debugging
  const status = err.status || 500;
  res.status(status).json({
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: status === 500 ? 'Server error, please try again later' : err.message,
    },
  });
}
app.use(errorHandler);
```

All unhandled errors funnel through one exit with uniform JSON. For 500 errors, return only a generic message so stack traces and database internals never leak outside.

:::tip[💡 Quick Tip]
Create a custom error class—`class HttpError extends Error { constructor(status, message) { super(message); this.status = status; } }`—throw or pass `next(new HttpError(404, 'Not found'))`, and let `errorHandler` format and log everything consistently.
:::

:::warning[⚠️ Common Mistake]
Returning `res.status(500).send(err.stack)` inside individual routes exposes server paths and code internals. Equally bad is returning HTTP `200` for every failure with an error hidden inside JSON, breaking frontend `response.ok` checks and monitoring tools. Always use matching 4xx/5xx codes.
:::

:::example[📝 Example 1: Consistent 404 Error Handling]
**Problem**: `GET /api/articles/:id` finds no matching article. Show how the route works with error middleware to return 404 cleanly instead of 500.

**Steps**:

1. Pass `new HttpError(404, 'Article not found', 'NOT_FOUND')` to `next()`.
2. Error middleware reads `err.status` and formats the response.
3. Missing data is a client request for a nonexistent resource (`404`), not a server crash (`500`).

```javascript
class HttpError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

app.get('/api/articles/:id', (req, res, next) => {
  const article = findArticle(req.params.id);
  if (!article) {
    return next(new HttpError(404, 'Article not found', 'NOT_FOUND'));
  }
  res.json(article);
});
```

**Answer**: Missing resources return `404` while unexpected crashes return `500`, keeping alerts and debugging accurate.
:::

:::example[📝 Example 2: Matching Scenarios to Status Codes]
**Problem**: Pick the right status code for each: (A) calling a member API while logged out; (B) logged in, trying to delete someone else's post; (C) registering with an existing email; (D) database connection drops.

**Steps**:

1. (A) Missing identity credential → `401`.
2. (B) Authenticated but lacks permission → `403`.
3. (C) Resource conflicts with existing record → `409`.
4. (D) Server dependency failure → `500` or `503`.

**Answer**: (A) 401, (B) 403, (C) 409, (D) 500/503—helping frontends show accurate guidance and monitoring pinpoint responsibility.
:::

:::quiz[🧠 Quiz 5-4]
**1. A logged-in user tries to edit another user's post. Which status code should be returned?**
- [x] `403`
- [ ] `401`
- [ ] `404`

> Explanation: `403` (Forbidden) means identity is known but lacks permission; `401` is unauthenticated, and `404` is missing resource.

**2. Which statement about Express error middleware is correct?**
- [x] It takes four parameters `(err, req, res, next)` and sits after all routes
- [ ] It takes two parameters and sits before all routes
- [ ] It catches errors automatically without being registered

> Explanation: The four-parameter signature marks an error handler in Express, placed after routes to catch forwarded errors.

**3. When an unexpected server crash happens, what is the right response?**
- [x] Return 500 with a generic message while logging full stack traces server-side
- [ ] Return 200 with the error inside JSON
- [ ] Send the raw stack trace straight to the browser

> Explanation: Generic 500 responses protect internal details while letting clients and monitors detect failures accurately.
:::

:::try[🧪 Try It Yourself]
Build a tiny local "Todo API" with Node.js and Express: add `GET /api/todos` (returns an array), `POST /api/todos` (adds an item), and `DELETE /api/todos/:id` (removes an item), using an in-memory array for now. Call each endpoint with DevTools or `fetch` to inspect status codes and JSON, then deliberately send a missing field to verify it returns `400` instead of `500`.
:::

:::challenge[🔥 Challenge]
Upgrade the Todo API: (1) prefix all routes with `/api/v1/`; (2) validate `title` (required string) and `completed` (boolean) via middleware; (3) return consistent 404 errors for missing IDs, 401 when logged out, 403 when unauthorized; (4) add centralized error middleware hiding 500 internals; (5) summarize methods, paths, success codes, and error codes in a table, plus sketch the pipeline `Request → Parse → Validate → Route → Response/Error`.
:::

:::key[🔑 Key Terms]
**Backend**: Runs on servers handling business logic, validation, permissions, and data. **Server**: Program listening on a port to serve requests. **API**: Contracted entry point between frontend and backend. **RESTful API**: Design style pairing resource nouns with HTTP verbs. **Resource**: Addressable data unit (articles, orders). **Method**: HTTP verb (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`). **Idempotent**: Repeating a request has the same effect as running once. **Stateless**: Every request carries all context without server memory of prior calls. **Route**: Maps method + path to a handler. **Params / Query / Body**: `req.params`, `req.query`, `req.body` input sources. **Middleware**: `(req, res, next)` function executing before/between routes. **Validation**: Checking incoming data conforms to expected rules. **Status Code**: Three-digit outcome code (`200`, `201`, `400`, `401`, `403`, `404`, `500`). **Error Middleware**: Four-arg `(err, req, res, next)` handler formatting errors consistently.
:::

:::exam[🏆 Chapter 5 Exam]
**1. Which job belongs on the backend?**
- [x] Checking stock and saving an order to the database
- [ ] Styling a button's hover color
- [ ] Showing an immediate "Enter your name" hint

> Explanation: Data integrity, business rules, and persistence must happen on the backend.

**2. Which endpoint best retrieves article #8 in RESTful style?**
- [x] `GET /api/articles/8`
- [ ] `POST /api/getArticle/8`
- [ ] `GET /api/articles?id=8&action=read`

> Explanation: GET paired with resource path `/api/articles/8` keeps verbs out of URLs.

**3. Which method updates just one field of an existing article?**
- [x] `PATCH`
- [ ] `GET`
- [ ] `DELETE`

> Explanation: PATCH performs partial updates; PUT replaces entirely.

**4. Which method is NOT idempotent?**
- [x] `POST`
- [ ] `PUT`
- [ ] `DELETE`

> Explanation: POST creates new resources and may produce duplicates when retried.

**5. Before reading a JSON body on `POST` in Express, you must:**
- [x] Register `app.use(express.json())`
- [ ] Register `app.use(express.static())`
- [ ] Do nothing; `req.body` is pre-populated

> Explanation: `express.json()` parses incoming JSON into `req.body`.

**6. To continue execution through middleware, call:**
- [x] `next()`
- [ ] `res.json()`
- [ ] `return`

> Explanation: `next()` passes control to the next handler; omitting it leaves requests hanging.

**7. In what order should `/api/articles/:id` and `/api/articles/latest` be registered?**
- [x] `/api/articles/latest` first, then `/api/articles/:id`
- [ ] `/api/articles/:id` first, then `/api/articles/latest`
- [ ] Order does not matter

> Explanation: Dynamic `:id` would match `'latest'` if registered earlier.

**8. Which status code should be returned when an unauthenticated user calls a protected API?**
- [x] `401`
- [ ] `403`
- [ ] `404`

> Explanation: `401` means unauthenticated; `403` means logged in without permission.

**9. Which statement about error middleware is correct?**
- [x] Defined with four parameters `(err, req, res, next)` and registered after all routes
- [ ] Defined with two parameters at the very top
- [ ] Should return `err.stack` directly to the frontend

> Explanation: Four parameters identify an error handler; stack traces stay in server logs.

**10. Which status code fits creating a resource and returning it?**
- [x] `201`
- [ ] `200`
- [ ] `204`

> Explanation: `201` (Created) signals a newly created resource, usually returning it in the response body.
:::
