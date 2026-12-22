import { test, expect } from '@playwright/test';

test.describe('Registration', () => {
  test('Foreign registration displays and validates passport requirements', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error('BASE_URL must be set in the local environment.');
    }

    const signupButton = page.getByRole('button', { name: 'Sign up' });
    const termsCheckbox = page.getByRole('checkbox', { name: 'I agree with the terms and conditions.' });

    // 1. Start from a fresh signed-out browser state and open /signup; select Foreign.
    await page.goto(new URL('/signup', baseUrl).toString());
    await page.getByText('Foreign', { exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Passport number*' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Date of birth* (dd/mm/yyyy)' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'First name As per passport' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Last name* As per passport' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Email*' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Phone number*' })).toBeVisible();
    await expect(page.getByLabel('Country*')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Scan copy of passport*' })).toBeVisible();

    // 2. Leave required fields empty, keep Country unselected, and do not attach a file or accept terms.
    await expect(termsCheckbox).not.toBeChecked();
    await expect(signupButton).toBeDisabled();

    // 4. Switch back to Bangladeshi and then to Foreign again.
    await page.getByText('Bangladeshi', { exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'NID number* (10 or 17 digits)' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'Passport number*' })).toBeHidden();
    await page.getByText('Foreign', { exact: true }).click();
    await expect(page.getByRole('textbox', { name: 'Passport number*' })).toBeVisible();
    await expect(page.getByRole('textbox', { name: 'NID number* (10 or 17 digits)' })).toBeHidden();
  });
});
