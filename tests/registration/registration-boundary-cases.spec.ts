import { test, expect } from '@playwright/test';

test.describe('Registration', () => {
  test('Registration handles date and required-field boundaries', async ({ page }) => {
    // 1. Start from a fresh signed-out browser state and open /signup.
    await page.goto('https://obrs.rjsc.innovatorslab.net/signup');
    await expect(page.getByRole('heading', { name: 'Sign up' })).toBeVisible();
    await expect(page.getByText('Bangladeshi')).toBeVisible();

    const dateOfBirth = page.getByPlaceholder('dd/mm/yyyy');
    const fullName = page.getByPlaceholder('Full name');

    // 2. Test leap-day, impossible-date, future-date, blank required-field, and whitespace-only boundaries.
    await dateOfBirth.fill('2000-02-29');
    await expect(dateOfBirth).toHaveValue('2000-02-29');
    await expect(dateOfBirth).not.toHaveAttribute('aria-invalid', 'true');

    await dateOfBirth.fill('2000-02-31');
    await fullName.fill('   ');
    await expect(dateOfBirth).toHaveValue('');
    await expect(page.getByText('This field is required.')).toBeVisible();
    await expect.soft(fullName).toHaveAttribute('aria-invalid', 'true');

    await dateOfBirth.fill('2999-01-01');
    await page.getByPlaceholder('Enter your email').fill('not-an-email');
    await expect(dateOfBirth).toHaveValue('');
    await expect(page.getByRole('button', { name: 'Sign up' })).toBeDisabled();
  });
});
