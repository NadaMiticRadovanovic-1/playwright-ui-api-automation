import type { Locator, Page } from '@playwright/test';

/** Navigation bar shown on every page. */
export class Header {
  readonly mainMenu: Locator;
  readonly cart: Locator;
  readonly cartQuantity: Locator;
  readonly signIn: Locator;
  readonly userMenu: Locator;
  readonly signOut: Locator;
  readonly languageSelect: Locator;
  readonly mobileMenuToggle: Locator;

  constructor(readonly page: Page) {
    this.mainMenu = page.getByRole('menubar', { name: 'Main menu' });
    this.cart = page.getByTestId('nav-cart');
    this.cartQuantity = page.getByTestId('cart-quantity');
    this.signIn = page.getByTestId('nav-sign-in');
    this.userMenu = page.getByTestId('nav-menu');
    this.signOut = page.getByTestId('nav-sign-out');
    this.languageSelect = page.getByTestId('language-select');
    this.mobileMenuToggle = page.getByRole('button', { name: 'Toggle navigation' });
  }

  async switchLanguage(code: 'de' | 'en' | 'es' | 'fr' | 'nl' | 'tr') {
    await this.languageSelect.click();
    await this.page.getByTestId(`lang-${code}`).click();
  }

  async logOut() {
    await this.userMenu.click();
    await this.signOut.click();
  }
}
