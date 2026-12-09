import { test, expect } from '../../src/fixtures';

test.describe('Toolshop foundation smoke', () => {
  test('product list matches the schema', async ({ api }) => {
    const page = await api.products(); // schema-validated inside the client

    expect(page.data.length).toBeGreaterThan(0);
    expect(page.total).toBeGreaterThanOrEqual(page.data.length);
  });

  test('worker customer is registered and logged in', async ({ customer, customerApi }) => {
    const me = await customerApi.me();

    expect(me).toMatchObject({ id: customer.id, email: customer.email, first_name: customer.firstName });
  });

  test('guest cart is created empty and accepts a product', async ({ api, guestCart }) => {
    const { data } = await api.products();
    const product = data.find((p) => p.in_stock)!;

    expect((await api.cart(guestCart)).cart_items).toEqual([]);
    await api.addToCart(guestCart, product.id, 2);

    const cart = await api.cart(guestCart);
    expect(cart.cart_items).toEqual([expect.objectContaining({ product_id: product.id, quantity: 2 })]);
  });
});
