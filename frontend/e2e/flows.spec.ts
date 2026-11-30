import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('typing can start and reset immediately with Tab', async ({ page }) => {
  await page.goto('/');
  const input = page.getByRole('textbox', { name: 'Typing input' });

  await input.press('x');
  await expect(page.getByText('live typing', { exact: true })).toBeVisible();

  await input.press('Tab');
  await expect(page.getByText('ready', { exact: true })).toBeVisible();
});

test('theme selection updates the page and survives reload', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'anime', exact: true }).click();
  await page.getByRole('button', { name: 'Sakura Drift', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sakura_drift');
  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'sakura_drift');
});

test('Escape opens the command palette', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Escape');

  await expect(page.getByRole('dialog', { name: 'Command Palette' })).toBeVisible();
});
