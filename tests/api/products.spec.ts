import { test, expect } from '../../src/fixtures';

/**
 * The catalogue is shared with everyone using the public demo, so tests never hard-code
 * product names, prices or counts: they derive expectations from the API itself.
 */
test.describe('Products: list and pagination', () => {
  test('first page matches the schema and the page metadata adds up', async ({ api }) => {
    const page = await api.products(); // schema-validated inside the client

    expect(page.current_page).toBe(1);
    expect(page.data.length).toBeGreaterThan(0);
    expect(page.data.length).toBeLessThanOrEqual(page.per_page);
    expect(page.last_page).toBe(Math.ceil(page.total / page.per_page));
  });

  test('second page shows different products', async ({ api }) => {
    const first = await api.products({ page: 1 });
    const second = await api.products({ page: 2 });

    expect(second.current_page).toBe(2);
    const firstIds = first.data.map((p) => p.id);
    expect(second.data.map((p) => p.id).filter((id) => firstIds.includes(id))).toEqual([]);
  });

  test('sort by price ascending and descending', async ({ api }) => {
    const asc = (await api.products({ sort: 'price,asc' })).data.map((p) => p.price);
    const desc = (await api.products({ sort: 'price,desc' })).data.map((p) => p.price);

    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    expect(desc).toEqual([...desc].sort((a, b) => b - a));
  });
});

test.describe('Products: details, search and filters', () => {
  test('product details match the list entry', async ({ api }) => {
    const { data } = await api.products();
    const listed = data[0];

    const details = await api.product(listed.id);

    expect(details).toMatchObject({
      id: listed.id,
      name: listed.name,
      price: listed.price,
      brand: listed.brand,
      category: listed.category,
    });
  });

  test('unknown product id returns 404', async ({ api }) => {
    const res = await api.rawProduct('01AAAAAAAAAAAAAAAAAAAAAAAA');

    expect(res.status).toBe(404);
  });

  test('search returns only products whose name matches', async ({ api }) => {
    const term = 'pliers';
    const result = await api.searchProducts(term);

    expect(result.total).toBeGreaterThan(0);
    for (const product of result.data) expect(product.name.toLowerCase()).toContain(term);
  });

  test('search with no match returns an empty page, not an error', async ({ api }) => {
    const result = await api.searchProducts('zzqqxx-no-such-product');

    expect(result).toMatchObject({ total: 0, data: [], from: null, to: null });
  });

  test('filter by category returns only that category', async ({ api }) => {
    const { category } = (await api.products()).data[0];

    const result = await api.products({ by_category: category.id });

    expect(result.total).toBeGreaterThan(0);
    for (const product of result.data) expect(product.category.id).toBe(category.id);
  });

  test('filter by brand returns only that brand', async ({ api }) => {
    const { brand } = (await api.products()).data[0];

    const result = await api.products({ by_brand: brand.id });

    expect(result.total).toBeGreaterThan(0);
    for (const product of result.data) expect(product.brand.id).toBe(brand.id);
  });
});
