# Test plan — Toolshop

System under test: [Practice Software Testing – Toolshop](https://practicesoftwaretesting.com) (Angular UI, Laravel REST API).

The tests are organised in three plans, one per test type. Each plan is split into suites by feature, and every test case has an ID, a type, a status (automated or manual) and a link to the test that runs it (`file › test title`).

## Summary

| Plan | Type | Folder | Suites | Cases | Automated | Manual | Runs on | Test runs in CI |
|---|---|---|---|---|---|---|---|---|
| [TP-API — REST API](#tp-api--rest-api) | API | `tests/api` | 11 | 45 | 36 | 9 | API project | 36 |
| [TP-UI — Web UI](#tp-ui--web-ui) | UI | `tests/ui` | 16 | 44 | 26 | 18 | Chromium, Firefox, WebKit | 78 |
| [TP-MOB — Mobile web](#tp-mob--mobile-web) | Mobile | `tests/mobile` | 2 | 6 | 3 | 3 | Pixel 7, iPhone 14 | 6 |
| **Total** | | | **29** | **95** | **65** | **30** | | **120** |

Manual test cases cover features that have no automated test yet, and checks that need a person (real devices, accessibility, visual review). Each manual case lists its steps and the expected result under its suite. A manual case that gets automated changes its status to Automated and gets a link to its test.

Notes column:
- **Known defect**: the test is marked `test.fail()`; it passes while the bug exists and turns red when the bug is fixed.
- **Finding**: the test passes on the rule that matters and records a deviation as an annotation in the HTML report.
- **Mocked**: one API response is changed with `page.route`.
- **API + UI**: the test uses the API for setup or for the verdict.

Run one plan: `npm run test:api`, `npm run test:ui`, `npm run test:mobile`.

---

## TP-API — REST API

Folder `tests/api` · project `api` · 45 cases: 36 automated, 9 manual.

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

### API-S9 Password and session (4, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-037 | Forgot password request for a registered and an unknown email | Manual | — | Security |
| API-038 | Change password: wrong current password is rejected, new password works | Manual | — | Negative |
| API-039 | Logout invalidates the token | Manual | — | Security |
| API-040 | Refresh returns a new token that works | Manual | — | |

**API-037** — 1. Register a user. 2. `POST /users/forgot-password` with that email. 3. Repeat with an email that is not registered.
Expected: the request for the registered email is accepted. Compare the two responses: if they differ, an attacker can find out which emails have accounts; record it as a finding.

**API-038** — 1. Log in and keep the token. 2. `POST /users/change-password` with a wrong current password. 3. Repeat with the right current password and a valid new one. 4. Log in with the old password, then with the new one.
Expected: step 2 is rejected and the password does not change. Step 3 succeeds. The old password no longer logs in; the new one does.

**API-039** — 1. Log in and keep the token. 2. `GET /users/me` with the token. 3. `GET /users/logout` with the token. 4. `GET /users/me` again with the same token.
Expected: step 2 returns the user. After logout, step 4 returns 401.

**API-040** — 1. Log in and keep the token. 2. `GET /users/refresh` with the token. 3. `GET /users/me` with the new token.
Expected: step 2 returns a new token, different from the old one. Step 3 returns the same user.

### API-S10 Access control (2, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-041 | A customer cannot read another customer's invoice | Manual | — | Security, Negative |
| API-042 | A customer cannot use admin endpoints | Manual | — | Security, Negative |

**API-041** — 1. Register customers A and B. 2. Customer A places an order (`POST /invoices`) and notes the invoice id. 3. With B's token, `GET /invoices/{id}` for A's invoice. 4. With B's token, `GET /invoices`.
Expected: step 3 is refused (403 or 404) and shows none of A's data. Step 4 lists only B's own invoices.

**API-042** — 1. Log in as a customer. 2. With the customer's token call `GET /users`, `POST /brands`, `DELETE /products/{id}` and `GET /reports/total-sales-of-years`.
Expected: every call is refused (401 or 403) and nothing is created, changed or deleted.

### API-S11 Favourites, attachments and payment (3, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| API-043 | Favourites: add, list and delete a product | Manual | — | |
| API-044 | Contact message attachment: allowed file is stored, wrong file is rejected | Manual | — | Negative |
| API-045 | Payment check accepts valid details and rejects invalid ones for each method | Manual | — | Negative |

**API-043** — 1. Log in. 2. `POST /favorites` with a product id. 3. `GET /favorites`. 4. Add the same product again. 5. `DELETE /favorites/{id}`, then `GET /favorites`.
Expected: the product is listed after step 3. Step 4 does not create a second entry (or is rejected). After step 5 the list no longer has it.

**API-044** — 1. Send a contact message (`POST /messages`) and note its id. 2. `POST /messages/{id}/attach-file` with a small text file. 3. Repeat with an empty file and with a file type the contact form does not allow.
Expected: step 2 is stored. Step 3 is rejected with an error that says why.

**API-045** — 1. For each method (bank transfer, cash on delivery, credit card, buy now pay later, gift card) call `POST /payment/check` with valid details. 2. Repeat with missing or invalid details (for example a past card expiry date or a short card number).
Expected: valid details are accepted for every method. Invalid details are rejected with an error that names the field.

---

## TP-UI — Web UI

Folder `tests/ui` · projects `ui` (Chromium), `ui-firefox`, `ui-webkit` · 44 cases: 26 automated (each run in 3 browsers), 18 manual.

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

### UI-S11 Favourites, comparison, rentals and eco (4, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-027 | Favourite a product and remove it from My favourites | Manual | — | |
| UI-028 | Compare products side by side and clear the comparison | Manual | — | |
| UI-029 | Rentals page lists rental products that open their details | Manual | — | |
| UI-030 | Eco-friendly filter shows only eco products | Manual | — | |

**UI-027** — 1. Log in. 2. Open a product and click "Add to favourites". 3. Open My account → Favourites. 4. Remove the product. 5. Log out and click "Add to favourites" on a product.
Expected: the product appears in Favourites after step 3 and is gone after step 4. In step 5 a guest is told to log in and nothing is saved.

**UI-028** — 1. Add three products from different categories to the comparison. 2. Open the comparison page. 3. Turn on "show differences". 4. Clear the comparison.
Expected: the table shows the three products with price, brand, category and stock that match each product page. "Show differences" leaves only the rows that differ. After clearing, the page shows its empty state.

**UI-029** — 1. Open Rentals from the menu. 2. Open one rental product.
Expected: the list shows rental products only, each with a name and image. The details page opens for the chosen product and shows its details.

**UI-030** — 1. On the home page turn on the eco-friendly filter. 2. Open two of the products it shows. 3. Turn the filter off.
Expected: every product shown carries the eco badge, and the opened products confirm it. Turning the filter off shows all products again.

### UI-S12 Payment methods (2, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-031 | Checkout succeeds with each payment method | Manual | — | |
| UI-032 | Invalid payment details are rejected in checkout | Manual | — | Negative |

**UI-031** — 1. As a logged-in customer, put a product in the cart and go to the payment step. 2. Choose bank transfer, fill in its fields and confirm. 3. Repeat a new order for cash on delivery, credit card, buy now pay later and gift card.
Expected: each method shows only its own fields. Each order ends with the success message and appears in My invoices with the right total and payment method.

**UI-032** — 1. Go to the payment step. 2. Choose credit card and enter a past expiry date, a short card number and a 2-digit CVV, one at a time. 3. Choose gift card and leave the fields empty.
Expected: each invalid entry shows a field error and the order cannot be confirmed. No invoice is created.

### UI-S13 Account: password, profile, 2FA and invoices (5, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-033 | Forgot password page accepts an email and confirms | Manual | — | |
| UI-034 | Profile changes are saved and still there after reload | Manual | — | |
| UI-035 | Change password, then log in with the new password | Manual | — | |
| UI-036 | Two-factor login: set up TOTP and log in with a code | Manual | — | Security |
| UI-037 | My invoices list, invoice details and PDF download | Manual | — | |

**UI-033** — 1. On the login page click "Forgot password". 2. Submit an empty form. 3. Submit a registered email.
Expected: step 2 shows a required-field error. Step 3 shows a confirmation message.

**UI-034** — 1. Log in and open Profile. 2. Change the first name, phone and address and save. 3. Reload the page. 4. Clear a required field and save.
Expected: a saved message after step 2; the new values are still there after reload. Step 4 shows a field error and nothing is saved.

**UI-035** — 1. Log in and open Profile. 2. Change the password with a wrong current password. 3. Change it with the right current password. 4. Log out and log in with the old password, then with the new one.
Expected: step 2 shows an error. Step 3 succeeds. The old password fails and the new one logs in.

**UI-036** — 1. Log in and open Profile. 2. Start the two-factor setup and add the secret to an authenticator app. 3. Enter a wrong code, then a correct one. 4. Log out and log in again.
Expected: the wrong code shows an error; the correct code turns two-factor on. On the next login the app asks for a code and lets the user in only with a valid one.

**UI-037** — 1. As a customer with at least one order, open My invoices. 2. Open an invoice. 3. Click "Download invoice".
Expected: the list shows invoice number, date and total for every order. The details match the order lines. The downloaded PDF opens and shows the same invoice number and total.

### UI-S14 Contact attachment and languages (2, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-038 | Contact form with an allowed and a disallowed attachment | Manual | — | Negative |
| UI-039 | Every language translates the main pages | Manual | — | |

**UI-038** — 1. Fill in the contact form correctly. 2. Attach a small text file and send. 3. Fill it in again and attach an empty file or a file type that is not allowed.
Expected: step 2 sends the message with the attachment. Step 3 shows an attachment error and the message is not sent.

**UI-039** — 1. Switch the language to each of EN, DE, ES, FR, NL, TR and EL. 2. In each, look at the home page, a product page, the cart and the contact form.
Expected: menus, buttons, labels and error messages are translated; there are no untranslated placeholder keys and no text that overflows its button.

### UI-S15 Admin (3, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-040 | Admin creates, edits and deletes a brand; a customer cannot open the admin pages | Manual | — | Security |
| UI-041 | Admin changes an order status and the customer sees it | Manual | — | |
| UI-042 | Admin replies to a contact message and the customer sees the reply | Manual | — | |

**UI-040** — 1. Log in as admin and open Brands. 2. Add a brand with a unique name, edit its name, then delete it. 3. Log in as a customer and open `/admin/dashboard` and `/admin/brands` directly.
Expected: each admin change shows a saved message and appears in the brand list and the home page filters. The customer is not shown any admin page.

**UI-041** — 1. A customer places an order. 2. As admin, open Orders, find it and change its status. 3. As the customer, open the invoice.
Expected: the admin sees the new status after saving. The customer's invoice shows the same status.

**UI-042** — 1. A logged-in customer sends a contact message. 2. As admin, open Messages, open the message and reply. 3. As the customer, open My messages.
Expected: the admin sees the message with the customer's text. The customer sees the reply under the original message.

### UI-S16 Accessibility and visual check (2, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| UI-043 | Shop and check out with the keyboard only | Manual | — | Accessibility |
| UI-044 | Visual check of the main pages in all three browsers | Manual | — | Visual |

**UI-043** — 1. Without a mouse, search for a product, open it, add it to the cart and go through checkout as a guest.
Expected: every step can be done with Tab, Shift+Tab, Enter and Space. The focused element is always visible, the focus order follows the page, and form errors are read out next to their fields. Product images have alt text.

**UI-044** — 1. In Chromium, Firefox and WebKit at 1280 and 1920 px wide, open the home page, a product page, the cart, checkout, login and contact.
Expected: no overlapping or cut-off text, broken images or misaligned forms, and the pages look the same in all three browsers.

---

## TP-MOB — Mobile web

Folder `tests/mobile` · projects `mobile` (Pixel 7), `mobile-ios` (iPhone 14) · 6 cases: 3 automated (each run on 2 devices), 3 manual.

### MOB-S1 Mobile (3)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| MOB-001 | Menu opens from the toggle and navigates to a category | Automated | `mobile.spec.ts › menu opens from the toggle and navigates to a category` | |
| MOB-002 | Product is added to the cart with a tap | Automated | `mobile.spec.ts › product is added to the cart with a tap` | API + UI |
| MOB-003 | Product list fits the phone width with no horizontal scroll | Automated | `mobile.spec.ts › product list fits the phone width with no horizontal scroll` | |

### MOB-S2 Real phone checks (3, manual)

| ID | Test case | Status | Test | Notes |
|---|---|---|---|---|
| MOB-004 | Checkout on a real phone: right keyboards, fields stay visible | Manual | — | |
| MOB-005 | Landscape orientation keeps the layout and the menu usable | Manual | — | |
| MOB-006 | Floating widgets do not cover the cart and checkout buttons | Manual | — | Visual |

**MOB-004** — 1. On a real Android phone and a real iPhone, add a product to the cart and check out as a guest. 2. Tap into the email, phone and postcode fields.
Expected: email shows the email keyboard and phone shows the number keyboard. The keyboard never hides the field being typed in or the button to continue. The order completes.

**MOB-005** — 1. On a phone, open the home page, a product page and the cart. 2. Turn the phone to landscape and back.
Expected: the layout adapts with no horizontal scroll, the menu toggle still opens the menu, and nothing is cut off.

**MOB-006** — 1. On a phone, open a product page, the cart and checkout. 2. Look for any floating button or panel the site shows (chat, live activity, notifications) and open and close it.
Expected: no floating element covers "Add to cart", "Proceed" or the totals, and each one can be closed.
