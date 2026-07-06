import type { Page } from "@playwright/test";

/**
 * Logs a user in via the /login form and waits for the redirect to Journal.
 *
 * Pins the UI language to English first: i18n.ts's DEFAULT_LANG is "ru"
 * (deliberate - see the plan's Task 5 Key Decisions), so specs asserting on
 * English text must not depend on that default. Setting the `lang` cookie
 * before navigating makes every spec deterministic regardless of what the
 * default is.
 */
export async function login(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.context().addCookies([
    { name: "lang", value: "en", url: page.url() },
  ]);
  await page.reload();
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole("button", { name: /sign in/i }).click();
  await page.waitForURL("/");
}
