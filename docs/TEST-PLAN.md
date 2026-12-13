# Test plan — Toolshop

System under test: [Practice Software Testing – Toolshop](https://practicesoftwaretesting.com) (Angular UI, Laravel REST API).

The tests are organised in three plans, one per test type. Each plan is split into suites by feature, and every test case has an ID, a type, a status (automated or manual) and a link to the test that runs it (`file › test title`).

## Summary

| Plan | Type | Folder | Suites | Cases | Automated | Manual | Runs on | Test runs in CI |
|---|---|---|---|---|---|---|---|---|
| [TP-API — REST API](#tp-api--rest-api) | API | `tests/api` | 8 | 36 | 36 | 0 | API project | 36 |
| [TP-UI — Web UI](#tp-ui--web-ui) | UI | `tests/ui` | 10 | 26 | 26 | 0 | Chromium, Firefox, WebKit | 78 |
| [TP-MOB — Mobile web](#tp-mob--mobile-web) | Mobile | `tests/mobile` | 1 | 3 | 3 | 0 | Pixel 7, iPhone 14 | 6 |
| **Total** | | | **19** | **65** | **65** | **0** | | **120** |

Notes column:
- **Known defect**: the test is marked `test.fail()`; it passes while the bug exists and turns red when the bug is fixed.
- **Finding**: the test passes on the rule that matters and records a deviation as an annotation in the HTML report.
- **Mocked**: one API response is changed with `page.route`.
- **API + UI**: the test uses the API for setup or for the verdict.

Run one plan: `npm run test:api`, `npm run test:ui`, `npm run test:mobile`.

---

## TP-API — REST API

Folder `tests/api` · project `api` · 36 cases, all automated.

### API-S1 Products: list and pagination (3)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-001 | First page matches the schema and the page metadata adds up | Automated | `products.spec.ts › first page matches the schema and the page metadata adds up` | |
| API-002 | Second page shows different products | Automated | `products.spec.ts › second page shows different products` | |
| API-003 | Sort by price ascending and descending | Automated | `products.spec.ts › sort by price ascending and descending` | |

### API-S2 Products: details, search and filters (6)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-004 | Product details match the list entry | Automated | `products.spec.ts › product details match the list entry` | |
| API-005 | Unknown product id returns 404 | Automated | `products.spec.ts › unknown product id returns 404` | Negative |
| API-006 | Search returns only products whose name matches | Automated | `products.spec.ts › search returns only products whose name matches` | |
| API-007 | Search with no match returns an empty page, not an error | Automated | `products.spec.ts › search with no match returns an empty page, not an error` | Negative |
| API-008 | Filter by category returns only that category | Automated | `products.spec.ts › filter by category returns only that category` | |
| API-009 | Filter by brand returns only that brand | Automated | `products.spec.ts › filter by brand returns only that brand` | |

### API-S3 Cart lifecycle (4)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-010 | Add, read, change quantity, remove a product | Automated | `carts.spec.ts › add, read, change quantity, remove a product` | |
| API-011 | Adding the same product again adds up the quantity | Automated | `carts.spec.ts › adding the same product again adds up the quantity` | |
| API-012 | Business rule: only one Thor Hammer per cart | Automated | `carts.spec.ts › business rule: only one Thor Hammer per cart` | |
| API-013 | Deleted cart is gone | Automated | `carts.spec.ts › deleted cart is gone` | |

### API-S4 Cart validation and negative cases (7)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-014 | Quantity 0 is rejected and nothing is added | Automated | `carts.spec.ts › quantity 0 is rejected and nothing is added` | Negative |
| API-015 | Quantity -1 is rejected and nothing is added | Automated | `carts.spec.ts › quantity -1 is rejected and nothing is added` | Negative |
| API-016 | Changing quantity to 0 is rejected | Automated | `carts.spec.ts › changing quantity to 0 is rejected` | Negative |
| API-017 | Unknown product is rejected | Automated | `carts.spec.ts › unknown product is rejected` | Negative |
| API-018 | Missing fields are named in the error | Automated | `carts.spec.ts › missing fields are named in the error` | Negative |
| API-019 | Unknown cart returns 404 for read and add | Automated | `carts.spec.ts › unknown cart returns 404 for read and add` | Negative |
| API-020 | Out-of-stock product in a cart is recorded as a finding | Automated | `carts.spec.ts › out-of-stock product in a cart is recorded as a finding` | Finding |

### API-S5 Users: register (5)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-021 | New user is created and the password is never returned | Automated | `users.spec.ts › new user is created and the password is never returned` | |
| API-022 | Email that is already registered is rejected | Automated | `users.spec.ts › email that is already registered is rejected` | Negative |
| API-023 | Missing required fields are named in the error | Automated | `users.spec.ts › missing required fields are named in the error` | Negative |
| API-024 | Weak password is rejected with every broken rule listed | Automated | `users.spec.ts › weak password is rejected with every broken rule listed` | Negative |
| API-025 | Invalid email format is rejected | Automated | `users.spec.ts › invalid email format is rejected` | Known defect |

### API-S6 Users: login and session (4)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-026 | Valid credentials return a token that works | Automated | `users.spec.ts › valid credentials return a token that works` | |
| API-027 | Wrong password returns 401 and no token | Automated | `users.spec.ts › wrong password returns 401 and no token` | Negative |
| API-028 | Profile needs a valid token | Automated | `users.spec.ts › profile needs a valid token` | Negative |
| API-029 | Profile with a token returns our own user | Automated | `users.spec.ts › profile with a token returns our own user` | |

### API-S7 Orders and contact messages (6)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-030 | Guest order is billed to the address and totals the cart | Automated | `orders.spec.ts › guest order is billed to the address and totals the cart` | |
| API-031 | Customer order can be read back with its lines | Automated | `orders.spec.ts › customer order can be read back with its lines` | |
| API-032 | City that does not match the postcode is rejected | Automated | `orders.spec.ts › city that does not match the postcode is rejected` | Negative |
| API-033 | Missing order fields are named in the error | Automated | `orders.spec.ts › missing order fields are named in the error` | Negative |
| API-034 | Guest message is stored and echoed back as NEW | Automated | `messages.spec.ts › guest message is stored and echoed back as NEW` | |
| API-035 | Missing subject and message are named in the error | Automated | `messages.spec.ts › missing subject and message are named in the error` | Negative |

### API-S8 Contract (1)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-036 | Every endpoint the client uses is still in the published OpenAPI spec | Automated | `contract.spec.ts › every endpoint the client uses is still in the published OpenAPI spec` | |

---

## TP-UI — Web UI

Folder `tests/ui` · projects `ui` (Chromium), `ui-firefox`, `ui-webkit` · 26 cases, all automated, each run in 3 browsers.

### UI-S1 Login and account (4)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-001 | Customer logs in, sees the account and logs out | Automated | `auth.spec.ts › customer logs in, sees the account and logs out` | |
| UI-002 | Wrong password shows an error and stays on the login page | Automated | `auth.spec.ts › wrong password shows an error and stays on the login page` | Negative |
| UI-003 | Empty form shows required-field errors | Automated | `auth.spec.ts › empty form shows required-field errors` | Negative |
| UI-004 | Account page is not available without logging in | Automated | `auth.spec.ts › account page is not available without logging in` | Negative |

### UI-S2 Catalogue: search (3)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-005 | Results match the term and the count agrees with the API | Automated | `catalog.spec.ts › results match the term and the count agrees with the API` | API + UI |
| UI-006 | A term with no match shows the no-results message | Automated | `catalog.spec.ts › a term with no match shows the no-results message` | Negative |
| UI-007 | HTML in the search term is shown as text, not executed | Automated | `catalog.spec.ts › HTML in the search term is shown as text, not executed` | Security (XSS) |

### UI-S3 Catalogue: filter, sort and pages (4)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-008 | Category filter shows the same products as the API | Automated | `catalog.spec.ts › category filter shows the same products as the API` | API + UI |
| UI-009 | Sort by price low to high matches the API order | Automated | `catalog.spec.ts › sort by price low to high matches the API order` | API + UI |
| UI-010 | Sort by name A to Z matches the API order | Automated | `catalog.spec.ts › sort by name A to Z matches the API order` | API + UI |
| UI-011 | Next page shows the second page of products | Automated | `catalog.spec.ts › next page shows the second page of products` | |

### UI-S4 Product details (1)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-012 | Details page shows the name and price from the product card | Automated | `catalog.spec.ts › details page shows the name and price from the product card` | |

### UI-S5 Cart (4)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-013 | Adding a product updates the badge, line and total | Automated | `cart.spec.ts › adding a product updates the badge, line and total` | |
| UI-014 | Changing the quantity recalculates the line and the total | Automated | `cart.spec.ts › changing the quantity recalculates the line and the total` | |
| UI-015 | Removing the only product empties the cart | Automated | `cart.spec.ts › removing the only product empties the cart` | |
| UI-016 | Out-of-stock product cannot be added (stock mocked) | Automated | `cart.spec.ts › out-of-stock product cannot be added (stock mocked)` | Mocked |

### UI-S6 Checkout (2)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-017 | Guest places an order end to end | Automated | `checkout.spec.ts › guest places an order end to end` | |
| UI-018 | Checkout cannot continue as guest without details | Automated | `checkout.spec.ts › checkout cannot continue as guest without details` | Negative |

### UI-S7 Register form validation (2)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-019 | Empty form shows an error for every required field | Automated | `forms.spec.ts › Register form validation › empty form shows an error for every required field` | Negative |
| UI-020 | Invalid email and short password are rejected in the form | Automated | `forms.spec.ts › invalid email and short password are rejected in the form` | Negative, Finding |

### UI-S8 Contact form validation (2)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-021 | Empty form shows an error for every required field | Automated | `forms.spec.ts › Contact form validation › empty form shows an error for every required field` | Negative |
| UI-022 | Invalid email and a message under 50 characters are rejected | Automated | `forms.spec.ts › invalid email and a message under 50 characters are rejected` | Negative |

### UI-S9 Language (1)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-023 | Switching to German translates the navigation, and back | Automated | `i18n.spec.ts › switching to German translates the navigation, and back` | |

### UI-S10 API and UI together (3)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-024 | Cart filled through the API is shown in the browser | Automated | `api-to-ui.spec.ts › cart filled through the API is shown in the browser` | API + UI |
| UI-025 | Token from the API logs the browser straight in | Automated | `api-to-ui.spec.ts › token from the API logs the browser straight in` | API + UI |
| UI-026 | Order placed in the browser is stored with the right lines | Automated | `api-to-ui.spec.ts › order placed in the browser is stored with the right lines` | API + UI |

---

## TP-MOB — Mobile web

Folder `tests/mobile` · projects `mobile` (Pixel 7), `mobile-ios` (iPhone 14) · 3 cases, all automated, each run on 2 devices.

### MOB-S1 Mobile (3)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| MOB-001 | Menu opens from the toggle and navigates to a category | Automated | `mobile.spec.ts › menu opens from the toggle and navigates to a category` | |
| MOB-002 | Product is added to the cart with a tap | Automated | `mobile.spec.ts › product is added to the cart with a tap` | API + UI |
| MOB-003 | Product list fits the phone width with no horizontal scroll | Automated | `mobile.spec.ts › product list fits the phone width with no horizontal scroll` | |
