import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('typing workspace has no axe accessibility violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test('sign-in dialog has no axe accessibility violations and closes with Escape', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'sign in', exact: true }).click();
  const dialog = page.getByRole('dialog', { name: 'Account access' });
  await expect(dialog).toBeVisible();

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('dialog', { name: 'Command Palette' })).toBeHidden();
});
