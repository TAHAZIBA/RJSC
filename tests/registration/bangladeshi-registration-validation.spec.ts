import { test, expect } from '@playwright/test';

test.describe('Registration', () => {
  test('Bangladeshi registration validates identity fields and terms', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error('BASE_URL must be set in the local environment.');
    }

    const signupButton = page.getByRole('button', { name: 'Sign up' });
    const termsCheckbox = page.getByRole('checkbox', { name: 'I agree with the terms and conditions.' });

    // 1. Start from a fresh signed-out browser state and open /signup. Keep Bangladeshi selected.
    await page.goto(new URL('/signup', baseUrl).toString());
    await expect(page.getByRole('heading', { name: 'Sign up' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'NID number* (10 or 17 digits)' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Date of birth* (dd/mm/yyyy)' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Full name* As per NID' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email*' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Phone number* (registered' })).toBeVisible();
    await expect(termsCheckbox).toBeVisible();

    // 2. Attempt to continue without entering data or accepting the terms.
    await expect(termsCheckbox).not.toBeChecked();
    await expect(signupButton).toBeDisabled();
  });
});
