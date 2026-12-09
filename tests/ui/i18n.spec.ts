import { test, expect } from '../../src/fixtures';
import type { Locator } from '@playwright/test';

const expectMenu = async (menu: Locator, [home, categories, contact, signIn]: string[]) => {
  await expect(menu.getByRole('link', { name: home, exact: true })).toBeVisible();
  await expect(menu.getByRole('button', { name: categories, exact: true })).toBeVisible();
  await expect(menu.getByRole('link', { name: contact, exact: true })).toBeVisible();
  await expect(menu.getByRole('link', { name: signIn, exact: true })).toBeVisible();
};

test('switching to German translates the navigation, and back', async ({ productsPage, header }) => {
  await productsPage.goto();

  await header.switchLanguage('de');

  await expectMenu(header.mainMenu, ['Start', 'Kategorien', 'Kontakt', 'Einloggen']);

  await header.switchLanguage('en');

  await expectMenu(header.mainMenu, ['Home', 'Categories', 'Contact', 'Sign in']);
});
