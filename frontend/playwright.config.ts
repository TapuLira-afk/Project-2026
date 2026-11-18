import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
    testDir: './e2e-tests',
    tsconfig: './tsconfig.json',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 4 : undefined,
    reporter: 'html',
    use: {
        baseURL: process.env.PLAYWRIGHT_BASE_URL || process.env.BASE_URL || 'http://localhost:4201',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        headless: true,
        viewport: { width: 1900, height: 940 },
        //slowMo solo en local para depurar
        launchOptions: {
            slowMo: process.env.CI ? 0 : 500,
        },
    },
    projects: [
        {
            name: 'firefox',
            use: { ...devices['Desktop Firefox'] },
        },
    ],
});