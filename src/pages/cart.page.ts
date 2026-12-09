import type { Locator, Page } from '@playwright/test';

/** Checkout step 1: cart lines, quantities and total. */
export class CartPage {
  readonly lines: Locator;
  readonly total: Locator;
  readonly empty: Locator;
  readonly proceed: Locator;

  constructor(readonly page: Page) {
    this.lines = page.getByRole('row').filter({ has: page.getByTestId('product-title') });
    this.total = page.getByTestId('cart-total');
    this.empty = page.getByText('The cart is empty. Nothing to display.');
    this.proceed = page.getByTestId('proceed-1');
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  line(productName: string) {
    const exactName = new RegExp(`^\\s*${productName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
    const row = this.lines.filter({ has: this.page.getByTestId('product-title').filter({ hasText: exactName }) });
    return {
      row,
      quantity: row.getByTestId('product-quantity'),
      price: row.getByTestId('product-price'),
      total: row.getByTestId('line-price'),
      remove: row.locator('.btn-danger'),
    };
  }

  async setQuantity(productName: string, quantity: number) {
    const { quantity: input } = this.line(productName);
    const updated = this.page.waitForResponse((r) => r.url().includes('/product/quantity') && r.ok());
    await input.fill(String(quantity));
    await input.press('Tab');
    await updated;
  }
}
