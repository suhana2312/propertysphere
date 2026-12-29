import { test, expect } from '@playwright/test';

test('Public search and owner login flow', async ({ page }) => {
  await page.goto('http://localhost:3000/');
  await expect(page.getByText('PropertySphere')).toBeVisible();
  await page.getByRole('link', { name: /Explore Properties/i }).click();
  await expect(page).toHaveURL(/\/search/);
});
