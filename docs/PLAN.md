# Implementation plan

Keystorm is a demo marketplace for digital game keys, inspired by Eneba.com and built for the
Eneba Internship 2027 assignment. The public site uses its own name and says that it is a demo.

## What we build, in order

| Phase | Result | How we know it works |
|---|---|---|
| 1. Database | Migrations, models, factories, seed data | Migrations and seeders run on PostgreSQL |
| 2. API | All endpoints, business rules in services | PHPUnit feature tests on PostgreSQL |
| 3. Storefront | React app that only shows API data | Vitest and React Testing Library |
| 4. Whole journey | Search, compare, buy, get the key | Playwright on phone, tablet and desktop |
| 5. Hand-over | CI, docs, Docker, hosting config | CI commands run locally before the first push |

## Main decisions in simple English

1. **One database engine: PostgreSQL.** Development, tests and production use the same engine, so
   a passing test means the same thing everywhere. It also gives us trigram search for typos.
2. **The browser sees one website.** The storefront forwards `/api` to Laravel (Vite does it in
   development, Vercel in production). Because everything is on one address, we can use Laravel
   Sanctum's normal login cookie. The cookie is `HttpOnly`, so JavaScript can never read it.
3. **The cart lives on the server.** Guests get a cart tied to their session. When they sign in, it
   is merged into their account. The browser never decides a price.
4. **Stock is the number of unsold keys.** There is no separate stock number that could be wrong.
5. **Checkout is one database transaction.** The offers are locked, stock and prices are read again,
   the order is written and the keys are handed out. Either all of it is saved or none of it.
6. **Each homepage block is its own endpoint.** If one block fails, the others still show.
7. **Money is stored in whole cents.** This avoids rounding errors.
8. **Original artwork.** Covers are drawn by a script in this repository. Publisher box art is
   copyrighted, so it is not used.

## Folder map

```
backend/    Laravel API: Controllers -> Services -> Models, Form Requests, Resources
frontend/   React app: pages, components, hooks, services, context, types
e2e/        Playwright tests that use the real frontend, API and database
artwork/    Script that draws the demo covers and banners
docs/       Plan, API reference, database, deployment
```
