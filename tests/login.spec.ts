import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Login', () => {
  test('standard_user logs in successfully', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.locator('.title')).toHaveText('Products');
  });

  test('locked_out_user is rejected with a clear error', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('locked_out_user', 'secret_sauce');

    await expect(page).toHaveURL(/saucedemo\.com\/?$/);
    await expect(login.errorMessage).toContainText('locked out');
  });

  test('wrong password is rejected with a generic error (no user enumeration)', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login('standard_user', 'not_the_password');

    await expect(login.errorMessage).toContainText('do not match');
  });

  test('empty credentials are rejected client-side', async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.loginButton.click();

    await expect(login.errorMessage).toContainText('Username is required');
  });
});
