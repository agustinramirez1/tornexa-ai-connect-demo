import { expect, test } from '@playwright/test';

test('league dashboard and AI Connect render without a wallet', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Liga Demo 2027' })).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: 'AC Norte' })).toContainText('6');
  await expect(page.getByRole('heading', { name: /Ask Tornexa/ })).toBeVisible();
  await expect(page.locator('.aic-module')).toBeVisible();
  await page.getByRole('button', { name: 'Latest results' }).click();
  await expect(page.getByText('3 – 0')).toBeVisible();
  await expect(page.getByText('2 – 0')).toBeVisible();
  await page.getByRole('button', { name: 'Upcoming' }).click();
  await expect(page.getByText('18:00', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Hide', exact: true }).click();
  await expect(page.locator('#ai-chat')).toBeHidden();
  await page.getByRole('button', { name: 'Show', exact: true }).click();
  await expect(page.locator('#ai-chat')).toBeVisible();
  const pageFits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
  expect(pageFits).toBe(true);
});
