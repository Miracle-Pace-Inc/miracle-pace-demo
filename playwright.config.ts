import { defineConfig, devices } from '@playwright/test'

const staticURL = process.env.DEMO_STATIC_URL

export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  use: {
    baseURL: staticURL ?? 'http://127.0.0.1:4173/miracle-pace-demo/',
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'], defaultBrowserType: 'chromium' },
    },
  ],
  webServer: staticURL
    ? undefined
    : {
        command:
          'npm run preview -- --base /miracle-pace-demo/ --host 127.0.0.1 --port 4173 --strictPort',
        port: 4173,
        reuseExistingServer: !process.env.CI,
      },
})
