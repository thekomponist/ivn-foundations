// Playwright Test config for the showcase site tests in tests/site.
// The pages link the package CSS with ../packages/..., so scripts/serve.mjs serves the whole repository.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/site',
  timeout: 30_000,
  reporter: 'line',
  use: {
    baseURL: 'http://127.0.0.1:4173',
    channel: 'chrome',
  },
  webServer: {
    command: 'node scripts/serve.mjs',
    url: 'http://127.0.0.1:4173/site/',
    reuseExistingServer: true,
  },
});
