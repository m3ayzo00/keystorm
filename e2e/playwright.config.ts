import { defineConfig, devices } from '@playwright/test'

/**
 * Starts the real Laravel API and the production build of the storefront on their own ports,
 * with their own database, so the tests never touch the data you use while developing.
 */
const API = 'http://127.0.0.1:8001'
// LIVE_URL tests the public website instead. Only run the journey test there, it makes one account and one order.
const LIVE = process.env.LIVE_URL
const SHOP = LIVE ?? 'http://localhost:5174'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  retries: process.env.CI ? 1 : 0,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: SHOP, trace: 'retain-on-failure', screenshot: 'only-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] }, testMatch: /(journey|layout)\.spec/ },
  ],
  webServer: LIVE ? undefined : [
    {
      // PHP's own server instead of "artisan serve", which leaves processes behind when the tests stop it.
      command: 'php artisan migrate:fresh --seed --force && cd public && exec php -S 127.0.0.1:8001 ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php',
      cwd: '../backend',
      url: `${API}/up`,
      env: {
        DB_DATABASE: process.env.E2E_DATABASE ?? 'keystorm_e2e',
        FRONTEND_URL: SHOP,
        PHP_CLI_SERVER_WORKERS: '6',
        // All test visitors come from one address, so the normal limits would stop them.
        RATE_LIMIT_API: '100000',
        RATE_LIMIT_AUTH: '1000',
        RATE_LIMIT_CHECKOUT: '1000',
      },
      reuseExistingServer: false,
    },
    {
      command: 'npm run build && npx vite preview --port 5174 --strictPort',
      cwd: '../frontend',
      url: SHOP,
      env: { API_PROXY_TARGET: API },
      reuseExistingServer: false,
    },
  ],
})
