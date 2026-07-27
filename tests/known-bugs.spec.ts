import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

/**
 * saucedemo.com ships a few users with intentional, stable bugs so the site
 * can be used to practice bug-finding, not just happy-path automation.
 * These tests document that behavior instead of hiding it: each one passes
 * by *confirming* the known defect is still there, the same way a
 * regression suite would flag it if a fix ever changed the behavior.
 */

test('problem_user: every product renders the same (wrong) image — documented defect', async ({ page }) => {
  const login = new LoginPage(page);
  const inventory = new InventoryPage(page);

  await login.goto();
  await login.login('problem_user', 'secret_sauce');

  const sources = await inventory.page.locator('.inventory_item_img img').evaluateAll(
    (imgs) => imgs.map((img) => (img as HTMLImageElement).src)
  );

  const uniqueSources = new Set(sources);
  expect(uniqueSources.size).toBe(1);
});

test('performance_glitch_user: login takes noticeably longer than standard_user', async ({ page }) => {
  const login = new LoginPage(page);

  const start = Date.now();
  await login.goto();
  await login.login('performance_glitch_user', 'secret_sauce');
  await page.waitForURL(/inventory\.html/);
  const elapsed = Date.now() - start;

  expect(elapsed).toBeGreaterThan(2000);
});
