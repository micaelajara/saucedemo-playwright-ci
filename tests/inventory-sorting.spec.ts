import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

test.beforeEach(async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login('standard_user', 'secret_sauce');
});

test.describe('Inventory sorting', () => {
  test('sorts by price low to high', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('lohi');

    const prices = await inventory.getPricesAsNumbers();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('sorts by price high to low', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('hilo');

    const prices = await inventory.getPricesAsNumbers();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(sorted);
  });

  test('sorts by name Z to A', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.sortBy('za');

    const names = await inventory.itemNames.allTextContents();
    const sorted = [...names].sort().reverse();
    expect(names).toEqual(sorted);
  });

  test('cart badge reflects number of items added', async ({ page }) => {
    const inventory = new InventoryPage(page);
    await inventory.addItemToCartByName('Sauce Labs Backpack');
    await inventory.addItemToCartByName('Sauce Labs Bike Light');

    await expect(inventory.cartBadge).toHaveText('2');
  });
});
