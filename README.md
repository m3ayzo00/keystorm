# Keystorm

A demo marketplace for digital game keys, inspired by [Eneba.com](https://www.eneba.com) and built for the **Eneba Internship 2027** assignment. Visitors compare offers from several sellers, pay with a **simulated** payment and receive a **fictional** demo key.

> This is not a real shop and it is not connected to Eneba. No real money, cards or activation keys are used.

**Live website:** <https://keystorm-ten.vercel.app>. The free API sleeps after 15 quiet minutes, so the first visit can take about a minute.

**Contents:** [Objectives](#objectives) · [Features](#features) · [Screenshots](#screenshots) · [Technology](#technology) · [Architecture](#architecture) · [Purchase flow](#purchase-flow) · [Database](#database) · [API](#api) · [Installation](#installation) · [Configuration](#configuration) · [Migrations and demo data](#migrations-and-demo-data) · [Running](#running) · [Tests](#tests) · [Deployment](#deployment) · [Design decisions](#design-decisions) · [Security and privacy](#security-and-privacy) · [Limitations](#limitations) · [Future improvements](#future-improvements) · [Use of AI](#use-of-ai) · [Credits](#credits)

## Objectives

- Show a complete shop: from finding a product to receiving a key, with a real API and database behind it.
- Get the difficult part right: a key is never sold twice and a customer never pays twice.
- Look and feel like a commercial marketplace on every screen size.
- Keep the code simple enough for a junior developer to read and explain.
- Be honest about what is tested and what is missing.

## Features

- **Homepage** whose blocks come from the database. Each block has its own API endpoint, so one failing block does not break the others.
- **Store** with 46 products, filters (platform, region, type, price, stock), sorting, pages and a product count. The filters are in the web address, so Back, refresh and shared links keep them.
- **Search** with suggestions, full keyboard control and typing mistakes allowed: "Minecrft" finds Minecraft.
- **Product pages** with several sellers side by side: price, rating and stock.
- **Cart** for guests and customers. It survives a refresh and moves into the account at login.
- **Accounts** with a profile, protected pages and an order history.
- **Checkout** where you choose whether the pretend payment works or fails.
- **Demo keys** that only the buyer can see, hidden until you click, with a copy button.
- Loading shapes, error messages with "Try again", empty pages, notifications and breadcrumbs everywhere.

## Screenshots

![Homepage](docs/screenshots/home.jpg)

| Store | Product |
|---|---|
| ![Store](docs/screenshots/store.jpg) | ![Product](docs/screenshots/product.jpg) |

| Homepage on a phone | Product on a phone |
|---|---|
| <img src="docs/screenshots/phone-home.jpg" width="300" alt="Homepage on a phone"> | <img src="docs/screenshots/phone-product.jpg" width="300" alt="Product on a phone"> |

## Technology

| Part | Tools |
|---|---|
| Storefront | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, React Hook Form, Zod, Lucide |
| API | PHP 8.3, Laravel 13, Sanctum, Eloquent |
| Database | PostgreSQL 16 |
| Tests | PHPUnit, Vitest, React Testing Library, Mock Service Worker, Playwright, axe |
| Quality | PHPStan, Pint, ESLint, GitHub Actions |
| Hosting files | Docker, Docker Compose, Vercel, Render, Supabase |

## Architecture

```mermaid
flowchart LR
    Visitor([Visitor]) --> Web

    subgraph Web["Storefront (React)"]
        Pages[Pages and components] --> Hooks[Hooks<br/>TanStack Query]
        Hooks --> Http[services/http.ts]
    end

    Http -- "/api, same address" --> Routes

    subgraph Api["API (Laravel)"]
        Routes[Routes and middleware<br/>session, CSRF, limits] --> Requests[Form Requests<br/>check the input]
        Requests --> Controllers
        Controllers --> Services[Services<br/>business rules]
        Services --> Models[Eloquent models]
        Controllers --> Resources[Resources<br/>choose what is sent]
    end

    Models --> Db[(PostgreSQL)]
```

Each layer has one job. Controllers are short: they take checked input, call a service and return a resource. All rules about money, stock and keys are in the services.

```
backend/    Laravel API: app/Http (controllers, requests, resources), app/Services, app/Models, database, tests
frontend/   React app: src/pages, components, hooks, services, context, routes, layouts, types, utils, styles
e2e/        Playwright tests against the real API and database
artwork/    The script that draws the covers and banners
docs/       Detailed documentation and screenshots
```

New to the code? [docs/CODE_TOUR.md](docs/CODE_TOUR.md) follows one purchase through all files and answers likely interview questions.

## Purchase flow

```mermaid
sequenceDiagram
    actor C as Customer
    participant W as Storefront
    participant A as API
    participant D as PostgreSQL

    C->>W: Chooses an offer
    W->>A: POST /cart/items (offer and quantity, no price)
    A->>D: Checks the stock, saves the cart line
    C->>W: Opens the checkout
    alt Not logged in
        W-->>C: Login page, then back to the checkout
        A->>D: Guest cart moves into the account
    end
    C->>W: Clicks Pay
    W->>A: POST /checkout (attempt id, total that was shown)
    A->>D: Starts a transaction, locks the cart and the offers
    A->>D: Reads prices and stock again
    alt Attempt id already used
        A-->>W: 200, the first order again
    else Price or stock changed
        A-->>W: 409, nothing is saved
    else Payment declined
        A->>D: Saves a failed order, the cart stays
        A-->>W: 402
    else Payment works
        A->>D: Saves the order, gives it unsold keys, empties the cart
        A-->>W: 201, the order with its keys
    end
    W-->>C: Order page with the demo keys
```

## Database

The most important tables. The complete diagram with every column is in [docs/DATABASE.md](docs/DATABASE.md).

```mermaid
erDiagram
    PLATFORMS ||--o{ PRODUCTS : "runs on"
    REGIONS ||--o{ PRODUCTS : "works in"
    PRODUCTS ||--o{ OFFERS : has
    SELLERS ||--o{ OFFERS : makes
    OFFERS ||--o{ DIGITAL_KEYS : "has in stock"
    USERS |o--o| CARTS : owns
    CARTS ||--o{ CART_ITEMS : contains
    OFFERS ||--o{ CART_ITEMS : "is in"
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--|| PAYMENTS : "paid by"
    ORDER_ITEMS |o--o{ DIGITAL_KEYS : delivers
```

## API

Every endpoint with its input, output and errors is in [docs/API.md](docs/API.md).

| Area | Endpoints |
|---|---|
| Homepage | `GET /api/homepage`, `/banners`, `/best-sellers`, `/deals`, `/trending`, `/new-arrivals`, `/platforms` |
| Products | `GET /api/products`, `/products/{id}`, `/products/{id}/offers`, `/search`, `/filters` |
| Account | `POST /api/register`, `/login`, `/logout`, `GET /api/user` |
| Cart | `GET /api/cart`, `POST /cart/items`, `PATCH` and `DELETE /cart/items/{id}` |
| Orders | `POST /api/checkout`, `GET /api/orders`, `/orders/{number}` |

## Installation

### With Docker (easiest)

You need Docker Desktop.

1. Copy `.env.example` in this folder to `.env`.
2. Make a secret key and paste the result behind `APP_KEY=` in that file:

   ```sh
   docker run --rm php:8.3-cli php -r "echo 'base64:'.base64_encode(random_bytes(32));"
   ```

### Without Docker

You need PHP 8.3 with the `pdo_pgsql` extension, Composer, Node 22 and PostgreSQL 16. Create the databases in `psql` as administrator:

```sql
CREATE ROLE keystorm LOGIN PASSWORD 'keystorm_local_only';
CREATE DATABASE keystorm OWNER keystorm;
CREATE DATABASE keystorm_test OWNER keystorm;
CREATE DATABASE keystorm_e2e OWNER keystorm;
```

Then install both parts:

```sh
cd backend
composer setup      # packages, .env file, secret key, tables and demo data

cd ../frontend
npm install
```

## Configuration

All settings come from environment variables. Real values belong in `.env` files, which Git ignores.

| Example file | Used for |
|---|---|
| [`.env.example`](.env.example) | Docker Compose |
| [`backend/.env.example`](backend/.env.example) | The API without Docker |
| [`render.yaml`](render.yaml) | The API in production. Secrets are typed in at Render |

| Variable | Meaning |
|---|---|
| `APP_KEY` | Encrypts sessions and demo keys. Keep it secret and do not lose it |
| `FRONTEND_URL` | The address people type in the browser. Only this site may use the login cookie |
| `DB_HOST`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` or `DB_URL` | The database |
| `SESSION_SECURE_COOKIE` | `true` in production, so the cookie only travels over HTTPS |
| `TRUSTED_PROXIES` | Set it behind a hosting proxy, so the API knows the visitor's address |
| `RATE_LIMIT_API`, `RATE_LIMIT_AUTH`, `RATE_LIMIT_CHECKOUT` | Requests allowed per minute |
| `API_PROXY_TARGET` | Only for the storefront during development: where the API runs |

## Migrations and demo data

`composer setup` and Docker do this for you. By hand, in `backend`:

```sh
php artisan migrate               # create or update the tables
php artisan db:seed               # add the demo data to an empty database
php artisan migrate:fresh --seed  # start again: DELETES everything in the database first
```

The seeders create 46 products, 7 platforms, 3 regions, 8 sellers, 209 offers and 1,744 demo keys, plus the homepage blocks.

## Running

| Way | Command | Address |
|---|---|---|
| Docker | `docker compose up --build` | <http://localhost:8080> |
| Without Docker | `php artisan serve` in `backend`, and `npm run dev` in `frontend` | <http://localhost:5173> |

On your own computer you can log in with `demo@keystorm.test` and `demo-pass-2027`, or create an account. The demo account is not created in production.

## Tests

| What | Folder | Command |
|---|---|---|
| API | `backend` | `php artisan test` |
| Storefront | `frontend` | `npm test` |
| Complete journeys in a browser | `e2e` | `npm install`, `npx playwright install chromium`, `npm test` |
| Style and types | `backend`, `frontend` | `composer lint`, `npm run lint`, `npm run typecheck` |

[TESTING.md](TESTING.md) has the strategy, the test cases and the real results. GitHub Actions runs everything on every push, and nothing is deployed when a check fails.

## Deployment

The shop is online at <https://keystorm-ten.vercel.app>: the storefront on Vercel, the API on Render and the database at Supabase, all on free plans. [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) has the steps, the limits of each service and what was checked on the live website.

## Design decisions

| Decision | Why | What it costs |
|---|---|---|
| Stock is the number of unsold keys, not a separate number | Two numbers can disagree, one cannot | Counting needs a good index |
| Checkout is one database transaction with locks | Two buyers of the last key wait for each other. Everything is saved or nothing is | Buyers of the same offer are handled one after the other |
| Every checkout attempt has its own id | A double click or a lost connection can never buy twice | The browser has to remember the id until it gets an answer |
| The browser never sends a price | Anybody can change what a browser sends | None |
| Login with a cookie that JavaScript cannot read | Stolen tokens are a common problem when they are kept in the browser's storage | Needs CSRF protection and one shared address for website and API |
| Website and API share one address through a proxy | The cookie works everywhere and no cross-site rules are needed | Every API request makes one extra step |
| Search inside PostgreSQL | It handles typing mistakes without a second server | Less clever than a real search engine |
| Filters are stored in the web address | Back, refresh and shared links just work | None |
| Order lines copy the title and the price | An old order must not change when a product does | A little duplicate data |
| Own name and own artwork | Nobody can confuse it with Eneba, and official box art is copyrighted | The covers are simpler than real ones |

## Security and privacy

Passwords are hashed, demo keys are encrypted, orders are only visible to their owner and there is no field for a card number. The shop has no tracking. It has **not** been reviewed by an independent expert. Goals, known limits and open points are in [SECURITY.md](SECURITY.md).

## Limitations

- No emails are sent, so there is no email check at registration and no "forgot password".
- There is no admin screen. Products and homepage blocks are changed in the database or the seeders.
- One currency (euro) and one language (English).
- Prices, sellers, ratings and stock are made up.
- The search only looks at titles, see [docs/SEARCH.md](docs/SEARCH.md).
- The browser tests only use Chromium.

## Future improvements

1. Email confirmation and password reset.
2. An admin screen for products, banners and homepage blocks.
3. Letting customers delete their own account and data.
4. Reviews written by buyers, and a wish list.
5. A real payment provider in test mode, with confirmation by webhook.
6. Browser tests in Firefox and Safari, and a test with many visitors at once.

## Use of AI

The plan, code, artwork, tests and documents were written by Claude (Anthropic) in Claude Code. hamza wrote the assignment, set the rules, and made the decisions, such as starting from scratch instead of reusing an earlier project.

- [AI_CONVERSATION_LOG.md](AI_CONVERSATION_LOG.md) has the conversation word for word.
- [docs/AI_WORK_NOTES.md](docs/AI_WORK_NOTES.md) describes problems that came up and how they were solved.

## Credits

- **Covers and banners:** drawn for this project by the script in `artwork/`. They are not official box art.
- **Fonts:** Metropolis (Unlicense). The fonts on the covers are from Google Fonts under the SIL Open Font License.
- **Icons:** [Lucide](https://lucide.dev) (ISC License).
- **Names:** games, platforms and publishers belong to their owners and are only used to make the demonstration easy to recognise.
- **Inspiration:** the layout and colours follow Eneba.com. No code or pictures were copied from it.
