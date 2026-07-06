import { test, expect } from "@playwright/test";
import { login } from "./helpers";

// Requires a seeded DB (npm run db:seed) with SEED_PRIMARY_EMAIL/PASSWORD set
// in the environment the dev server runs under - see README "Testing". The
// redirect-only check below needs neither, so it always runs.
const email = process.env.SEED_PRIMARY_EMAIL;
const password = process.env.SEED_PRIMARY_PASSWORD;
const hasSeededUser = Boolean(email && password);

test.describe("TS-001: Login and per-user session", () => {
  test("redirects unauthenticated visitors to /login", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/login/);
  });

  test("logs in with valid credentials and shows the seeded history", async ({
    page,
  }) => {
    test.skip(!hasSeededUser, "requires a seeded DB - see README Testing");
    await login(page, email!, password!);

    // 3 completed seed sessions: C 07-03, B, A (newest first).
    await expect(page.getByText("B", { exact: true }).first()).toBeVisible();
    await expect(page.getByText("A", { exact: true }).first()).toBeVisible();
  });

  test("rejects an invalid password and stays on /login", async ({ page }) => {
    test.skip(!hasSeededUser, "requires a seeded DB - see README Testing");
    await page.goto("/login");
    await page.getByLabel(/email/i).fill(email!);
    await page.getByLabel(/password/i).fill("definitely-wrong-password");
    await page.getByRole("button", { name: /sign in/i }).click();

    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByRole("alert")).toBeVisible();
  });
});
