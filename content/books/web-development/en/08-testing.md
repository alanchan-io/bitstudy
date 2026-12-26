---
title: 'Testing & Quality'
order: 8
level: 3
minutes: 23
summary: 'Start from the pain of "fixing one thing and breaking another" to see how testing guards quality; write unit and integration tests, understand the roles of frontend component and end-to-end tests, and wire tests into continuous integration so every commit is verified automatically.'
---

:::note[📌 Chapter Overview]
As a site grows, nothing is more unsettling than "changing one line without knowing what else broke". Clicking through manually works for a while, but as features multiply it becomes impossible to cover everything, let alone repeat the entire pass after every change. This chapter builds the habit of automated testing: why test, how to write a good test from day one, what unit, integration, frontend, and end-to-end tests should each cover, and how continuous integration turns verification into a mandatory gate on every commit. By the end you will move from "hoping nothing broke" to "confident with evidence".
:::

## 8-1 Why Test

Consider a familiar scene: to fix a login bug you change the validation function, deploy, and registration mysteriously stops working. This "fix A, break B" phenomenon is called a **regression**, the most common enemy in the evolution of software.

| Verification method | Advantages | Limitations |
| --- | --- | --- |
| Manual testing | Intuitive; catches layout and experience issues | Time-consuming, easy to miss things, hard to repeat |
| Automated testing | Fast, repeatable, instant feedback after changes | Requires time to write and maintain |
| Type checking / linting | Catches syntax and type errors early | Cannot guarantee business logic is correct |

The value of tests goes beyond "finding bugs": they are **executable specifications**. They spell out "given this input, expect this output", so anyone changing the code later immediately sees whether an original agreement was violated. For a team, tests are also a collaboration safety net that makes refactoring and iteration safe.

The industry commonly arranges proportions using the **test pyramid**: a wide base of fast, cheap **unit tests**, a middle layer of **integration tests** checking module cooperation, and a small top of slower, more fragile **end-to-end tests** covering complete user flows. Fewer tests as you go up gives the best return on effort.

A good test usually follows the **AAA** pattern:

1. **Arrange**: prepare input data and environment.
2. **Act**: call the function or endpoint under test.
3. **Assert**: compare the actual result with the expected one.

:::tip[💡 Tip]
Do not wait until "all features are finished" to add tests. Start with the business logic that changes most often and breaks most easily (discount calculation, permission checks, form validation) for the fastest feedback and biggest payoff; each time you fix a bug, add a test that reproduces it so it cannot return.
:::

:::warning[⚠️ Common mistakes]
Testing only the "happy path" where everything succeeds, leaving out empty values, out-of-range inputs, insufficient permissions, and network failures — real users hit exceptional cases most often. The opposite extreme is chasing 100% coverage with hollow tests that only check whether code ran, never whether the result is right.
:::

:::example[📝 Example 1: Writing your first test with AAA]
**Problem**: A function `calcDiscount(price, isMember)` gives members 10% off and non-members the original price. Write two test cases using the AAA structure.

**Steps**:

1. Arrange: prepare price 1000 and the membership flag.
2. Act: call `calcDiscount(1000, true)` and `calcDiscount(1000, false)`.
3. Assert: the first should be 900, the second 1000.

**Solution**:

```js
it('member gets 10% off', () => expect(calcDiscount(1000, true)).toBe(900));
it('non-member pays full price', () => expect(calcDiscount(1000, false)).toBe(1000));
```

The test states clearly "this input, this expectation", so changes to pricing rules reveal any deviation immediately.
:::

:::example[📝 Example 2: Adding edge cases to the discount function]
**Problem**: Following the previous example, what other boundaries and exceptions should `calcDiscount` be tested against? List three with their expectations.

**Steps**:

1. Price 0: should return 0, not a negative number or an exception.
2. Negative price: should throw or reject, avoiding a negative discounted amount.
3. Non-numeric input (such as a string): should return a clear error rather than computing `NaN`.

**Solution**:

```js
it('rejects negative price', () => expect(() => calcDiscount(-1, true)).toThrow());
it('zero price stays zero', () => expect(calcDiscount(0, true)).toBe(0));
```

Including boundaries and invalid input surfaces hidden assumptions and makes the function's behavior clearer.
:::

:::quiz[🧠 Quiz 8-1]
**1. What is the phenomenon "fixing login breaks registration" called?**
- [x] Regression
- [ ] Refactoring
- [ ] Deployment

> Explanation: A regression is an existing feature unexpectedly failing after a change; automated tests are the main way to catch it.

**2. What is the correct order of the AAA pattern?**
- [x] Arrange → Act → Assert
- [ ] Assert → Act → Arrange
- [ ] Act → Arrange → Assert

> Explanation: Prepare data and environment first, call the subject under test, then compare against the expected result — a clear, readable structure.

**3. According to the test pyramid, which type of test should be most numerous?**
- [x] Unit tests
- [ ] End-to-end tests
- [ ] Manual acceptance tests

> Explanation: Unit tests are fast, cheap, and precise at locating faults, so they suit broad coverage; E2E tests are slower and focus on key flows.
:::

## 8-2 Unit and Integration Tests

When writing tests, first distinguish two layers: **unit tests** verify a single function or module in isolation, while **integration tests** verify that multiple modules (for example routes plus database) work together correctly.

| Aspect | Unit test | Integration test |
| --- | --- | --- |
| Scope | One function or class | Multiple modules, API, and database |
| Speed | Extremely fast (milliseconds) | Slower; needs environment setup |
| Dependencies | Isolated with test doubles (mock/stub) | Real or dedicated test database |
| Best at finding | Logic errors, missed boundaries | Interface mismatches, SQL errors, config issues |

The essence of a unit test is **isolation**: if you do not want to hit a third-party postage API while testing "calculate shipping", return fixed data with a test double (mock/stub) so the test stays fast and deterministic. Common tools include Vitest and Jest (JavaScript) and pytest (Python).

An integration test connects real parts: use Supertest to send requests to Express routes, paired with a **dedicated test database**, to verify that "POST `/api/posts` really writes a post and returns 201".

```js
import request from 'supertest';
import { app } from '../app.js';
it('creates a post retrievable from the database', async () => {
  const res = await request(app).post('/api/posts')
    .send({ bookTitle: 'Bit Study', content: 'My notes' });
  expect(res.status).toBe(201);
  expect(res.body.data.book_title).toBe('Bit Study');
});
```

The biggest risk in integration tests is "data left by one test interfering with the next", so reset the test database before and after every test (clear tables or roll back transactions), and never connect to the production database.

:::tip[💡 Tip]
Prepare separate environment variables for integration tests (e.g. `DATABASE_URL` pointing to `app_test.db`) and check the environment name at startup; refuse destructive resets outside the test environment to avoid "running tests wiped production data".
:::

:::warning[⚠️ Common mistakes]
Letting unit tests connect directly to production databases or external APIs, making tests slow, flaky, and prone to writing real data. The opposite error is mocking too aggressively — replacing every step inside the function under test so the test only verifies the mock itself and never exercises real logic.
:::

:::example[📝 Example 1: Writing a unit test for form validation]
**Problem**: `validateEmail(email)` requires a non-empty value containing `@`. Write at least three test cases covering valid and invalid input.

**Steps**:

1. Valid email: `user@example.com` should return `true`.
2. Empty string: should return `false`.
3. String without `@`, `user.example.com`: should return `false`.

**Solution**:

```js
it.each([
  ['user@example.com', true], ['', false], ['user.example.com', false],
])('validateEmail(%s) should be %s', (input, expected) => {
  expect(validateEmail(input)).toBe(expected);
});
```

Parameterized tests cover multiple inputs concisely and make adding new cases easy.
:::

:::example[📝 Example 2: Designing data isolation for integration tests]
**Problem**: Integration tests create posts, but after running five times in a row a test listing posts fails due to accumulated data. Propose a fix and explain how to protect production data.

**Steps**:

1. Clear and rebuild the test database tables before each test case (`beforeEach`) so the starting state is identical.
2. Use a separate file `app_test.db`, chosen by `NODE_ENV=test`.
3. Add a guard in the database connection module: if a reset function is called while `NODE_ENV !== 'test'`, throw an error.

**Solution**:

```js
beforeEach(() => db.exec('DELETE FROM posts; DELETE FROM users;'));
```

Tests become independent and repeatable in any order; the dedicated database and environment guard keep production data completely safe.
:::

:::quiz[🧠 Quiz 8-2]
**1. What is the main difference between unit and integration tests?**
- [x] Unit tests isolate a single unit; integration tests verify multiple modules working together
- [ ] Unit tests can only run on the frontend
- [ ] Integration tests need no assertions

> Explanation: Unit tests focus on one function's logic; integration tests check that routes, databases, and other real parts connect correctly.

**2. What is the main purpose of a test double (mock) in a unit test?**
- [x] Isolating external dependencies so tests are fast and stable
- [ ] Making the shipped application run faster
- [ ] Replacing database backups

> Explanation: Replacing unstable external services with controllable return values keeps tests independent of network or third-party state.

**3. What should integration tests most avoid?**
- [x] Connecting directly to the production database and clearing tables
- [ ] Using a dedicated test database
- [ ] Resetting test data before each case

> Explanation: Integration tests must run in an isolated environment; touching production can destroy real user data permanently.
:::

## 8-3 Frontend Component and End-to-End Tests

Just as the backend has unit and integration tests, the frontend and complete user flows need protection too. These two stand in the user's shoes, asking "does the screen appear as expected, and does interaction flow smoothly?"

| Type | Subject | Typical tools | Character |
| --- | --- | --- | --- |
| Frontend component test | One component or interaction logic | Vitest + Testing Library | Fast; focuses on accessible roles and text |
| End-to-end test (E2E) | Complete flow in a real browser | Playwright, Cypress | Closest to reality, but slower and environment-sensitive |

The key mindset of **component testing** is "query like a user", not relying on CSS classes or internal variables. Testing Library encourages `getByRole('button', { name: 'Submit' })` and `getByLabelText('Email')`: resilient to style refactors and simultaneously checking that accessibility labels are in place (echoing Chapter 2).

```js
it('shows an error when password is empty', async () => {
  render(<LoginForm />);
  await userEvent.click(screen.getByRole('button', { name: 'Log in' }));
  expect(screen.getByText('Please enter a password')).toBeInTheDocument();
});
```

**End-to-end tests** launch a real browser and drive from entering the URL to the expected result, e.g. "register → log in → publish → see the new post in the list". They catch interface mismatches, wrong Cookie settings, and broken routing that only surface when the whole system runs together.

```js
test('a member can log in and publish a post', async ({ page }) => {
  await page.goto('/login');
  await page.getByLabel('Email').fill('member@example.com');
  await page.getByLabel('Password').fill('secret123');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('link', { name: 'Write a post' }).click();
  await page.getByLabel('Book title').fill('Bit Study');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByText('Bit Study')).toBeVisible();
});
```

Because E2E is costly and sensitive to environmental changes, limit it to the most critical business flows such as "register, log in, place an order", and use "wait for the element to appear" instead of fixed sleeps to avoid timeouts and false alarms.

:::tip[💡 Tip]
When a frontend test cannot find a button or field, do not rush to add `data-testid`; try roles and labels first. It often also exposes an accessibility defect — a form missing `<label>` or a button without a readable name — killing two birds with one stone.
:::

:::warning[⚠️ Common mistakes]
Scattering fixed pauses such as `await page.waitForTimeout(2000)` throughout E2E tests. Async loading time varies by machine: too long wastes time, too short fails randomly. Use conditional waits like `expect(...).toBeVisible()` or `waitFor`. Another error is writing an E2E test for every small button, making the suite slow and hard to maintain.
:::

:::example[📝 Example 1: Making a brittle component test robust]
**Problem**: A test locates the submit button with `container.querySelector('.btn-primary')` and breaks whenever the design changes classes. Rewrite it from the user's perspective.

**Steps**:

1. Identify the button's accessible name and role (`<button>Submit</button>`).
2. Use `screen.getByRole('button', { name: 'Submit' })` instead of depending on a style class.
3. Simulate a click and assert that the expected message appears.

**Solution**:

```js
await userEvent.click(screen.getByRole('button', { name: 'Submit' }));
expect(screen.getByRole('alert')).toHaveTextContent('Please enter a book title');
```

The test is decoupled from visual styling, so a redesign will not cause false failures, while also verifying the message has appropriate semantics.
:::

:::example[📝 Example 2: Choosing which flows deserve E2E tests]
**Problem**: An e-commerce site has four features: search products, add to cart, check out and pay, and change the member avatar. Which should get E2E tests and why?

**Steps**:

1. Search and add to cart can first be verified with integration tests against the API; E2E depends on importance.
2. Checkout and payment directly affect revenue and spans frontend, API, database, and payment provider — the strongest candidate for a full E2E test.
3. Changing an avatar is a simple feature adequately covered by component and integration tests; no expensive browser flow needed.

**Solution**: Prioritize E2E for "checkout and payment", and optionally add the main path "add to cart through checkout". Reserving E2E for high-risk, multi-layer paths balances coverage and speed.
:::

:::quiz[🧠 Quiz 8-3]
**1. How does Testing Library recommend locating page elements?**
- [x] By accessible role and label, e.g. `getByRole`, `getByLabelText`
- [ ] By auto-generated CSS class names
- [ ] By line number in the source file

> Explanation: Role- and label-based queries match the user's perspective, survive style refactors, and also check accessibility.

**2. What are E2E tests best used to verify?**
- [x] Critical flows spanning frontend and backend, close to real usage
- [ ] The output of a single pure function
- [ ] Code indentation style

> Explanation: E2E catches problems that only appear once the whole system is integrated, but costs more, so focus on key paths.

**3. What is the better way to wait for an async element in E2E?**
- [x] Conditional waiting such as `expect(...).toBeVisible()`
- [ ] A fixed five-second pause
- [ ] No wait at all, asserting immediately

> Explanation: Conditional waits continue as soon as the element is ready, balancing stability and speed; fixed pauses are slow and unreliable.
:::

## 8-4 Continuous Integration Basics

Even after writing tests, relying on "remembering to run them manually" eventually lets things slip. **Continuous Integration (CI)** means that every time code is pushed to the repository, an automated service reinstalls dependencies in a clean environment, runs checks and tests, and reports pass or fail.

| Stage | Common command | Purpose |
| --- | --- | --- |
| Install dependencies | `npm ci` | Reproduce a consistent environment from the lockfile |
| Static checks | `npm run lint` | Catch syntax, style, and potential issues |
| Automated tests | `npm test` | Verify unit, integration, and key flows |
| Build | `npm run build` | Confirm the production bundle succeeds |

Using GitHub Actions as an example, create `.github/workflows/ci.yml` at the repository root:

```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npm run lint && npm test && npm run build
```

The value of CI is **fast feedback**: broken code is blocked before merging, so the team never pulls "someone else's already-broken version" onto their machine. Combined with branch protection rules (requiring CI to pass before merging), quality becomes part of the process rather than a matter of self-discipline.

Secrets (database passwords, deploy keys) must not be written into YAML; store them in the platform's "Secrets" settings and inject them as environment variables. The database used by CI tests should likewise be an isolated test environment.

:::tip[💡 Tip]
Order checks by "fastest failure first": run lint and unit tests (usually seconds) before integration and E2E. Obvious syntax or logic errors then return immediately instead of making you wait for the entire pipeline.
:::

:::warning[⚠️ Common mistakes]
Leaving the CI "red light" unaddressed for days until everyone stops noticing — automation then becomes cosmetic. An equally serious error is committing production keys into config files or commits, effectively publishing the front-door key in the repository.
:::

:::example[📝 Example 1: Designing a CI pipeline for a project]
**Problem**: A Node.js project has `lint`, `test`, and `build` scripts, and tests need `DATABASE_URL`. Explain how to configure CI for both secret safety and ordering efficiency.

**Steps**:

1. Trigger on `push` and `pull_request`, restoring dependencies with `npm ci` for consistent versions.
2. Run `lint` → `test` → `build` so the fastest detection comes first.
3. Point `DATABASE_URL` at a test database whose value is injected from platform Secrets, never written in YAML.

**Solution**:

```yaml
      - run: npm ci && npm run lint && npm run build
      - run: npm test
        env:
          DATABASE_URL: ${{ secrets.TEST_DATABASE_URL }}
```

Secrets stay separate from code, the test environment is isolated, and failures feed back as early as possible.
:::

:::example[📝 Example 2: Diagnosing "passes locally, fails in CI"]
**Problem**: All tests pass locally, but CI fails after pushing. List three common causes and how to investigate each.

**Steps**:

1. Environment differences: CI runs Linux, local is Windows, so path separators or case sensitivity differ (`Img.png` vs `img.png`).
2. Dependency versions: local has older packages, CI installed newer ones from `package-lock.json`; standardize on `npm ci`.
3. Environment variables or time zone: CI lacks a Secret, or a different time zone breaks a time assertion; check Secrets and whether tests depend on local time zone.

**Solution**: Read the CI failure log first to locate the error, then compare OS, lockfile, and environment variables in order. Making tests independent of local-specific state is what achieves "runs here, runs everywhere".
:::

:::quiz[🧠 Quiz 8-4]
**1. When does CI normally run automatically?**
- [x] On every code push or pull request
- [ ] *Only* one month after launch
- [ ] When a user manually triggers it in a browser

> Explanation: CI automatically verifies each commit or PR in a clean environment so problems are caught early.

**2. When a CI config needs a database password, what should be done?**
- [x] Store it in platform Secrets and inject it as an environment variable
- [ ] Write it directly into YAML and commit
- [ ] Paste it into the README for the team to copy

> Explanation: Config files are public in the repository; secrets must be stored securely by the platform and injected at runtime.

**3. Which is a better ordering of CI steps?**
- [x] Lint and unit tests first, then integration and E2E, then build
- [ ] Run the slowest E2E tests first
- [ ] Only build, without running tests

> Explanation: Fast, failure-prone checks first give immediate feedback and save waiting time.
:::

:::try[🧪 Try it]
Write three unit tests (including one exception case) for `createPost` from Section 6-3 or any pure function, and run `npm test`. Then deliberately break a calculation inside the function and rerun the tests to watch them turn red and report the difference between expected and actual. Restore the code and confirm green again — experiencing the feedback tests provide.
:::

:::challenge[🔥 Challenge]
Plan a complete test suite for the "reading-notes sharing site": list at least four unit-test targets, three integration-test endpoints (including permission and database verification), one end-to-end main flow, and a CI workflow that automatically runs checks and tests on every push with secrets injected safely.
:::

:::key[🔑 Key terms]
**Test**: an activity verifying program behavior against expected results. **Regression**: an existing feature unexpectedly failing after a change. **Test pyramid**: a proportion model of many fast unit tests, moderate integration tests, and few E2E tests. **AAA**: Arrange, Act, Assert — a three-part test structure. **Unit test**: isolated verification of a single function or module. **Integration test**: verifying cooperation across modules and the database. **Test double (mock/stub)**: a controllable substitute for an external dependency. **Frontend component test**: verifying one component's rendering and interaction. **End-to-end test (E2E)**: verifying a complete user flow in a real browser. **Continuous Integration (CI)**: automatically running checks and tests on every commit. **Branch protection**: a repository rule requiring checks to pass before merging. **Secrets**: a platform mechanism for securely storing credentials.
:::

:::exam[🏆 Chapter 8 exam]
**1. Which is NOT a main value of automated testing?**
- [x] Guaranteeing the program has no bugs at all
- [ ] Catching regressions early
- [ ] Serving as executable behavioral specifications

> Explanation: Tests greatly reduce risk but cannot prove "zero bugs"; they provide fast feedback and confidence, not absolute certainty.

**2. What does "Assert" do in AAA?**
- [x] Compares the actual result with the expected one
- [ ] Installs the test framework
- [ ] Deploys to production

> Explanation: Assertion is the heart of a test, explicitly stating "the result should be this" and failing when it is not.

**3. Which statement about the test pyramid is correct?**
- [x] Unit tests are most numerous and fastest; E2E tests are fewest and closest to reality
- [ ] E2E tests should make up the largest share
- [ ] All three types have the same cost and speed

> Explanation: Lower layers are faster and cheaper for broad coverage; upper layers are slower and more fragile, so focus them on key flows.

**4. What is the main purpose of using mocks in unit tests?**
- [x] Isolating external dependencies so tests are stable and fast
- [ ] Increasing lines of code
- [ ] Replacing version control

> Explanation: Substituting controllable return values for network or database dependencies keeps the test focused on the logic under test.

**5. Which problem are integration tests best at finding?**
- [x] Whether routes, SQL, and database configuration work together correctly
- [ ] Whether a button's border radius is 8px
- [ ] Whether variable names follow style guidelines

> Explanation: Integration tests exercise real modules together, exposing interface mismatches, SQL errors, and configuration issues.

**6. How should integration tests avoid interfering with one another?**
- [x] Use a dedicated test database and reset data before and after each case
- [ ] Share the production database across all tests
- [ ] Let tests accumulate data in execution order

> Explanation: Tests must be independent and repeatable in any order; isolation and reset are basic discipline.

**7. How does Testing Library recommend finding frontend elements?**
- [x] By role and readable label, e.g. `getByRole`, `getByLabelText`
- [ ] By dynamically generated style classes
- [ ] By index among DOM children

> Explanation: Querying the way users perceive the interface makes tests more stable and also validates accessibility semantics.

**8. What is the most robust way to wait for an element in E2E?**
- [x] Conditional waiting such as `expect(...).toBeVisible()`
- [ ] A fixed three-second pause
- [ ] Reading immediately without waiting

> Explanation: Conditional waits proceed as soon as the element is ready, independent of machine speed, balancing stability and efficiency.

**9. Which statement about CI workflows and secret management is correct?**
- [x] Secrets live in platform Secrets and are injected as environment variables, never written in config files
- [ ] Writing the production DB password into YAML makes testing easier
- [ ] CI only needs to build, not run tests

> Explanation: Repositories are public, so secrets must be separated; CI must also run checks and tests to actually guard quality.

**10. How can a team prevent CI from gradually becoming useless?**
- [x] Put fast checks first, fix red builds promptly, and require passing CI via branch protection
- [ ] Batch-fix a week's worth of red builds at once
- [ ] Disable checks whenever they fail

> Explanation: CI's effectiveness depends on feedback speed and discipline; ignoring or disabling checks turns automation into decoration.
:::
