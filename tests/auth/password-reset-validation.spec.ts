import { test, expect } from '@playwright/test';

test.describe('Login and password recovery', () => {
  test('Password reset validates missing and malformed email values', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error('BASE_URL must be set in the local environment.');
    }

    const resetUrl = new URL('/forgot-password', baseUrl).toString();
    const emailField = page.getByLabel('Email');
    const resetButton = page.getByRole('button', { name: 'Reset Password' });
    const resetConfirmation = page.getByText('If that email address is registered, a password reset link has been sent.');

    // 1. Start from a fresh signed-out browser state and open /forgot-password.
    await page.goto(resetUrl);
    await expect(page.getByRole('heading', { name: 'Forgot your password?' })).toBeVisible();
    await expect(emailField).toBeVisible();
    await expect(resetButton).toBeVisible();

    // 2. Submit the form with the email field empty.
    await expect(emailField).toHaveValue('');
    await resetButton.click();
    await expect.soft(resetConfirmation).toHaveCount(0);

    // 3. Enter a malformed email address and submit.
    await page.goto(resetUrl);
    await emailField.fill('not-an-email');
    await resetButton.click();
    await expect.soft(page).toHaveURL(/\/forgot-password$/);
    await expect.soft(resetConfirmation).toHaveCount(0);
  });
});
