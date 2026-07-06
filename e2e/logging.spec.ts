import { test, expect } from "@playwright/test";
import { login } from "./helpers";

// Requires a seeded DB (npm run db:seed) with a primary user that has a
// planned workout (C, 2026-07-02 in the seed data) - see README "Testing".
const email = process.env.SEED_PRIMARY_EMAIL;
const password = process.env.SEED_PRIMARY_PASSWORD;

test.describe("TS-003: Log a workout from plan and finish", () => {
  test("logs sets across input variants and finishes the workout", async ({
    page,
  }) => {
    test.skip(!email || !password, "requires a seeded DB - see README Testing");
    await login(page, email!, password!);

    // Scoped to the bottom nav - the Journal's PlannedCard link also
    // contains the word "Planned" and would otherwise match too.
    await page.locator("nav").getByRole("link", { name: /plan/i }).click();
    await page.getByRole("link", { name: /start this workout/i }).click();
    await expect(page).toHaveURL("/log");
    // "0/N" also appears in the sticky Finish button's own label
    // ("Finish · 0/N") - .first() picks the progress-bar counter specifically.
    await expect(page.getByText("0/", { exact: false }).first()).toBeVisible();

    // Steppers (default variant): increase weight/reps on the first set, then
    // mark it done - progress should advance to 1/N.
    await page.getByLabel("Increase weight").first().click();
    await page.getByLabel("Increase reps").first().click();
    await page.getByLabel("Toggle set done").first().click();
    await expect(page.getByText(/^1\//).first()).toBeVisible();

    // Switch to Fields and confirm the value entered via steppers persists.
    await page.getByRole("button", { name: /fields/i }).click();
    const weightInput = page.getByRole("spinbutton").first();
    await expect(weightInput).not.toHaveValue("");

    // Edit a second set via the Fields variant.
    const secondWeightInput = page.getByRole("spinbutton").nth(2);
    await secondWeightInput.fill("40");

    await page.getByRole("button", { name: /finish/i }).click();
    await expect(page).toHaveURL("/");
    await expect(page.getByRole("status")).toContainText(/saved/i);
  });
});
