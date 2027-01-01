import { defineConfig } from '@playwright/test'

/** Runs against a production build and its own throwaway database. See README, "Checks". */
export default defineConfig({
  testDir: './tests',
  workers: 3,
  reporter: 'list',
  timeout: 45_000,
  use: {
    baseURL: 'http://localhost:3000',
    // Use the browser already on this machine when one is set.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH },
  },
  projects: [
    { name: 'workflow', testMatch: /workflow/ },
    { name: 'pages', testMatch: /pages/, dependencies: ['workflow'] },
  ],
  webServer: { command: 'sh scripts/test-server.sh', url: 'http://localhost:3000/robots.txt', reuseExistingServer: false, timeout: 60_000 },
})
