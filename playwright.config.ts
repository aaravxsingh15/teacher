import { defineConfig, devices } from '@playwright/test';
export default defineConfig({
  testDir: 'e2e',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4175', trace: 'off', ...devices['Pixel 7'], locale: 'en-GB' },
  webServer: [
    { command: 'node e2e/fake-ai.mjs', url: 'http://localhost:4180/health', reuseExistingServer: false },
    { command: 'npm run preview -- --port 4175 --strictPort', url: 'http://localhost:4175', reuseExistingServer: false, env: { APP_ACCESS_CODE: 'test-code', ANTHROPIC_API_KEY: 'test-key', ANTHROPIC_BASE_URL: 'http://localhost:4180' } },
  ],
});
