import { defineConfig } from '@playwright/test';

// Uses the Edge that ships with Windows, so nothing has to be downloaded.
// Elsewhere: `npx playwright install chromium`, then set PW_CHANNEL=chromium.
const channel = process.env.PW_CHANNEL ?? 'msedge';

// The built game is served from a sub-folder by a plain static server, the way itch.io and GitHub
// Pages host it, so these tests also prove the build has no root-relative paths.
const BASE = '/games/dungeon-landlord/';

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  workers: 1,
  reporter: [['list']],
  outputDir: 'test-results',
  use: {
    baseURL: `http://localhost:4173${BASE}`,
    channel,
    headless: true,
    trace: 'retain-on-failure',
  },
  webServer: {
    command: `npm run build && npx tsx tools/serve.ts --port 4173 --base ${BASE}`,
    url: `http://localhost:4173${BASE}`,
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
