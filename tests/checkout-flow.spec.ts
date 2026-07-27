import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

test('completes a purchase end-to-end and totals add up', async ({ page }) => {
  const login = new LoginPage(page);
  const inventory = new InventoryPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);

  await login.goto();
  await login.login('standard_user', 'secret_sauce');

  await inventory.addItemToCartByName('Sauce Labs Backpack');
  await inventory.addItemToCartByName('Sauce Labs Fleece Jacket');
  await inventory.cartLink.click();

  await expect(cart.cartItems).toHaveCount(2);
  await cart.checkout();

  await checkout.fillInfo('Micaela', 'Jara', '1425');

  const subtotal = await checkout.getSubtotal();
  const tax = await checkout.getTax();
  const total = await checkout.getTotal();
  expect(total).toBeCloseTo(subtotal + tax, 2);

  await checkout.finish();

  await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
});
