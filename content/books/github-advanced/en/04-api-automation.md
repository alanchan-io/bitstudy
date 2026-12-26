---
title: 'GitHub API and Automation'
order: 4
level: 3
minutes: 26
summary: 'Operate GitHub from code: understand the REST API and personal access token authentication, use the gh CLI for everyday automation, get to grips with GraphQL, pagination and rate limits, and learn the event-driven integration approaches of webhooks and GitHub Apps.'
---

:::note[📌 Chapter overview]
The web interface is for people, and APIs are for programs. When the work becomes “check fifty repositories every day”, “create labels in bulk” or “sync events from an external system into issues”, it is time to use APIs and automation tools. This chapter covers, in order, the REST API and authentication, the gh CLI, GraphQL and rate limits, and finally webhooks and GitHub Apps — the two mechanisms that let external systems and GitHub notify and authorize each other.
:::

## 4-1 The REST API and authentication (PATs, fine-grained tokens)

The **REST API** maps GitHub resources (repositories, issues, pull requests, releases and so on) to URLs and uses HTTP methods to express operations: `GET` reads, `POST` creates, `PATCH` partially updates and `DELETE` deletes. The base URL is `https://api.github.com`; for example, to read a repository:

```bash
curl -H "Accept: application/vnd.github+json" \
     -H "X-GitHub-Api-Version: 2022-11-28" \
     https://api.github.com/repos/OWNER/REPO
```

The response is JSON containing fields such as the name, description, star count and default branch. Two headers are worth making a habit: `Accept` specifies the response format, and `X-GitHub-Api-Version` pins the API version so your program does not quietly break when a future version changes. Public data can be read without authentication, but the rate limit is very low (60 requests per hour, counted by IP); to read private data or to write, you must authenticate.

**Authentication is token-based.** Passwords have long been unusable with the API. There are two common kinds of token:

| Kind | Permission model | Suitable situations |
| --- | --- | --- |
| Classic PAT (classic personal access token) | Authorized by scope, for example `repo`, `workflow`, `read:org`; the granularity is coarse | When you need compatibility with older integrations, or operations that fine-grained tokens do not yet support |
| Fine-grained token | Authorized repository by repository, with permissions split into items such as contents, issues and pull requests, and an expiry date can be set | The first choice for everyday automation, with least-privilege permissions |

Both are used the same way: send `Authorization: Bearer <token>` in the header. A token is itself sensitive data, so follow these practical rules:

- **Keep it in an environment variable or a secrets manager**; do not write it into code, commit it, or paste it into an issue or a log. Examples always use a placeholder:

```bash
export GITHUB_TOKEN="<your-token>"
curl -H "Accept: application/vnd.github+json" \
     -H "Authorization: Bearer $GITHUB_TOKEN" \
     -H "X-GitHub-Api-Version: 2022-11-28" \
     https://api.github.com/user
```

- **Least privilege**: if you only read public data, do not grant write permission; if you only need one repository, do not authorize all repositories. Fine-grained tokens are designed exactly for this: choose the repositories, tick the permissions item by item, and set an expiry date.
- **Set an expiry date and rotate regularly**: if a token leaks, the scope of the damage is determined by its permissions and its remaining lifetime.
- **Revoke immediately if it leaks**: deleting the token in your GitHub settings makes it invalid, with no need to change your password. GitHub also scans public repositories for apparently leaked tokens and revokes them automatically, but you cannot rely on that line of defence.

In GitHub Actions you usually do not need to bring your own token: every job has an automatically generated `GITHUB_TOKEN` (the `permissions` in chapter 3 control its scope), which is discarded after use. Only when operating across repositories, or when you need to act as yourself personally, should you consider storing a fine-grained token in secrets.

The REST API has a consistent mode of operation: first look up the documentation to find the endpoint, confirm the parameters and permissions it needs, send the request, and judge the result by the status code — `200` success, `201` created successfully, `401` unauthenticated, `403` insufficient permission or rate limit reached, `404` not found (or no permission to see it), `422` parameter validation failed. When writing automation, always handle these non-success states rather than assuming success.
:::tip[💡 Tip]
First try the endpoint with `gh api` (covered in the next section) or a browser and look at the response structure clearly, then write the logic into your program; writing parsing code from imagination is the most common way to waste time.
:::
:::warning[⚠️ Common mistake]
Hard-coding a token in a script and uploading it to a public repository is the most common source of leaked secrets. Even if you delete that line afterwards, the token remains in the Git history and must be treated as leaked: revoke it immediately and create a new one. The right approach is to read it from an environment variable and add your local config file to `.gitignore`.
:::
:::example[📝 Example 1: Choosing a token type]
**Problem**: A scheduled script only needs to read the issue list of a single private repository. What kind of token should you create, and how should it be configured?

**Steps**:

1. The requirement is a single repository, read-only → a fine-grained token is the best fit.
2. Authorize only that repository, and grant only read access to Issues (plus the necessary read access to Metadata).
3. Set a reasonable expiry date, and store the token in the execution environment's secrets or environment variables.

**Solution**: A fine-grained token, limited to the single repository, with read-only Issues access and an expiry date.
:::
:::example[📝 Example 2: Interpreting a status code]
**Problem**: A script calls the API to create an issue and receives a `422` response. What does that mean, and how should it be handled?

**Steps**:

1. `422` means parameter validation failed; it is not a permission or network problem.
2. Read the error message in the response JSON, which usually points out which field is at fault (for example an empty title, or a label that does not exist).
3. Fix the parameters and send it again; do not blindly retry the same request.

**Solution**: The parameters are wrong; fix them according to the error message and send again.
:::
:::quiz[🧠 Quiz 4-1]
**1. In the REST API, which HTTP method is normally used to create a new resource?**
- [x] `POST`
- [ ] `GET`
- [ ] `DELETE`

> Explanation: `GET` reads, `POST` creates, `PATCH` partially updates and `DELETE` deletes.

**2. What is the main advantage of a fine-grained token over a classic PAT?**
- [x] It can be authorized repository by repository, with finely split permissions and an expiry date
- [ ] It never expires
- [ ] It can be used without authentication

> Explanation: Fine-grained tokens make least-privilege permissions the default, and are the first choice for everyday automation.

**3. If a token is accidentally committed to a public repository, what is the first thing to do?**
- [x] Revoke the token immediately, then create a new one
- [ ] Just delete that line of code
- [ ] Make the repository private

> Explanation: The token remains in the Git history and in copies others may have obtained, so it must be treated as leaked and revoked.

**4. What does an API response of `401` mean?**
- [x] Unauthenticated, or the token is invalid
- [ ] Parameter validation failed
- [ ] The resource was created successfully

> Explanation: `401` is an authentication problem; `422` is parameter validation failure, and `201` means creation succeeded.
:::

## 4-2 Everyday automation with the gh CLI

**gh** is GitHub's official command-line tool. It brings common web operations to the terminal and is naturally suited to being written into scripts. After logging in once (`gh auth login`, with the token kept in the system keychain), you can operate repositories, PRs, issues, releases, Actions and more:

```bash
gh repo clone OWNER/REPO
gh issue list --label bug --limit 20
gh pr create --title "修正登入錯誤" --body "說明……" --draft
gh pr checks 123
gh pr merge 123 --squash
gh run list --limit 5
gh run watch
gh release create v1.2.0 --generate-notes
```

The value of gh comes in three layers. The first is **replacing web clicks**: opening a PR, checking its status and merging, all without leaving the terminal. The second is **scriptable output**: add `--json` to specify fields and then filter with `--jq`, and the output can be consumed by other programs:

```bash
# 列出所有開啟中 PR 的編號與標題
gh pr list --json number,title --jq '.[] | "#\(.number) \(.title)"'

# 找出檢查失敗的 PR 編號
gh pr list --json number,statusCheckRollup \
  --jq '.[] | select(.statusCheckRollup[]?.conclusion == "FAILURE") | .number'
```

The third layer is **`gh api`**: call any REST or GraphQL endpoint directly, with authentication and the correct headers added automatically, so you do not have to handle the token yourself:

```bash
gh api repos/OWNER/REPO
gh api repos/OWNER/REPO/issues --method POST \
  -f title="自動建立的 Issue" \
  -f body="由腳本建立"
gh api user --jq .login
```

`gh api` also has `--paginate`, which automatically pages through and fetches all results (pagination is covered in detail in section 4-3), and `--cache` to cache responses. For personal automation, the most efficient path is to do eighty percent of the work with gh first, and only write code that calls the API when you need complex logic.

Typical everyday automation scenarios include:

- **Batch maintenance**: use a loop to create the same labels in many repositories, sync settings, or check default branch protection.
- **Status patrols**: run `gh run list` or `gh pr list` on a schedule and turn failed CI and long-untouched PRs into a summary.
- **Release flows**: tag, create a release and attach build outputs, all in one command.
- **Aliases**: save common combinations with `gh alias set`, for example saving “list the PRs assigned to me” as a short command.

There are two rules when writing scripts: first, **read first, write later** — before a batch write, use a read-only command to list the objects that will be affected and confirm they are correct before executing; second, **make the script safe to re-run** (idempotent), for example by checking whether a label exists before creating it, so the second run does not error out and stop.
:::tip[💡 Tip]
`gh pr create --fill` fills in the PR title and body automatically from the commit messages; combine it with `--draft` to open a draft first, then use `gh pr ready` to turn it into a regular PR once the checks pass.
:::
:::warning[⚠️ Common mistake]
Parsing gh's human-readable output (table text) in a script is very fragile; a change in column widths or locale breaks it. For any output that a program will consume, always add `--json` to specify the fields, and filter with `--jq` when needed.
:::
:::example[📝 Example 1: Patrolling for failed CI]
**Problem**: Write a command that lists the failed runs among the current repository's 10 most recent workflow runs, showing the name and link.

**Steps**:

1. Use `gh run list --limit 10` to get the recent runs.
2. Add `--json name,conclusion,url` to get structured fields.
3. Use `--jq` to filter for items whose `conclusion` is `failure`.

**Solution**:

```bash
gh run list --limit 10 --json name,conclusion,url \
  --jq '.[] | select(.conclusion == "failure") | "\(.name) \(.url)"'
```
:::
:::example[📝 Example 2: Creating labels in bulk]
**Problem**: You need to create the three labels `bug`, `enhancement` and `documentation` in the current repository, and re-running the script must not error out and stop. Write the approach.

**Steps**:

1. Use a loop to handle each label name in turn.
2. Add `--force` when creating, so an existing label is updated rather than causing an error, making the script safe to re-run.
3. After running, confirm the result with `gh label list`.

**Solution**:

```bash
for label in bug enhancement documentation; do
  gh label create "$label" --force
done
gh label list
```
:::
:::quiz[🧠 Quiz 4-2]
**1. How should a script consume gh's output?**
- [x] Add `--json` to specify the fields, and filter with `--jq` when needed
- [ ] Parse the column positions of the table text
- [ ] Screenshot the output and recognize it

> Explanation: The human-readable format is not guaranteed to be stable; `--json` is the interface meant for programs.

**2. What makes `gh api` more convenient than calling the API yourself with curl?**
- [x] It adds authentication and headers automatically, and can page through results automatically
- [ ] It needs no network connection
- [ ] It can bypass rate limits

> Explanation: `gh api` handles authentication, headers and pagination, but rate limits still apply.

**3. What is the correct order for a batch-write script?**
- [x] First list the affected objects with a read-only command, confirm, then write
- [ ] Write directly and deal with errors if they happen
- [ ] Delete all the data first, then rebuild it

> Explanation: Confirming the scope with a read first avoids batch operations accidentally harming large numbers of objects.

**4. What does it mean for a script to be idempotent (safe to re-run)?**
- [x] Running it a second time does not error out or produce duplicate results
- [ ] The script runs very fast
- [ ] The script needs no permissions

> Explanation: For example, checking whether a label exists before creating it means a re-run gives the same result without stopping.
:::

## 4-3 GraphQL, pagination and rate limits

Each REST API endpoint returns data in a fixed structure; when you need combined information across resources, you often have to make several requests and assemble the result yourself. The **GraphQL API** works differently: there is a single endpoint, `https://api.github.com/graphql`, and the caller describes precisely in the query “which fields I want”, so the server returns only those fields:

```graphql
query {
  viewer {
    login
    repositories(first: 5, orderBy: {field: UPDATED_AT, direction: DESC}) {
      nodes {
        name
        stargazerCount
        defaultBranchRef {
          name
        }
      }
    }
  }
}
```

When calling GraphQL with gh, pass variables with `-F` (typed) or `-f` (string):

```bash
gh api graphql -f query='
  query($owner: String!, $name: String!) {
    repository(owner: $owner, name: $name) {
      name
      issues(states: OPEN) { totalCount }
      pullRequests(states: OPEN) { totalCount }
    }
  }' -F owner=OWNER -F name=REPO
```

GraphQL's advantage is obtaining nested, combined data in a single request without fetching fields you do not need; the costs are more complex query syntax, a different error message structure, and the fact that some operations exist only in REST while others exist only in GraphQL. The rule for choosing: use REST or gh commands for simple single-resource operations; use GraphQL when you need cross-resource aggregation, or data that would take many REST requests to assemble.

**Pagination is a challenge both APIs force you to face.** List endpoints do not return all results at once:

- **REST** uses the `per_page` (items per page, maximum 100) and `page` parameters, and provides the next page's URL in the response's `Link` header. In code, follow the `Link` header rather than guessing page numbers yourself.
- **GraphQL** uses cursor pagination: ask for `pageInfo { hasNextPage endCursor }` in the query, then pass `endCursor` as the `after` parameter for the next page, until `hasNextPage` is `false`.

```graphql
query($cursor: String) {
  viewer {
    repositories(first: 100, after: $cursor) {
      pageInfo { hasNextPage endCursor }
      nodes { name }
    }
  }
}
```

Reading only the first page and assuming you have all the data is the most common hidden bug in automation: it looks fine when the data volume is small, and starts losing data as the project grows. `gh api --paginate` handles REST pagination automatically; when writing your own code, always write the pagination loop in full and test the multi-page case.

**Rate limits protect the platform from abuse.** The limit for authenticated REST requests is 5,000 per hour (counted per token); unauthenticated requests get only 60 per hour. GraphQL is counted in points, 5,000 points per hour, with more complex queries costing more points. Response headers tell you the current state: `x-ratelimit-limit` (the limit), `x-ratelimit-remaining` (what is left) and `x-ratelimit-reset` (the reset time). You can also check at any time:

```bash
gh api rate_limit --jq '.resources.core'
```

Besides the primary limit there is a **secondary rate limit**: a large number of requests in a short time, or many write operations, may earn a `403` or `429` response with a `retry-after` header indicating how many seconds to wait. The correct response is to read the header and retry after waiting as instructed (with exponential backoff), rather than immediately hammering away again — that only makes the limit stricter, and in serious cases the token may be temporarily blocked.

Practical techniques for reducing request volume: only request the fields you need (GraphQL), or set the page size to the maximum to reduce round trips; use conditional requests — send the previous response's `ETag` in an `If-None-Match` header to ask, and if the data has not changed the server returns `304` without consuming rate limit quota; cache data that rarely changes locally; and spread batch work out over time instead of bursting it all in the same minute.
:::tip[💡 Tip]
Add the `rateLimit { cost remaining resetAt }` field to a GraphQL query and you can see directly how many points that query cost, which helps you tune its complexity.
:::
:::warning[⚠️ Common mistake]
Assuming a `403` means insufficient permission and retrying with a more powerful token is often a misdiagnosis: `403` can also mean rate limiting. First check the response body and the `x-ratelimit-remaining` and `retry-after` headers; if it is a limit problem, wait rather than widening permissions.
:::
:::example[📝 Example 1: REST or GraphQL?]
**Problem**: You need a report: for each repository in an organization, its name, number of open issues, number of open PRs and the tag of its most recent release. Which API is more suitable, and why?

**Steps**:

1. The data spans four kinds of resources: repositories, issues, PRs and releases.
2. REST would need several requests per repository, assembled by hand, with the request count growing linearly with the number of repositories.
3. GraphQL can obtain all the fields in a nested structure in a single query.

**Solution**: Use GraphQL to get the combined data in one query, saving both requests and points.
:::
:::example[📝 Example 2: Handling a rate limit]
**Problem**: Halfway through a batch script, it receives a `429` response with the header `retry-after: 60`. What should the script do?

**Steps**:

1. `429` means requests are too frequent, and `retry-after` instructs a 60-second wait.
2. The script should pause for at least 60 seconds before retrying that request, and slow down subsequent requests.
3. At the same time, record progress so the script can resume from the breakpoint if interrupted, rather than starting over.

**Solution**: Wait as `retry-after` instructs, then retry at a slower pace, while saving progress so you can resume.
:::
:::quiz[🧠 Quiz 4-3]
**1. What is the main difference between GraphQL and REST?**
- [x] A single endpoint, with the caller describing which fields to obtain
- [ ] It needs no authentication
- [ ] Its response format is XML

> Explanation: GraphQL uses a query language to specify fields precisely, obtaining nested combined data in one go.

**2. How do you get the next page in GraphQL pagination?**
- [x] Pass the previous page's `endCursor` as the `after` parameter
- [ ] Increment the `page` parameter by one
- [ ] Re-run the same query and it automatically gives the next page

> Explanation: GraphQL uses cursor pagination, fetching page by page according to `hasNextPage` and `endCursor` in `pageInfo`.

**3. Roughly what is the rate limit for authenticated REST API requests?**
- [x] 5,000 per hour
- [ ] 60 per hour
- [ ] There is no limit

> Explanation: Authenticated requests get 5,000 per hour; unauthenticated ones get only 60.

**4. What does a `304` in response to a conditional request (with `If-None-Match`) mean?**
- [x] The data has not changed, so you can use your local cache, and no rate limit quota is consumed
- [ ] The server has failed
- [ ] The token has expired

> Explanation: `304 Not Modified` means the data is unchanged, which is the standard technique for saving rate limit quota.
:::

## 4-4 Webhooks and GitHub Apps

The first three sections were all “your program actively asks GitHub”. A **webhook** is the reverse: GitHub actively notifies your server when an event happens. When setting one up, you specify a receiving URL (the payload URL), the events to subscribe to (for example `push`, `pull_request`, `issues`) and a secret; when an event occurs, GitHub sends an HTTP POST to that URL with JSON describing the event.

Typical uses include notifying a chat tool after a PR is merged, syncing to an external ticketing system when an issue is created, and triggering an external deployment flow when a tag is pushed. The receiving end must get three things right:

1. **Verify the signature**: GitHub computes an HMAC-SHA256 of the content with the secret and puts it in the `X-Hub-Signature-256` header. The receiver must recompute it with the same secret and compare, confirming the request really came from GitHub and was not forged by just anyone:

```python
import hashlib
import hmac

def verify(secret: bytes, payload: bytes, signature: str) -> bool:
    expected = "sha256=" + hmac.new(
        secret, payload, hashlib.sha256
    ).hexdigest()
    return hmac.compare_digest(expected, signature)
```

Note the use of `hmac.compare_digest` for a constant-time comparison, which avoids timing attacks; the secret is shown only as a placeholder, and the real value lives in the server's secrets management, never in code.

2. **Respond quickly, process asynchronously**: first return `2xx` to say you received it, then put the time-consuming work in a queue to be done slowly. If the response is too slow or fails, GitHub marks the delivery as failed and the event may be lost; the settings page lets you view delivery records (deliveries) and manually redeliver, which is very useful when debugging.
3. **Handle duplicates and out-of-order delivery**: the same event may be delivered more than once, so the processing logic must be safe to run repeatedly without error (idempotent); do not assume events arrive in the order they happened either — when necessary, rely on the time and state inside the event content.

**A GitHub App is the standard way to build a formal integration.** It differs from a personal token in its identity and authorization model:

| Aspect | Personal token (PAT) | GitHub App |
| --- | --- | --- |
| Identity | Represents a particular user personally | An independent bot identity (`name[bot]`) |
| Installation scope | Bound to a personal account | Can be installed on specific organizations / repositories, authorized one by one |
| Permissions | Set by scope or per-repository permissions | Declares the permissions it needs, approved by the installer |
| Token | Long-lived; you must store and rotate it yourself | Exchanges a private key for a short-lived installation token (about 1 hour) |
| Events | Webhooks must be set up separately | Built-in webhook subscription that takes effect automatically on installation |

A GitHub App works like this: the developer registers the App and declares its permissions and subscribed events; a user installs the App on their organization or repository and approves the permissions; the App signs a JWT with its private key and exchanges it with GitHub for a short-lived token specific to that installation, then calls the API with that token; when an event occurs, GitHub notifies the App's server through the App's webhook.

When should you use which? For personal scripts and one-off automation, a fine-grained token or gh is enough; when providing something for other people or teams to use long-term, needing an independent identity and fine-grained authorization, or needing to respond to events in real time, build a GitHub App. Sharing a personal token with the whole team is the worst approach: the permissions are too broad, you cannot audit who did what, and when someone leaves you have to replace the token everywhere.

Finally, look at this chapter's tools together: **REST / GraphQL are interfaces for actively querying and operating, gh is their command-line wrapper, webhooks are the event notification channel, and a GitHub App packages identity, permissions and events into a formal integration.** When designing automation, first ask three questions: whose identity is operating? Is it active querying or passive notification? What is the minimum permission scope? The answers naturally point to the right tool.
:::tip[💡 Tip]
When developing a webhook, use the redeliver feature on the delivery records page to resend real events for debugging; that is closer to reality than forging JSON by hand. You can also point the receiving URL at a request-inspection tool first to confirm the event content structure before writing the processing logic.
:::
:::warning[⚠️ Common mistake]
Processing webhook content without verifying the signature turns the receiving URL into a public interface anyone can call: a forged “PR merged” event could trigger a deployment. Signature verification is a required step, not an optional best practice.
:::
:::example[📝 Example 1: Choosing an integration approach]
**Problem**: Which approach suits each of the following situations? A. Personally tidying up expired issues in your own repositories every week; B. A service provided for several teams to install that automatically labels PRs; C. Notifying an external chat tool in real time after a PR is merged.

**Steps**:

1. A is personal, active querying and operating → a fine-grained token or a gh script.
2. B is for others to install, with an independent identity, running long-term → a GitHub App.
3. C needs real-time notification when an event happens → a webhook (which a GitHub App can provide built in).

**Solution**: Use a personal token / gh for A, a GitHub App for B, and a webhook for C.
:::
:::example[📝 Example 2: Webhook processing flow]
**Problem**: A service receives a webhook and immediately runs a 5-minute deployment before responding; as a result GitHub shows the delivery as failed, and the deployment is triggered repeatedly. What is wrong, and how do you fix it?

**Steps**:

1. The response is too slow, so GitHub judges the delivery to have failed, and later redelivery causes repeated triggering.
2. Fix: on receiving a request, verify the signature first, immediately return `2xx`, and put the deployment in a background queue.
3. Make the deployment logic safe to re-run, and deduplicate by event identifier so repeated deliveries do not cause repeated deployments.

**Solution**: Respond quickly, process asynchronously and deduplicate — that is how to handle webhooks correctly.
:::
:::quiz[🧠 Quiz 4-4]
**1. In which direction does a webhook work?**
- [x] When an event happens, GitHub actively sends a POST notification to your server
- [ ] Your program periodically polls GitHub for new events
- [ ] It is only sent when a user presses a button on the web page

> Explanation: A webhook is an event-driven push mechanism; no polling is needed.

**2. What is the purpose of verifying a webhook signature?**
- [x] To confirm the request really came from GitHub and was not forged
- [ ] To make transmission faster
- [ ] To compress the JSON content

> Explanation: Only by computing the HMAC with the secret and comparing in constant time can you trust the event content.

**3. What is the key difference between a GitHub App and a personal token?**
- [x] An independent bot identity, installable and authorized repository by repository, using short-lived tokens
- [ ] It can operate without any permissions
- [ ] It can only read public data

> Explanation: An App's identity, authorization and short-lived token model suits formal team integrations.

**4. What is the correct processing order for a webhook receiver?**
- [x] Verify the signature → quickly return 2xx → process time-consuming work asynchronously
- [ ] Do all the work first → respond only at the end
- [ ] Process without verifying; that is fastest

> Explanation: Responding quickly avoids failed deliveries and repeated triggering, and signature verification must not be skipped.
:::
:::try[🧪 Try it]
1. Use `gh api user --jq .login` to confirm your login identity, then use `gh api rate_limit` to see your current rate limit quota.
2. Use `gh pr list --json number,title` to list the open PRs in a repository, then practise using `--jq` to keep only the titles.
3. Create a fine-grained token authorized only for read-only Issues access to a single practice repository, use curl to read that repository's issue list, and delete the token once you have confirmed it works.
4. Use `gh api graphql` to query your account and the names of your 5 most recently updated repositories, and compare the number of requests REST would need for the same data.
5. Set up a webhook in a practice repository pointing the receiving URL at a request-inspection tool, create an issue and observe the JSON structure that arrives, then practise redeliver on the delivery records page.
:::
:::challenge[🔥 Challenge]
1. Write a script that patrols several repositories for their open PR counts and failed CI, and outputs a Markdown summary; it must handle pagination and rate limits correctly.
2. Design a service that receives `pull_request` webhooks: verify the signature, handle only merge events, respond quickly and record asynchronously, and explain how you deduplicate.
3. Compare “the team shares one classic PAT” with “building a GitHub App” across permissions, auditing and staff changes, and write your recommendation.
:::
:::key[🔑 Key terms]
**REST API**: An interface where URLs correspond to resources and HTTP methods express operations. **PAT**: A personal access token, in classic (scope-authorized) and fine-grained (per-repository, finely split permissions) forms. **scope**: A permission-range label on a classic PAT, such as `repo` or `workflow`. **gh CLI**: GitHub's official command-line tool, for scriptable operation of PRs, issues, releases and the API. **`--json` / `--jq`**: gh options for outputting structured data and filtering it. **GraphQL**: A query interface with a single endpoint where the caller describes the fields it needs. **pagination**: Fetching list results in batches; REST uses page numbers and the Link header, GraphQL uses cursors. **rate limit**: The request ceiling per unit of time, counted in requests for REST and points for GraphQL. **ETag / conditional request**: Asking with `If-None-Match` whether data has changed; if it has not, the reply is `304` and no quota is consumed. **webhook**: A mechanism by which GitHub actively POSTs a notification to an external server when an event happens. **signature verification**: Computing an HMAC with the secret and comparing it with `X-Hub-Signature-256` to confirm the request's origin. **GitHub App**: A formal integration approach with an independent identity, installable authorization and short-lived tokens.
:::
:::exam[🏆 Chapter 4 test]
**1. When calling the REST API to read private repository data, how should the authentication header be written?**
- [x] `Authorization: Bearer <token>`
- [ ] Put the password in a URL parameter
- [ ] No authentication is needed

> Explanation: The API always authenticates with a token; passwords cannot be used with the API.

**2. When you only need read-only access to a single repository, what is the most suitable token?**
- [x] A fine-grained token, limited to that repository, read-only, with an expiry date
- [ ] A classic PAT with every scope ticked
- [ ] Give the script your account password

> Explanation: Least privilege is the basic principle, and fine-grained tokens are designed exactly for this.

**3. What is `gh pr list --json number,title` for?**
- [x] Outputting PR numbers and titles as structured JSON for a script to consume
- [ ] Converting PRs into images
- [ ] Deleting all PRs

> Explanation: `--json` specifies the fields to output, and combined with `--jq` it can filter further.

**4. Which of the following situations best suits GraphQL?**
- [x] Obtaining a combined report of several repositories and their issue and PR counts in one go
- [ ] Creating a single issue
- [ ] Downloading a single file

> Explanation: Cross-resource nested aggregation is GraphQL's strength; single-resource operations are fine with REST or gh.

**5. When a REST list endpoint returns only the first page, what is the correct approach?**
- [x] Follow the `Link` header page by page, or use `gh api --paginate`
- [ ] Assume the first page is everything
- [ ] Set `per_page` to ten thousand

> Explanation: `per_page` is capped at 100; pagination must be handled in full, or data will be lost as it grows.

**6. What should you do on receiving `429` with a `retry-after` header?**
- [x] Wait the indicated number of seconds before retrying, and slow down your request rate
- [ ] Immediately keep retrying until it succeeds
- [ ] Switch to a token with broader permissions

> Explanation: This is a rate limit signal; waiting and backing off as instructed is the correct response.

**7. What is an effective way to save rate limit quota?**
- [x] Using ETag conditional requests and a local cache
- [ ] Opening more threads to request in parallel
- [ ] Querying the remaining quota every second

> Explanation: When data is unchanged, `304` consumes no quota; parallel bursting instead makes secondary limits more likely.

**8. Why must a webhook receiver verify the signature?**
- [x] To confirm the request came from GitHub and avoid forged events triggering follow-up actions
- [ ] To make the JSON easier to parse
- [ ] To reduce network traffic

> Explanation: An unverified receiver is effectively a public interface that anyone can forge events for.

**9. What characterizes the token a GitHub App uses?**
- [x] A short-lived installation token that expires in about an hour
- [ ] It is permanently valid and needs no safekeeping
- [ ] It is the same as the user's password

> Explanation: An App exchanges its private key for a short-lived token, reducing the impact of a leak.

**10. For an automation integration shared by a team long-term, what should you choose?**
- [x] A GitHub App, with an independent identity and per-repository authorization
- [ ] Sharing one member's personal token
- [ ] Sharing the administrator account password

> Explanation: Shared personal credentials cannot be audited, have overly broad permissions and are hard to wind down when people leave; an App is the formal approach.
:::
