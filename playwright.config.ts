import { defineConfig } from '@playwright/test';

// Uses the Edge that ships with Windows, so nothing has to be downloaded.
// Elsewhere: `npx playwright install chromium`, then set PW_CHANNEL=chromium.
const channel = process.env.PW_CHANNEL ?? 'msedge';

// The built game is served from a sub-folder by a plain static server, the way itch.io and GitHub
// Pages host it, so these tests also prove the build has no root-relative paths.
const BASE = '/games/dungeon-landlord/';

// PW_URL points the same tests at a game that's already being served, such as the Windows exe:
// `DungeonLandlord.exe --no-window --port 41900`, then PW_URL=http://127.0.0.1:41900/.
const url = process.env.PW_URL;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  workers: 1,
  reporter: [['list']],
  outputDir: 'test-results',
  use: {
    baseURL: url ?? `http://localhost:4173${BASE}`,
    channel,
    headless: true,
    // Nothing in the game takes this long, so a button that isn't there says so in seconds.
    actionTimeout: 15_000,
    trace: 'retain-on-failure',
  },
  webServer: url
    ? undefined
    : {
        command: `npm run build && npx tsx tools/serve.ts --port 4173 --base ${BASE}`,
        url: `http://localhost:4173${BASE}`,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
