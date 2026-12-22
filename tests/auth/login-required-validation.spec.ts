import { test, expect } from '@playwright/test';

test.describe('Login and password recovery', () => {
  test('Login rejects a submission with missing credentials', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error('BASE_URL must be set in the local environment.');
    }

    // 1. Start from a fresh signed-out browser state and open https://obrs.rjsc.innovatorslab.net/login.
    await page.goto(new URL('/login', baseUrl).toString());
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(page.getByLabel('Email')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Forgot password?' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    // 2. Leave both credential fields empty and select Login.
    await expect(page.getByLabel('Email')).toHaveValue('');
    await expect(page.locator('input[type="password"]')).toHaveValue('');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByText('This field is required.')).toHaveCount(2);
  });
});
