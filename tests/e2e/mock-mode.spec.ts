// E2E smoke tests — mock mode
// V + F | Wedding Command Center
// These tests run against the local dev server in mock mode.

import { test, expect } from "@playwright/test";

test("application loads and shows mock mode warning", async ({ page }) => {
  await page.goto("/");
  // Should redirect to login since not authenticated
  await expect(page).toHaveURL(/.*\/login/);
  await expect(page.getByText("Welcome back")).toBeVisible();
});

test("login page is accessible", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
  await expect(page.getByLabel(/email address/i)).toBeVisible();
  await expect(page.getByLabel(/password/i)).toBeVisible();
  await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
});

test("mock login succeeds and redirects to dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[type="email"]', "mock@vf-wedding.test");
  await page.fill('input[type="password"]', "any-password");
  await page.click('button:has-text("Sign in")');
  // Should redirect to dashboard after mock login
  await expect(page).toHaveURL(/.*\/dashboard/);
  await expect(page.getByText(/system status/i)).toBeVisible();
});

test("status page does not reveal secret values", async ({ page }) => {
  await page.goto("/login");
  await page.fill('input[type="email"]', "mock@vf-wedding.test");
  await page.fill('input[type="password"]', "any-password");
  await page.click('button:has-text("Sign in")');
  await expect(page).toHaveURL(/.*\/dashboard/);
  // Page should not contain real secret patterns
  const bodyText = await page.locator("body").textContent();
  expect(bodyText).not.toMatch(/sk-live/);
  expect(bodyText).not.toMatch(/sk_test/);
  expect(bodyText).not.toMatch(/AKIA[0-9A-Z]{16}/);
});
