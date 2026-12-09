import type { Locator, Page } from '@playwright/test';

export type SortOption = 'Name (A - Z)' | 'Name (Z - A)' | 'Price (High - Low)' | 'Price (Low - High)';

/** Home page: product grid with search, sort, filters and pagination. */
export class ProductsPage {
  readonly cards: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly searchCaption: Locator;
  readonly resultCount: Locator;
  readonly noResults: Locator;
  readonly sort: Locator;
  readonly nextPage: Locator;

  constructor(readonly page: Page) {
    this.names = page.getByTestId('product-name');
    this.cards = page.getByRole('link').filter({ has: this.names });
    this.prices = page.getByTestId('product-price');
    this.searchInput = page.getByTestId('search-query');
    this.searchSubmit = page.getByTestId('search-submit');
    this.searchCaption = page.getByTestId('search-caption');
    this.resultCount = page.getByTestId('search-result-count');
    this.noResults = page.getByTestId('no-results');
    this.sort = page.getByTestId('sort');
    this.nextPage = page.getByRole('button', { name: 'Next' });
  }

  async goto() {
    await this.page.goto('/');
  }

  card(name: string) {
    return this.cards.filter({ has: this.page.getByRole('heading', { name, exact: true }) });
  }

  categoryFilter(name: string) {
    return this.page.getByRole('checkbox', { name, exact: true });
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await this.waitForProducts(() => this.searchSubmit.click());
  }

  async sortBy(option: SortOption) {
    await this.waitForProducts(() => this.sort.selectOption({ label: option }));
  }

  async filterByCategory(name: string) {
    await this.waitForProducts(() => this.categoryFilter(name).check());
  }

  async goToNextPage() {
    await this.waitForProducts(() => this.nextPage.click());
  }

  private async waitForProducts(action: () => Promise<unknown>) {
    const response = this.page.waitForResponse((r) => /\/products(\/search)?$/.test(new URL(r.url()).pathname) && r.ok());
    await action();
    await response;
  }
}
