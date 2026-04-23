import { test, expect } from "@playwright/test";

test.describe("UC32 — Patient valide un exercice", () => {
  test("page exercice sans auth redirige vers login", async ({ page }) => {
    await page.goto("/espace/exercice/test-id");
    await expect(page).toHaveURL("/login", { timeout: 5000 });
  });

  test("page inscription correctement structurée pour les patients", async ({ page }) => {
    await page.goto("/inscription");
    // Check all form fields are present and accessible
    await expect(page.locator('[id="first_name"]')).toBeVisible();
    await expect(page.locator('[id="last_name"]')).toBeVisible();
    await expect(page.locator('[id="birth_date"]')).toBeVisible();
    await expect(page.locator('[id="email"]')).toBeVisible();
    await expect(page.locator('[id="password"]')).toBeVisible();
    await expect(page.locator('[name="consent_rgpd"]')).toBeVisible();
    await expect(page.locator('[name="consent_charter"]')).toBeVisible();

    // Check labels are associated (accessibility)
    for (const labelId of ["first_name", "last_name", "email", "password"]) {
      const label = page.locator(`label[for="${labelId}"]`);
      await expect(label).toBeVisible();
    }
  });

  test.skip(!process.env.TEST_PATIENT_EMAIL, "Demo credentials not set");

  test("patient connecté voit ses exercices du jour", async ({ page }) => {
    await page.goto("/login");
    await page.fill('[id="email"]', process.env.TEST_PATIENT_EMAIL!);
    await page.fill('[id="password"]', process.env.TEST_PATIENT_PASSWORD!);
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/\/espace/, { timeout: 10000 });
    await expect(page.getByText(/exercices du jour/i)).toBeVisible();
  });
});
