import type { Locator, Page } from '@playwright/test';

export class AccountPage {
  readonly title: Locator;

  constructor(readonly page: Page) {
    this.title = page.getByTestId('page-title');
  }

  async goto() {
    await this.page.goto('/account');
  }
}
