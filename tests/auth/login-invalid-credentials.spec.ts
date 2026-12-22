import { test, expect } from '@playwright/test';

test.use({ trace: 'off' });

test.describe('Login and password recovery', () => {
  test('Login handles invalid credentials safely', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    const invalidEmail = process.env.RJSC_INVALID_TEST_EMAIL;
    const invalidPassword = process.env.RJSC_INVALID_TEST_PASSWORD;
    test.skip(
      !invalidEmail || !invalidPassword,
      'Set dedicated synthetic invalid-login values before running this authentication test.'
    );
    if (!baseUrl || !invalidEmail || !invalidPassword) {
      throw new Error('BASE_URL and dedicated synthetic invalid-login values are required.');
    }

    // 1. Start from a fresh signed-out browser state and open the login page in an authorized test environment.
    await page.goto(new URL('/login', baseUrl).toString());
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();

    // 2. Enter a syntactically valid but unregistered test email and an incorrect synthetic password, then submit.
    await page.getByRole('textbox', { name: 'Email' }).fill(invalidEmail);
    const passwordField = page.locator('input[type="password"]');
    await passwordField.fill(invalidPassword);
    await expect(passwordField).toHaveAttribute('type', 'password');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(new URL('/login', baseUrl).toString());
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
    await expect(page.getByText(/invalid|incorrect|unable to sign in|try again/i)).toBeVisible();
  });
});
