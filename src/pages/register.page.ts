import type { Locator, Page } from '@playwright/test';

export const REGISTER_FIELDS = [
  'first-name',
  'last-name',
  'dob',
  'country',
  'postal_code',
  'house_number',
  'street',
  'city',
  'state',
  'phone',
  'email',
  'password',
] as const;

export class RegisterPage {
  readonly submit: Locator;

  constructor(readonly page: Page) {
    this.submit = page.getByTestId('register-submit');
  }

  async goto() {
    await this.page.goto('/auth/register');
  }

  field(name: (typeof REGISTER_FIELDS)[number]) {
    return this.page.getByTestId(name);
  }

  error(name: (typeof REGISTER_FIELDS)[number]) {
    return this.page.getByTestId(`${name}-error`);
  }
}
