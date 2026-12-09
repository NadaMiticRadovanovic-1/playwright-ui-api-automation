import { test, expect } from '../../src/fixtures';
import { ToolshopApi } from '../../src/api/toolshop.api';
import { buildUser } from '../../src/data/user';

test.describe('Login', () => {
  test('customer logs in, sees the account and logs out', async ({ page, customer, loginPage, accountPage, header }) => {
    await loginPage.goto();

    await loginPage.login(customer.email, customer.password);

    await expect(page).toHaveURL(/\/account$/);
    await expect(accountPage.title).toHaveText('My account');
    await expect(header.userMenu).toHaveText(`${customer.firstName} ${customer.lastName}`);

    await header.logOut();

    await expect(header.signIn).toBeVisible();
    await expect(header.userMenu).toBeHidden();
  });

  test('wrong password shows an error and stays on the login page', async ({ page, toolshopRequest, loginPage }) => {
    const throwaway = buildUser();
    await ToolshopApi.register(toolshopRequest, throwaway);
    await loginPage.goto();

    await loginPage.login(throwaway.email, `${throwaway.password}-wrong`);

    await expect(loginPage.error).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('empty form shows required-field errors', async ({ loginPage }) => {
    await loginPage.goto();

    await loginPage.submit.click();

    await expect(loginPage.emailError).toHaveText('Email is required');
    await expect(loginPage.passwordError).toHaveText('Password is required');
  });

  test('account page is not available without logging in', async ({ page, accountPage, loginPage }) => {
    await accountPage.goto();

    const redirected = await loginPage.submit.waitFor({ timeout: 5_000 }).then(() => true, () => false);

    await expect(accountPage.title, 'no account content without a session').toBeHidden();
    if (!redirected) {
      test.info().annotations.push({ type: 'finding', description: `/account without a session stays on a blank page instead of redirecting to login (${page.url()})` });
    }
  });
});
