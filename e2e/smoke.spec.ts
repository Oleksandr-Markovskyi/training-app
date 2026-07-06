import { test, expect } from "@playwright/test";

test("app boots and serves the OVERLOAD shell", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("OVERLOAD")).toBeVisible();
});
