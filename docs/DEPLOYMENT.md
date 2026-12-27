# Deployment

**Status on 27 December 2026: prepared, not deployed.** It needs accounts that only the project owner can create.

```
Browser ──> Vercel (storefront) ──/api, /sanctum, /media──> Render (Laravel in Docker) ──> Neon (PostgreSQL)
```

The browser only sees the Vercel address. That is why the login cookie works without special cross-site settings.

## Why these services

Limits were looked up on 27 December 2026. Check them again before you start.

| Service | Free plan | What you notice |
|---|---|---|
| Vercel Hobby | 100 GB traffic a month, for non-commercial use | Nothing |
| Render free web service | 512 MB memory, 750 hours a month | Sleeps after 15 minutes. The next visitor waits about a minute |
| Neon free | 1 GB storage | Sleeps after 5 minutes, wakes up quickly |

Render also has a free PostgreSQL, but it is removed after 30 days. That is why the database is at Neon.

## Before you deploy

Read [SECURITY.md](../SECURITY.md) first. The assignment asks for an independent security review before the website goes public, and that has not happened yet.

## Steps

1. **GitHub:** push this repository.
2. **Neon:** create a project in Frankfurt and copy the connection address (it starts with `postgresql://`).
3. **Render:** choose *New > Blueprint* and this repository. It reads `render.yaml` and asks for three secrets:
   - `APP_KEY`: make one with the command in the README. Keep it: without it the demo keys cannot be read any more.
   - `DB_URL`: the Neon address.
   - `FRONTEND_URL`: the Vercel address, for example `https://keystorm.vercel.app`.
4. **Vercel:** import the repository and choose `frontend` as the root directory. If the Render address is not `https://keystorm-api.onrender.com`, change it in `frontend/vercel.json`.
5. **GitHub secrets**, for automatic deployments: `RENDER_DEPLOY_HOOK`, `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
6. **Check it:** open the website, register, buy something, look at the order and log out. Then add the address to the README.

The database fills itself at the first start. Later starts change nothing that is already there.

## How the automatic checks work

`.github/workflows/ci.yml` runs on every push to `main` and on every pull request.

| Job | What it does |
|---|---|
| Backend | Installs packages, checks style (Pint) and types (PHPStan), looks for known security problems in packages, runs PHPUnit on a real PostgreSQL |
| Frontend | Installs packages, compiles TypeScript, runs ESLint and Vitest, makes the production build, checks packages |
| Complete journeys | Starts only if the first two passed. Runs Playwright against the real API and database |
| Docker image | Builds the image that Render uses |
| Deploy | Starts only if **every** job above passed, and only on `main` |

A failed job is red in the pull request, and Playwright saves a report with screenshots. Vercel and Render do not deploy by themselves (`deploymentEnabled: false` and `autoDeployTrigger: off`), so there is no way around the checks. Without the secrets, the deploy job says that it skipped the deployment.
