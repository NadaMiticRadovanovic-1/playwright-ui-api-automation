import { test, expect } from '../../src/fixtures';
import { parsePrice } from '../../src/data/money';

const trimmed = (texts: string[]) => texts.map((t) => t.trim());

test.describe('Catalogue: search', () => {
  test('results match the term and the count agrees with the API', async ({ productsPage, api }) => {
    const term = 'pliers';
    const expected = await api.searchProducts(term);
    await productsPage.goto();

    await productsPage.search(term);

    await expect(productsPage.searchCaption).toHaveText(`Searched for: ${term}`);
    await expect(productsPage.resultCount).toContainText(`${expected.total} products found for '${term}'`);
    await expect(productsPage.names).toHaveCount(expected.data.length);
    for (const name of await productsPage.names.all()) await expect(name).toContainText(term, { ignoreCase: true });
  });

  test('a term with no match shows the no-results message', async ({ productsPage }) => {
    await productsPage.goto();

    await productsPage.search('zzqqxx-no-such-product');

    await expect(productsPage.noResults).toBeVisible();
    await expect(productsPage.names).toHaveCount(0);
  });

  test('HTML in the search term is shown as text, not executed', async ({ page, productsPage }) => {
    const payload = '<img src=x onerror="window.__xss=1">';
    await productsPage.goto();

    await productsPage.search(payload);

    await expect(productsPage.searchCaption).toHaveText(`Searched for: ${payload}`);
    expect(await page.evaluate(() => (window as { __xss?: number }).__xss), 'no script executed').toBeUndefined();
  });
});

test.describe('Catalogue: filter, sort and pages', () => {
  test('category filter shows the same products as the API', async ({ productsPage, api }) => {
    const hammer = (await api.categories()).flatMap((c) => c.sub_categories).find((c) => c.name === 'Hammer');
    test.skip(!hammer, 'category "Hammer" not present in the shared catalogue right now');
    const expected = (await api.products({ by_category: hammer!.id })).data.map((p) => p.name);
    await productsPage.goto();

    await productsPage.filterByCategory('Hammer');

    await expect.poll(async () => trimmed(await productsPage.names.allTextContents()).sort()).toEqual([...expected].sort());
  });

  test('sort by price low to high matches the API order', async ({ productsPage, api }) => {
    const expected = (await api.products({ sort: 'price,asc' })).data.map((p) => p.price);
    await productsPage.goto();

    await productsPage.sortBy('Price (Low - High)');

    await expect.poll(async () => (await productsPage.prices.allTextContents()).map(parsePrice)).toEqual(expected);
  });

  test('sort by name A to Z matches the API order', async ({ productsPage, api }) => {
    const expected = (await api.products({ sort: 'name,asc' })).data.map((p) => p.name);
    await productsPage.goto();

    await productsPage.sortBy('Name (A - Z)');

    await expect.poll(async () => trimmed(await productsPage.names.allTextContents())).toEqual(expected);
  });

  test('next page shows the second page of products', async ({ productsPage, api }) => {
    const expected = (await api.products({ page: 2 })).data.map((p) => p.name);
    await productsPage.goto();
    await expect(productsPage.names.first()).toBeVisible();

    await productsPage.goToNextPage();

    await expect.poll(async () => trimmed(await productsPage.names.allTextContents())).toEqual(expected);
  });
});

test.describe('Product details', () => {
  test('details page shows the name and price from the product card', async ({ productsPage, productPage }) => {
    await productsPage.goto();
    const card = productsPage.cards.first();
    const name = (await card.getByTestId('product-name').textContent())!.trim();
    const price = (await card.getByTestId('product-price').textContent())!.trim();

    await card.click();

    await expect(productPage.name).toHaveText(name);
    await expect(productPage.price).toHaveText(price.replace('$', ''));
  });
});
