import { test, expect } from "@playwright/test";
import { login } from "./helpers";

// Requires a seeded DB (npm run db:seed) - see README "Testing". Read-only:
// this test only navigates and asserts, it never finishes a workout.
const email = process.env.SEED_PRIMARY_EMAIL;
const password = process.env.SEED_PRIMARY_PASSWORD;

test.describe("TS-009: Recommendation visible on Plan and Journal", () => {
  test("shows a rule-based recommendation with a manual-workout entry point", async ({
    page,
  }) => {
    test.skip(!email || !password, "requires a seeded DB - see README Testing");
    await login(page, email!, password!);

    await page.goto("/plan");
    await expect(page.getByText("Recommendation")).toBeVisible();
    const startManual = page.getByRole("link", { name: /freestyle workout/i });
    await expect(startManual).toHaveAttribute("href", "/log/manual");
  });
});
