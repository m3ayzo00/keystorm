# Keystorm

A demo marketplace for digital game keys, inspired by [Eneba.com](https://www.eneba.com) and built for the Eneba Internship 2027 assignment.
Visitors compare offers from several sellers, pay with a **simulated** payment and receive a **fictional** demo key.

> This is not a real shop and it is not connected to Eneba. No real money, cards or activation keys are used.

![Homepage](docs/screenshots/home.jpg)

| Store | Product | Phone |
|---|---|---|
| ![Store](docs/screenshots/store.jpg) | ![Product](docs/screenshots/product.jpg) | ![Phone](docs/screenshots/phone-home.jpg) |

**Live website:** not deployed yet. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

## What it does

- A homepage where every block (banners, best sellers, deals, trending, platforms, new products) comes from its own API endpoint.
- A store with 46 products, filters, sorting, pages and a product count. The filters live in the address, so Back, refresh and shared links keep them.
- A search that forgives typing mistakes: "Minecrft" finds Minecraft.
- Several sellers per product, a cart that survives a refresh, and stock that can never go below zero.
- Accounts, a protected checkout, payments that can succeed or fail, demo keys and an order history.

## Technology

| Part | Tools |
|---|---|
| Storefront | React 19, TypeScript, Vite, Tailwind CSS 4, React Router, TanStack Query, React Hook Form, Zod, Lucide |
| API | PHP 8.3, Laravel 13, Sanctum |
| Database | PostgreSQL 16 |
| Tests | PHPUnit, Vitest, React Testing Library, Playwright, axe, GitHub Actions |

## Start it with Docker

You need Docker Desktop.

1. Make a secret key for your computer. In PowerShell or a terminal, in this folder:

   ```sh
   docker run --rm php:8.3-cli php -r "echo 'APP_KEY=base64:'.base64_encode(random_bytes(32));"
   ```

2. Create a file called `.env` in this folder and paste the line that starts with `APP_KEY=` into it.
3. Run `docker compose up --build` and open <http://localhost:8080>.

The first start fills the database. You can log in with the local demo account `demo@keystorm.test` and password `demo-pass-2027`, or create your own. This account does not exist in production.

## Start it without Docker

You need PHP 8.3 with `pdo_pgsql`, Composer, Node 22 and PostgreSQL 16.

```sql
-- in psql, as administrator
CREATE ROLE keystorm LOGIN PASSWORD 'keystorm_local_only';
CREATE DATABASE keystorm OWNER keystorm;
CREATE DATABASE keystorm_test OWNER keystorm;
CREATE DATABASE keystorm_e2e OWNER keystorm;
```

```sh
# Terminal 1: the API on http://localhost:8000
cd backend
composer setup
php artisan serve

# Terminal 2: the storefront on http://localhost:5173
cd frontend
npm install
npm run dev
```

## Documentation

| File | About |
|---|---|
| [docs/PLAN.md](docs/PLAN.md) | The plan, the main decisions in simple English and the folder map |
| [docs/API.md](docs/API.md) | Every endpoint with its input and output |
| [docs/DATABASE.md](docs/DATABASE.md) | Entity relationship diagram and rules |
| [docs/SEARCH.md](docs/SEARCH.md) | How the search works and what it cannot do |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Hosting, limits and how the automatic checks work |
| [TESTING.md](TESTING.md) | Test strategy, commands and the real results |
| [SECURITY.md](SECURITY.md) | Security goals, limits and review status |
| [AI_CONVERSATION_LOG.md](AI_CONVERSATION_LOG.md) | How AI was used |

## Shortcuts and limits

- No emails are sent. So there is no email check at registration and no "forgot password".
- There is no admin screen. Products and homepage blocks are changed in the database or the seeders.
- Reviews, wish lists, several currencies and several languages are not part of this version.
- Prices, sellers, ratings and stock are made up. Game and platform names belong to their owners.
- The covers and banners were drawn for this project by the script in `artwork/`. They are not the official box art. The fonts are free: Metropolis (Unlicense) and Google Fonts under the SIL Open Font License.
