import { test, expect } from '@playwright/test';

test.use({ trace: 'off' });

test.describe('Authenticated login automation and application exploration', () => {
  test('Sign in from environment and explore authenticated pages without changing data', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    const email = process.env.RJSC_EMAIL;
    const password = process.env.RJSC_PASSWORD;
    if (!baseUrl || !email || !password) {
      throw new Error('BASE_URL, RJSC_EMAIL, and RJSC_PASSWORD must be set in the local environment.');
    }
    if (new URL(baseUrl).protocol !== 'https:') {
      throw new Error('BASE_URL must use HTTPS.');
    }

    const appUrl = (route: string) => new URL(route, baseUrl).toString();

    // 1. Begin with a fresh signed-out browser context and confirm the local environment is configured.
    // Playwright creates a fresh browser context for this test; the project config loads .env in the test process.

    // 2. Read required credentials from process.env without printing values.
    // Presence is checked above; do not log or assert on the values themselves.

    // 3. Navigate to the login route formed from BASE_URL and /login.
    await page.goto(appUrl('/login'));
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();

    // 4. Verify the login page exposes Email, Password, and Login controls.
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    // 5. Fill the Email field with the value from RJSC_EMAIL.
    await page.getByRole('textbox', { name: 'Email' }).fill(email);

    // 6. Fill the password field with the value from RJSC_PASSWORD.
    await page.locator('input[type="password"]').fill(password);

    // 7. Submit the Login form and wait for navigation to the authenticated dashboard.
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByText('RJSC Application Portal').first()).toBeVisible();

    // 8. Inspect the dashboard navigation and main content without triggering any application action.
    await expect(page.getByRole('link', { name: 'Apply for name clearance' }).first()).toBeVisible();
    await expect(page.getByRole('link', { name: 'Apply for name change' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Apply for registration' })).toBeVisible();
    await expect(page.getByText(/manual e-TIN verification/i)).toBeVisible();
    await expect(page.getByText(/বিজ্ঞপ্তি:/)).toBeVisible();

    // 9. Open the My activities menu from the dashboard.
    await page.getByRole('link', { name: 'My activities' }).click();

    // 10. Verify My activities exposes Registration applications, Name clearance applications, and Invoices.
    await expect(page.getByRole('link', { name: 'Registration applications' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Name clearance applications' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Invoices' })).toBeVisible();

    // 11. Open the Registration applications list and inspect its route and table structure.
    await page.getByRole('link', { name: 'Registration applications' }).click();
    await expect(page).toHaveURL(/\/obrs-application-lists$/);
    await expect(page.locator('table')).toBeVisible();

    // 12. Open the Name clearance applications list and inspect its route and table structure.
    await page.goto(appUrl('/name-clearance/obrs'));
    await expect(page).toHaveURL(/\/name-clearance\/obrs$/);
    await expect(page.locator('table')).toBeVisible();

    // 13. Open the Invoices list and inspect its route and table structure.
    await page.goto(appUrl('/invoice/list'));
    await expect(page).toHaveURL(/\/invoice\/list$/);
    await expect(page.locator('table')).toBeVisible();

    // 14. Visit application forms in read-only mode and inspect fields and controls only.
    await page.goto(appUrl('/name-clearance/apply'));
    await expect(page.getByLabel('Select Entity type *')).toBeVisible();
    await expect(page.getByLabel('Entity Name In English *')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Search' })).toBeVisible();

    await page.goto(appUrl('/entity-type-form'));
    await expect(page.getByRole('combobox').nth(0)).toBeVisible();
    await expect(page.getByRole('combobox').nth(1)).toBeVisible();
    await expect(page.getByRole('button', { name: /Save & Next/ })).toBeVisible();

    await page.goto(appUrl('/name-change/apply'));
    await expect(page.getByLabel('Registration number *')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue' })).toBeVisible();

    // 15. Playwright closes the fresh browser context after the test; no application form is submitted or saved.
  });
});
