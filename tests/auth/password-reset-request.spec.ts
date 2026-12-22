import { test, expect } from '@playwright/test';

test.use({ trace: 'off' });

test.describe('Login and password recovery', () => {
  test('Password reset request gives a privacy-safe confirmation', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    const registeredTestEmail = process.env.RJSC_RESET_REGISTERED_TEST_EMAIL;
    const unregisteredTestEmail = process.env.RJSC_RESET_UNREGISTERED_TEST_EMAIL;
    test.skip(
      !registeredTestEmail || !unregisteredTestEmail,
      'Set dedicated test-mailbox variables before exercising password-reset requests.'
    );
    if (!baseUrl || !registeredTestEmail || !unregisteredTestEmail) {
      throw new Error('BASE_URL and dedicated reset test-mailbox variables are required.');
    }

    const resetConfirmation = page.getByText('If that email address is registered, a password reset link has been sent.');

    // 1. Start from a fresh signed-out browser state in an authorized test environment and open /forgot-password.
    await page.goto(new URL('/forgot-password', baseUrl).toString());
    await expect(page.getByRole('textbox', { name: 'Email' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Reset Password' })).toBeVisible();

    // 2. Enter a valid-format email address for a controlled QA account and select Reset Password.
    await page.getByRole('textbox', { name: 'Email' }).fill(registeredTestEmail);
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(resetConfirmation).toBeVisible();
    await expect(page).toHaveURL(/\/forgot-password$/);

    // 3. Repeat with a valid-format address that is not registered.
    await page.goto(new URL('/forgot-password', baseUrl).toString());
    await page.getByRole('textbox', { name: 'Email' }).fill(unregisteredTestEmail);
    await page.getByRole('button', { name: 'Reset Password' }).click();
    await expect(resetConfirmation).toBeVisible();
    await expect(page).toHaveURL(/\/forgot-password$/);
  });
});
