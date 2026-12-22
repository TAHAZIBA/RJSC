import { test, expect } from '@playwright/test';

test.describe('Public page shell and navigation', () => {
  test('Login shell exposes working public navigation and bilingual service notice', async ({ page }) => {
    const baseUrl = process.env.BASE_URL;
    if (!baseUrl) {
      throw new Error('BASE_URL must be set in the local environment.');
    }

    const brandLogo = page.getByRole('img', { name: 'Smart RJSC' }).first();

    // 1. Start from a fresh browser state and open /login.
    await page.goto(new URL('/login', baseUrl).toString());
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible();
    await expect(brandLogo).toBeVisible();
    await expect(page.getByRole('link', { name: 'Sign Up' })).toBeVisible();
    await expect(page.getByRole('navigation')).toBeVisible();
    await expect(page.getByText('NOTICE:')).toBeVisible();
    await expect(page.getByText('বিজ্ঞপ্তি:')).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();

    // 2. Open each public navigation item: Home, Downloads, Fees, Tutorials, FAQs, About us, and Contacts.
    const publicPages = [
      { name: 'Home', path: '/public/home' },
      { name: 'Downloads', path: '/public/downloads' },
      { name: 'Fees', path: '/public/fees' },
      { name: 'Tutorials', path: '/public/tutorials' },
      { name: 'FAQs', path: '/public/faqs' },
      { name: 'About us', path: '/public/about-us' },
      { name: 'Contacts', path: '/public/contacts' },
    ];
    for (const publicPage of publicPages) {
      await page.goto(new URL('/login', baseUrl).toString());
      await page.getByRole('link', { name: publicPage.name, exact: true }).first().click();
      await expect(page).toHaveURL(new URL(publicPage.path, baseUrl).toString());
      await expect(brandLogo).toBeVisible();
    }

    // 3. Use Sign Up/Register, Login, and Forgot password? links from their available pages.
    await page.goto(new URL('/login', baseUrl).toString());
    await page.getByRole('link', { name: 'Sign Up' }).click();
    await expect(page).toHaveURL(new URL('/signup', baseUrl).toString());
    await page.getByRole('link', { name: 'Login' }).first().click();
    await expect(page).toHaveURL(new URL('/login', baseUrl).toString());
    await page.getByRole('link', { name: 'Forgot password?' }).click();
    await expect(page).toHaveURL(new URL('/forgot-password', baseUrl).toString());
  });
});
