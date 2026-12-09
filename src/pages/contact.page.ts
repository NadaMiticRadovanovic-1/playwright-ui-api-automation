import type { Locator, Page } from '@playwright/test';

export const CONTACT_FIELDS = ['first-name', 'last-name', 'email', 'subject', 'message'] as const;

export class ContactPage {
  readonly submit: Locator;

  constructor(readonly page: Page) {
    this.submit = page.getByTestId('contact-submit');
  }

  async goto() {
    await this.page.goto('/contact');
  }

  field(name: (typeof CONTACT_FIELDS)[number]) {
    return this.page.getByTestId(name);
  }

  error(name: (typeof CONTACT_FIELDS)[number]) {
    return this.page.getByTestId(`${name}-error`);
  }
}
