import { test, expect } from "@playwright/test";

test.describe("UC03 — Inscription patient", () => {
  test("inscription patient jusqu'à l'écran de vérification email", async ({ page }) => {
    await page.goto("/inscription");

    // Check page loads with KSPÉ branding
    await expect(page.locator(".kspe-wordmark")).toBeVisible();
    await expect(page.getByRole("heading", { name: /inscription/i })).toBeVisible();

    // Fill in the registration form
    await page.fill('[id="first_name"]', "Marie");
    await page.fill('[id="last_name"]', "Test");
    await page.fill('[id="birth_date"]', "1990-06-15");
    await page.fill('[id="email"]', `test-${Date.now()}@example.com`);
    await page.fill('[id="password"]', "MotDePasse123!");

    // Check password strength indicator appears
    await expect(page.locator(".flex-1 .h-1").first()).toBeVisible();

    // Accept consents
    await page.check('[name="consent_rgpd"]');
    await page.check('[name="consent_charter"]');

    // Submit
    await page.click('button[type="submit"]');

    // Should redirect to verification page
    await expect(page).toHaveURL("/verification-email", { timeout: 10000 });
    await expect(page.getByRole("heading", { name: /vérifiez/i })).toBeVisible();
  });

  test("inscription rejetée si mot de passe trop court", async ({ page }) => {
    await page.goto("/inscription");
    await page.fill('[id="first_name"]', "Jean");
    await page.fill('[id="last_name"]', "Dupont");
    await page.fill('[id="birth_date"]', "1985-01-01");
    await page.fill('[id="email"]', "jean@example.com");
    await page.fill('[id="password"]', "court");
    await page.check('[name="consent_rgpd"]');
    await page.check('[name="consent_charter"]');
    await page.click('button[type="submit"]');

    // Should show validation error
    await expect(page.getByText(/12 caractères/i)).toBeVisible();
    await expect(page).toHaveURL("/inscription");
  });

  test("inscription rejetée sans les consentements", async ({ page }) => {
    await page.goto("/inscription");
    await page.fill('[id="first_name"]', "Paul");
    await page.fill('[id="last_name"]', "Martin");
    await page.fill('[id="birth_date"]', "1995-03-20");
    await page.fill('[id="email"]', "paul@example.com");
    await page.fill('[id="password"]', "MotDePasse123!");
    // Do NOT check consents
    await page.click('button[type="submit"]');

    await expect(page.getByText(/confidentialité/i).first()).toBeVisible();
    await expect(page).toHaveURL("/inscription");
  });
});
