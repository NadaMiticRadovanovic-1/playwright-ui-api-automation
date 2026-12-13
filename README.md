# Playwright UI + API Automation

[![Playwright Tests](https://github.com/NadaMiticRadovanovic-1/playwright-ui-api-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/NadaMiticRadovanovic-1/playwright-ui-api-automation/actions/workflows/playwright.yml)

A portfolio test automation framework in **Playwright + TypeScript** covering web UI, mobile and REST API testing of one realistic e-commerce application, running in **GitHub Actions CI** on every push to `main` and every pull request. CI starts **the whole application in Docker** and tests that copy.

| Layer | System under test |
|---|---|
| UI (desktop + mobile) | [Practice Software Testing – Toolshop](https://practicesoftwaretesting.com) |
| API | [Toolshop REST API](https://api.practicesoftwaretesting.com) · [Swagger](https://api.practicesoftwaretesting.com/api/documentation) |

UI and API are the **same application**, so tests can prepare state through the API and check it in the browser, or act in the browser and check the result through the API.

## What it demonstrates

- **Page Object Model**: locators as Playwright `Locator` properties (lazy, never stale), page objects hold locators and actions only, assertions stay in tests
- **Locator strategy**: the app's `data-test` attributes via `getByTestId` (`testIdAttribute: 'data-test'`), roles and labels where they fit
- **Hybrid API + UI tests**: cart filled through the API and shown in the browser, login by putting an API token in `localStorage`, an order placed in the browser verified through the API
- **UI checked against the API**: search counts, category filter, sorting and paging in the browser must match what the API returns
- **Network mocking** with `page.route`: the out-of-stock case changes one API response, because stock on the shared demo changes with every order
- **API schema validation** with [zod](https://zod.dev): every response is checked against a contract, and a failure names the exact field that broke
- **Contract check**: every endpoint the client uses must still exist in the API's published OpenAPI spec
- **Two kinds of API helpers**: setup helpers that throw on failure (a test never starts from a bad state) and `raw*` helpers that return status + body for negative tests
- **Fixtures in one place** (`src/fixtures.ts`): a customer registered **once per worker** through the API, a fresh login token per test (tokens expire after 5 minutes), a guest cart created and deleted around each test
- **Test data hygiene on a shared public app**: unique `QA` tags in every user, order and message; carts deleted after each test; no hard-coded products, prices or ids, because the shared catalogue changes and is reset regularly
- **Known defects tracked with `test.fail()`**: the test passes while the bug exists and turns red when it is fixed
- **No fixed or redundant waits**: Playwright actions and web-first assertions wait on their own; page objects wait on real events (the API response that reloads the grid, the postcode lookup)
- **Cross-browser**: UI suite on Chromium, Firefox and WebKit; mobile suite on Pixel 7 and iPhone 14
- **Self-contained CI**: type check, then the application (Angular UI, Laravel API, MariaDB) starts in Docker with a freshly seeded database and all projects run against it; the HTML report is uploaded as an artifact; retries only in CI so local runs show flakiness honestly

## Project structure

```
playwright.config.ts          # projects: ui, ui-firefox, ui-webkit, mobile, mobile-ios, api
src/
  fixtures.ts                 # page objects, API clients, customer (worker), loggedInPage, guestCart
  api/toolshop.api.ts         # API client: users, products, categories, carts, orders, messages
  api/toolshop.schemas.ts     # zod response contracts
  api/http.ts                 # shared parse (throws) / raw (never throws) response handling
  data/                       # builders for users, orders, messages; price helpers; product picker
  pages/                      # header, products, product, cart, checkout, login, account, register, contact
tests/
  api/                        # products, carts, users, orders, messages, contract
  ui/                         # catalog, cart, checkout, auth, forms, i18n, api-to-ui
  mobile/                     # phone navigation, tap to cart, layout at phone width
docs/TEST-PLAN.md             # test plans, suites and test case IDs
.github/workflows/playwright.yml
```

## Test coverage

**120 test runs**: 36 API tests, 26 UI tests × 3 desktop browsers, 3 mobile tests × 2 devices.

The tests are organised in three test plans, one per type: **TP-API** (`tests/api`), **TP-UI** (`tests/ui`) and **TP-MOB** (`tests/mobile`). Each plan is split into suites by feature, and every test case has an ID (for example `API-012`, `UI-016`, `MOB-002`) that links to the test that runs it. The plans also hold **30 manual test cases** with steps and expected results, for features not automated yet (favourites, payment methods, 2FA, invoices, admin) and for checks that need a person (real phones, accessibility, visual review). See [docs/TEST-PLAN.md](docs/TEST-PLAN.md).

| Area | Covered |
|---|---|
| Products API | pagination, sort, details, unknown id, search, filters by category and brand |
| Cart API | full lifecycle, quantities add up, business rule "one Thor Hammer per cart", validation (quantity 0/−1, unknown product, missing fields, unknown cart) |
| Users API | register, duplicate email (409), weak password, login, wrong password, profile with and without a valid token |
| Orders API | guest order totals, customer order read back with its lines, city/postcode mismatch, missing fields |
| Catalogue UI | search vs API count, no results, HTML in search shown as text (XSS), category filter, sort and paging vs API, product details |
| Cart and checkout UI | badge, line and total, quantity change, remove, out of stock (mocked), guest checkout end to end, guest form validation |
| Account and forms UI | login, logout, wrong password, required fields, account page without a session, register and contact validation |
| Language | navigation switches to German and back |
| Mobile | navigation toggle, add to cart by tap, no horizontal scroll at phone width |

## How CI works

[`.github/workflows/playwright.yml`](.github/workflows/playwright.yml) runs on every push to `main` or a `ci/**` branch, on pull requests to `main`, and manually from the Actions tab:

1. Install dependencies and type check
2. Download [Toolshop](https://github.com/testsmith-io/practice-software-testing), pinned to one commit, and start it with Docker Compose (UI on port 4200, API on port 8091)
3. Install the Playwright browsers
4. Seed the database and wait until the API and the UI respond
5. Run all 120 tests and upload the HTML report (kept for 14 days)

**Why not the public demo site?** Cloudflare's bot protection challenges GitHub's runners there, and the site resets its data every hour. A private copy gives every run a clean, stable environment.

Toolshop belongs to Testsmith and is licensed for private, internal and non-commercial use. CI downloads it for each run; none of its code is in this repository.

## Run locally

Local runs use the public demo site by default, so no Docker is needed.


```bash
npm ci
npx playwright install
npm test              # everything
npm run test:ui       # desktop UI, Chrome
npm run test:mobile   # mobile (Android + iPhone)
npm run test:api      # API
npm run report        # open the last HTML report
```

Optional overrides go in `.env` (see `.env.example`): `UI_BASE_URL` and `API_BASE_URL` point the suite at another environment.

## Findings on the system under test

Tests that hit a deviation stay green on the rule that matters and record the deviation as an annotation in the HTML report (or as a `test.fail()` known defect):

**API**
- `POST /users/register` accepts `not-an-email` as an email address (201). Tracked as a known defect with `test.fail()`
- An out-of-stock product can be added to a cart through the API (200)
- Without `Accept: application/json`, validation errors return a **302 redirect to an HTML page** instead of 422 JSON
- `POST /invoices/guest` returns **201**, while the OpenAPI spec documents 200; the response has no order lines, so orders are verified with a follow-up `GET /invoices/{id}`
- Search results return categories without `slug`, unlike the product list; products created by other users can have `description: null`, although the spec says string
- Under parallel writes the public instance occasionally hangs for more than 15 s or answers 500

**UI**
- The register form asks for a password of **6+ characters**; the API requires **8+ with upper, lower, number and symbol**
- Opening `/account` without a session sometimes stays on a blank page instead of redirecting to login
- The cart's remove button is an icon with **no accessible name** (and no test id), so it is the one element located by CSS

**How the app behaves (useful to know when testing it)**
- The UI loads product lists with the HTTP **`QUERY`** method (filters in the request body), not `GET`
- A billing address must match its postcode: the server looks the postcode up and compares city and state, so tests take the address from `/postcode-lookup`, as the checkout UI does
- The public site resets its data every hour (product ids change) and stock changes with every order

## Author

Nada Mitic Radovanovic, QA Automation Engineer · [LinkedIn](https://www.linkedin.com/in/nada-mitic-radovanovic-96586916b)
