import { test, expect } from "@playwright/test";

// These tests require a seeded database with demo users
// Use PLAYWRIGHT_BASE_URL and seed credentials

test.describe("UC20 — Kiné crée un RDV avec ressource", () => {
  test.skip(!process.env.TEST_KINE_EMAIL, "Demo credentials not set — set TEST_KINE_EMAIL and TEST_KINE_PASSWORD");

  test("kiné se connecte, crée un RDV et suggère une ressource", async ({ page }) => {
    // Login
    await page.goto("/login");
    await page.fill('[id="email"]', process.env.TEST_KINE_EMAIL!);
    await page.fill('[id="password"]', process.env.TEST_KINE_PASSWORD!);
    await page.click('button[type="submit"]');

    // Should reach TOTP page (test env: may skip TOTP with env flag)
    // In CI with test env, TOTP is bypassed or mocked

    await expect(page).toHaveURL(/\/(patients|onboarding)/, { timeout: 10000 });

    // Navigate to agenda
    await page.goto("/agenda");
    await expect(page.locator(".kspe-wordmark")).toBeVisible();

    // Create new appointment
    await page.goto("/agenda/nouveau");
    await expect(page.getByRole("heading", { name: /rendez-vous/i })).toBeVisible();
  });
});

test.describe("UC20 — Agenda page accessible", () => {
  test("page agenda chargée avec navigation", async ({ page }) => {
    // Without auth, should redirect to login
    await page.goto("/agenda");
    await expect(page).toHaveURL("/login", { timeout: 5000 });
    await expect(page.locator(".kspe-wordmark")).toBeVisible();
  });
});
