import type { Locator, Page } from '@playwright/test';

/** Product details page. */
export class ProductPage {
  readonly name: Locator;
  readonly price: Locator;
  readonly quantity: Locator;
  readonly increaseQuantity: Locator;
  readonly addToCart: Locator;
  readonly outOfStock: Locator;

  constructor(readonly page: Page) {
    this.name = page.getByTestId('product-name');
    this.price = page.getByTestId('unit-price');
    this.quantity = page.getByTestId('quantity');
    this.increaseQuantity = page.getByTestId('increase-quantity');
    this.addToCart = page.getByTestId('add-to-cart');
    this.outOfStock = page.getByTestId('out-of-stock');
  }

  async goto(productId: string) {
    await this.page.goto(`/product/${productId}`);
  }

  async add(quantity = 1) {
    await this.quantity.fill(String(quantity));
    await this.addToCart.click();
  }
}
