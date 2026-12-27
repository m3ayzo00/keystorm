# Testing

## Strategy

Most rules are tested where they live, and a small number of browser tests prove that everything works together.

| Layer | Question it answers | Tools |
|---|---|---|
| Backend | Are prices, stock, orders and access rules correct? | PHPUnit with a real PostgreSQL database |
| Storefront | Does every page react correctly to what the API answers, including errors? | Vitest, React Testing Library, Mock Service Worker |
| Complete journeys | Can a customer really buy something in a browser? | Playwright with the real API, database and production build |
| Accessibility | Can people with a keyboard or screen reader use it? | axe, inside the Playwright tests (WCAG 2.2 A and AA rules) |
| Code quality | Is the code consistent and are the types correct? | Pint, PHPStan level 6, TypeScript, ESLint |

## Setup and commands

Install the project first, see [README.md](README.md). The tests need the databases `keystorm_test` and `keystorm_e2e`. They never touch the normal database `keystorm`.

| What | Folder | Command |
|---|---|---|
| Backend tests | `backend` | `php artisan test` |
| Backend quality | `backend` | `composer lint` |
| Storefront tests | `frontend` | `npm test` |
| Storefront types, lint and build | `frontend` | `npm run typecheck`, `npm run lint`, `npm run build` |
| Browser tests, first time | `e2e` | `npm install`, then `npx playwright install chromium` |
| Browser tests | `e2e` | `npm test` |
| Journey on the public website | `e2e` | `LIVE_URL=https://keystorm-ten.vercel.app npm run test:live` (makes one demo account and order there) |

On Windows, run the browser tests in WSL, because PHP's test server only handles several requests at once on Linux and macOS.

## Actual results

Last complete run: 27 December 2026.

| Check | Result |
|---|---|
| Backend | **87 of 87 passed**, 397 assertions |
| Storefront | **58 of 58 passed** |
| Browser (desktop and phone, with tablet widths) | **35 of 35 passed** |
| Pint, PHPStan, TypeScript, ESLint, production build | No errors |
| `composer audit`, `npm audit` | No known problems |
| GitHub Actions | See the *Actions* page of the repository for every run. The first run failed on one storefront test, see below |
| Complete purchase on the public website | **1 of 1 passed** in Chromium. More checks are in [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) |

The complete output with every test name is in [docs/TEST_RESULTS.md](docs/TEST_RESULTS.md).

### Mistakes that the tests found

- The search missed swapped letters such as "mraio".
- The description list on the product page was built in a way that screen readers could misread.
- On a phone the filter ticks could jump back for a moment.
- On a small phone the header was wider than the screen.
- After logging out, the login page could open instead of the homepage. Only GitHub's slower computer showed this. The test now catches it everywhere.

## Test cases

| Area | Case | Expected |
|---|---|---|
| Registration | Correct input; missing, short, different or already used values | Logged in; a clear message at the right field |
| Login | Correct; wrong password; unknown email; more than 10 attempts | Works; the same message for both; blocked for a minute |
| Logout | Log out, then open the orders | Login page |
| Store | Every filter alone and combined, all sort orders, impossible filters | Correct products and count; a message |
| Pages | First, last, one too far, page 0 | Every product exactly once; "This page does not exist"; page 1 |
| Search | "Minecrft", capitals, part of a word, swapped letters, nonsense, empty | The right product, no results message, nothing happens |
| Search field | Arrow keys, Enter, Escape, clear button, fast typing | Works without a mouse; one request |
| Offers | Several sellers, one sold out | Sorted; the sold out one cannot be bought |
| Cart | Add, change, remove, refresh, more than the stock, cart of somebody else | Total is right; stops at the stock; 404 |
| Prices | The browser sends its own price or a wrong total | Ignored; checkout stops |
| Checkout | Guest, success, declined payment, price or stock changed | Login and back; order with keys; cart stays; message |
| Duplicates | Double click; the same request five times at once; connection drops | One order |
| Last keys | Four customers buy at the same moment | No key is sold twice, the others get a message |
| Orders | Own order, order of somebody else, old order after a product changed | Shown; 404; unchanged |
| Database | Other database roles, such as Supabase's public one | Every table is closed |
| Keys | Public pages and order list | Contain no keys |
| Problems | API error, slow connection, expired session, missing picture | Message with "Try again"; loading shapes; login; neutral cover |
| Layout | 9 public pages and the customer pages on desktop, tablet and phone | No sideways scrolling, no axe errors |

## Manual checklist

Checked by the AI with screenshots of the running website at 390 and 1440 pixels:

- [x] Homepage, store, search, product, cart, checkout, order, orders, account, about and "not found" look right
- [x] Declined and successful payment
- [x] The same journey in Docker with the security headers switched on

To be done by a person:

- [ ] Walk through the shop with a real phone
- [ ] Use it with a screen reader
- [ ] Try Safari and Firefox

## Known limitations

- The browser tests only use Chromium.
- axe finds only a part of all accessibility problems.
- There are no load tests with many visitors.
