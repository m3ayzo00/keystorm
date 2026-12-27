# Deployment

**Status on 27 December 2026: online at <https://keystorm-ten.vercel.app>.**

| Checked on the live website | Result |
|---|---|
| Complete purchase in a real browser: search, seller, registration, declined and successful payment, key, order history, new login | Passed |
| The same payment sent twice | One order |
| Orders and keys after the API was replaced by a new version | Still there after a new login, with the same key |
| Migrations and demo data | 46 products, 209 offers and 1,744 keys |
| HTTPS | `http://` is redirected, the cookies are `Secure` and the session cookie is `HttpOnly` |
| A stranger opens an order | Refused (401) |
| Tables open to other database roles | None |

```
Browser ──> Vercel (storefront) ──/api, /sanctum, /media──> Render (Laravel in Docker) ──> Supabase (PostgreSQL)
```

The browser only sees the Vercel address. That is why the login cookie works without special cross-site settings.

## Why these services

Limits were looked up on 27 December 2026. Check them again before you start.

| Service | Free plan | What you notice |
|---|---|---|
| Vercel Hobby | 100 GB traffic a month, for non-commercial use | Nothing |
| Render free web service | 512 MB memory, 750 hours a month | Sleeps after 15 minutes. The next visitor waits about a minute |
| Supabase free | 500 MB database | Pauses after about a week without visitors. The owner gets an email first and can wake it up in the dashboard |

Render also has a free PostgreSQL, but it is removed after 30 days. That is why the database is at Supabase.

## Before you deploy

Read [SECURITY.md](../SECURITY.md) first. The assignment asks for an independent security review before the website goes public. The project owner decided to go online first, so that review is still open.

## Steps

1. **Supabase:** create a project in Frankfurt (`eu-central-1`) and let it generate the password. Switch the **Data API** off, this shop does not use it. Click *Connect*, choose **Session pooler** and copy the host and the user name to `render.yaml`. The "direct connection" does not work, because it needs IPv6 and Render has no outgoing IPv6.
2. **Vercel:** create a project from this repository with `frontend` as the root directory. If its address is not `https://keystorm-ten.vercel.app`, change `FRONTEND_URL` in `render.yaml`.
3. **Render:** choose *New > Blueprint* and this repository. It reads `render.yaml` and asks for one secret, `DB_PASSWORD`: the password of the Supabase database. Render makes the `APP_KEY` itself. Do not change it later, because without it the demo keys cannot be read any more. If the address of the API is not `https://keystorm-api-lr4s.onrender.com`, change it in `frontend/vercel.json`.
4. **GitHub secrets**, only for automatic deployments of the storefront: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
5. **Check it:** open the website, register, buy something, look at the order and log out.

The database fills itself at the first start. Later starts change nothing that is already there.

## How the automatic checks work

`.github/workflows/ci.yml` runs on every push to `main` and on every pull request.

| Job | What it does |
|---|---|
| Backend | Installs packages, checks style (Pint) and types (PHPStan), looks for known security problems in packages, runs PHPUnit on a real PostgreSQL |
| Frontend | Installs packages, compiles TypeScript, runs ESLint and Vitest, makes the production build, checks packages |
| Complete journeys | Starts only if the first two passed. Runs Playwright against the real API and database |
| Docker image | Builds the image that Render uses |
| Deploy the storefront | Starts only if **every** job above passed, and only on `main` |

A failed job is red on GitHub, and Playwright saves a report with screenshots.

- **Render** waits for the checks and deploys only when all of them passed (`autoDeployTrigger: checksPass`).
- **Vercel** does not deploy by itself (`deploymentEnabled: false`). The deploy job does it. Without the secrets this job says that it skipped the deployment, and the owner starts it by hand.
