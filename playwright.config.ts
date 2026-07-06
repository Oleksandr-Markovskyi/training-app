import { defineConfig, devices } from "@playwright/test";

// Next.js reads PORT natively; default 3000, override when that port is
// already bound on the dev machine (e.g. by another local service).
const port = process.env.PORT ?? "3000";
const baseURL = `http://localhost:${port}`;

export default defineConfig({
  testDir: "./e2e",
  // Several specs (logging.spec.ts, manual-workout.spec.ts) log real
  // completed workouts for the one shared seeded primary account and then
  // assert on "the newest history card" - running them concurrently across
  // workers races on which spec's insert lands last, flipping which card
  // sorts first. The whole suite runs in ~15s serially, so workers=1 trades
  // a little wall-clock for eliminating that class of flake entirely.
  workers: 1,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  use: {
    baseURL,
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "mobile-chrome",
      use: { ...devices["Pixel 7"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
