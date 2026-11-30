// Comments for this file are in CODE_NOTES.md under "playwright.config.ts".
import { defineConfig, devices } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BACKEND_PORT = 3100;
const APP_PORT = 5180;

const here = dirname(fileURLToPath(import.meta.url));
const backendDir = join(here, '..', 'Ecommerce-backend');
const testDatabaseDir = join(here, '.e2e-backend');
mkdirSync(testDatabaseDir, { recursive: true });

export default defineConfig({
    testDir: './e2e',
    workers: 1,
    fullyParallel: false,
    forbidOnly: true,
    retries: 0,
    reporter: [['list'], ['html', { open: 'never' }]],
    use: {
        baseURL: `http://localhost:${APP_PORT}`,
        trace: 'retain-on-failure',
        screenshot: 'only-on-failure',
    },
    projects: [
        {
            name: 'edge',
            use: { ...devices['Desktop Edge'], channel: 'msedge' },
        },
    ],
    webServer: [
        {
            command: `node "${join(backendDir, 'server.js')}"`,
            cwd: testDatabaseDir,
            env: { PORT: String(BACKEND_PORT) },
            url: `http://localhost:${BACKEND_PORT}/api/products`,
            reuseExistingServer: false,
            stdout: 'ignore',
        },
        {
            command: `npx vite --port ${APP_PORT} --strictPort`,
            env: { API_URL: `http://localhost:${BACKEND_PORT}` },
            url: `http://localhost:${APP_PORT}`,
            reuseExistingServer: false,
        },
    ],
});
