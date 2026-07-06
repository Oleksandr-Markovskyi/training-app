import { test, expect } from "@playwright/test";
import { login } from "./helpers";

// Requires a seeded DB (npm run db:seed) - see README "Testing". This test
// commits a real completed workout for the primary user; re-run
// `npm run db:seed` afterward to restore the original seed state (see the
// plan's Risks table - same hygiene as TS-003 in logging.spec.ts).
const email = process.env.SEED_PRIMARY_EMAIL;
const password = process.env.SEED_PRIMARY_PASSWORD;

/** Local calendar day, matching src/lib/date.ts's localDateString() - kept
 * local to the spec rather than importing app source into the test. */
function todayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

test.describe("TS-008: Manual workout end-to-end", () => {
  test("logs a known and a brand-new exercise with a set comment, then sees it in history", async ({
    page,
  }) => {
    test.skip(!email || !password, "requires a seeded DB - see README Testing");
    await login(page, email!, password!);

    await page.goto("/log/manual");
    await expect(page).toHaveURL("/log/manual");

    // First exercise: an existing name from history - group/unit auto-fill.
    await page.getByPlaceholder("Exercise name").first().fill("Chest Press");
    await expect(page.getByLabel("Muscle group").first()).toHaveValue("Chest");
    await page.getByRole("spinbutton").nth(0).fill("42.5"); // weight
    await page.getByRole("spinbutton").nth(1).fill("8"); // reps
    await page.getByLabel("Comment").first().fill("felt strong today");

    // Second exercise: a brand-new name, not in history - pick its group.
    await page.getByRole("button", { name: /add exercise/i }).click();
    await page.getByPlaceholder("Exercise name").nth(1).fill("Zercher Squat");
    await page.getByLabel("Muscle group").nth(1).selectOption("Quadriceps");
    await page.getByRole("spinbutton").nth(2).fill("60"); // weight
    await page.getByRole("spinbutton").nth(3).fill("5"); // reps

    await page.getByRole("button", { name: /finish/i }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("status")).toContainText(/saved/i);

    // The new workout is the newest completed session - first history card.
    const card = page.locator('a[href^="/session/"]').first();
    await expect(card).toContainText(todayLocal());
    await expect(card).toContainText(/Chest.*Quadriceps/);

    await card.click();
    await expect(page.getByText("felt strong today")).toBeVisible();
  });
});
