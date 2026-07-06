import { test, expect } from "@playwright/test";
import { login } from "./helpers";

// Requires a seeded DB (npm run db:seed): the primary user has 3 completed
// sessions, the second user has none - see README "Testing".
const secondEmail = process.env.SEED_SECOND_EMAIL;
const secondPassword = process.env.SEED_SECOND_PASSWORD;

test.describe("TS-005: Per-user isolation", () => {
  test("the second (empty) user never sees the primary user's data", async ({
    page,
  }) => {
    test.skip(
      !secondEmail || !secondPassword,
      "requires a seeded DB - see README Testing",
    );
    await login(page, secondEmail!, secondPassword!);

    // No seeded sessions for this user - none of the primary user's letters
    // should render in the (empty) history list.
    await expect(page.getByText("History", { exact: false })).toBeVisible();
    await expect(page.getByText(/kg/)).toHaveCount(0);

    await page.getByRole("link", { name: /analytics/i }).click();
    // Bodyweight card only renders when a bodyweight has been recorded - the
    // second user has none, so it must not appear.
    await expect(page.getByText(/Body weight/i)).toHaveCount(0);
  });
});
