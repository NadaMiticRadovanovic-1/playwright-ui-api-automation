# Playwright UI + API Automation

[![Playwright Tests](https://github.com/NadaMiticRadovanovic-1/playwright-ui-api-automation/actions/workflows/playwright.yml/badge.svg)](https://github.com/NadaMiticRadovanovic-1/playwright-ui-api-automation/actions/workflows/playwright.yml)

A portfolio test automation framework in **Playwright + TypeScript** covering web UI, mobile viewport and REST API testing, running in **GitHub Actions CI** on every push.

Both systems under test are public, so anyone can clone and run the suite:

| Layer | System under test |
|---|---|
| UI (desktop + mobile) | [TodoMVC demo](https://demo.playwright.dev/todomvc) |
| API | [Restful Booker](https://restful-booker.herokuapp.com/apidoc/index.html) |

## What it demonstrates

- **Page Object Model**: locators as Playwright `Locator` properties (lazy, never stale), page objects hold actions only, assertions stay in tests
- **Custom fixtures** in one place (`src/fixtures.ts`), including a **worker-scoped auth token** so tests don't log in before every test
- **API schema validation** with [zod](https://zod.dev): every response is checked against a contract, and a failure names the exact field that broke
- **Two kinds of API helpers**: setup helpers that throw on failure (a test never starts from a bad state) and `raw*` helpers that return status + body for negative tests
- **Server-side verdicts**: after an update, the result is confirmed with a fresh `GET`, not trusted from the update response
- **Negative and security cases**: requests without or with invalid tokens, invalid payloads, unknown ids, XSS-style input in the UI
- **Test data hygiene**: every record carries a unique `QA` prefix and is deleted after the test, so the shared public service is left clean
- **No fixed or redundant waits**: Playwright actions and web-first assertions (`expect`) wait on their own, so there is no `waitForTimeout` and no extra `waitFor()` before an action
- **Cross-browser**: UI suite runs on Chromium, Firefox and WebKit (Safari engine)
- **Mobile projects** (Pixel 7 and iPhone 14 emulation) selected by `@mobile` tag, running at real phone width; locale override per `describe` block
- **CI**: type check, tests, HTML report uploaded as an artifact; retries only in CI so local runs show flakiness honestly

## Project structure

```
playwright.config.ts      # projects: ui, ui-firefox, ui-webkit, mobile, mobile-ios, api
src/
  fixtures.ts             # todoPage, bookerApi, adminApi, adminToken (worker scope)
  pages/todo.page.ts      # TodoMVC page object
  api/booker.api.ts       # Restful Booker client
  api/schemas.ts          # zod response contracts
  data/booking.ts         # test data builder with unique QA tag
tests/
  ui/todo.spec.ts         # desktop + @mobile UI tests
  api/booking.spec.ts     # CRUD, auth, negative cases
.github/workflows/playwright.yml
```

## Run locally

```bash
npm ci
npx playwright install
npm test              # everything
npm run test:ui       # desktop UI
npm run test:mobile   # mobile (Android + iPhone)
npm run test:api      # API
npm run report        # open the last HTML report
```

Optional overrides go in `.env` (see `.env.example`).

## Findings on the systems under test

Tests that document a deviation from expected REST behaviour stay green on the agreed rule (the request is rejected, no token is returned) and record the deviation as a test annotation, visible in the HTML report:

- `POST /auth` with bad credentials returns **200** with `{"reason":"Bad credentials"}` instead of **401**
- `POST /booking` with a missing required field returns a **5xx** server error instead of **400**
- `DELETE /booking/{id}` returns **201 Created** instead of 200/204 (asserted as the service's documented behaviour)
- The TodoMVC demo has no `<meta name="viewport">` tag, so phones render it as a 980px desktop page zoomed out to about 0.4x. Playwright's WebKit `tap()` then misses its target on iPhone. On mobile projects the `todoPage` fixture adds `width=device-width, initial-scale=1` before the page loads, so mobile tests run at real phone width (390–412px)

## Author

Nada Mitic Radovanovic, QA Automation Engineer · [LinkedIn](https://www.linkedin.com/in/nada-mitic-radovanovic-96586916b)
