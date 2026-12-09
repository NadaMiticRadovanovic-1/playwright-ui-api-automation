import { test, expect } from '../../src/fixtures';
import { buildGuestOrder, buildOrder, ORDER_POSTCODE } from '../../src/data/order';
import { pickInStock } from '../../src/data/products';

test.describe('Checkout', () => {
  test('guest order is billed to the address and totals the cart', async ({ api, guestCart }) => {
    const [first, second] = pickInStock((await api.products()).data, 2);
    await api.addToCart(guestCart, first.id, 2);
    await api.addToCart(guestCart, second.id, 1);
    const address = await api.postcodeLookup(ORDER_POSTCODE.country, ORDER_POSTCODE.postcode);

    const invoice = await api.guestOrder(buildGuestOrder(guestCart, address)); // schema-validated

    expect(invoice.total).toBeCloseTo(first.price * 2 + second.price, 2);
    expect(invoice).toMatchObject({ user_id: null, billing_city: address.city, billing_country: address.country });
  });

  test('customer order can be read back with its lines', async ({ api, customerApi, customer, guestCart }) => {
    const [first, second] = pickInStock((await api.products()).data, 2);
    await api.addToCart(guestCart, first.id, 2);
    await api.addToCart(guestCart, second.id, 1);
    const address = await api.postcodeLookup(ORDER_POSTCODE.country, ORDER_POSTCODE.postcode);

    const created = await customerApi.order(buildOrder(guestCart, address));

    // Verdict from a fresh read, not from the create response.
    const invoice = await customerApi.invoice(created.id);
    expect(invoice).toMatchObject({ id: created.id, user_id: customer.id, invoice_number: created.invoice_number });
    expect(invoice.invoicelines).toHaveLength(2);
    expect(invoice.invoicelines).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ product_id: first.id, quantity: 2, unit_price: first.price }),
        expect.objectContaining({ product_id: second.id, quantity: 1, unit_price: second.price }),
      ]),
    );
    expect(invoice.total).toBeCloseTo(first.price * 2 + second.price, 2);
  });

  test('city that does not match the postcode is rejected', async ({ api, guestCart }) => {
    const [product] = pickInStock((await api.products()).data);
    await api.addToCart(guestCart, product.id, 1);
    const address = await api.postcodeLookup(ORDER_POSTCODE.country, ORDER_POSTCODE.postcode);

    const res = await api.rawGuestOrder(buildGuestOrder(guestCart, { ...address, city: `${address.city} QA` }));

    expect(res.status).toBe(422);
    expect(res.body).toMatchObject({ errors: { billing_country: [expect.stringContaining('city')] } });
  });

  test('missing order fields are named in the error', async ({ api }) => {
    const res = await api.rawGuestOrder({});

    expect(res.status).toBe(422);
    expect(Object.keys((res.body as { errors: object }).errors)).toEqual(
      expect.arrayContaining(['cart_id', 'payment_method', 'billing_city', 'billing_country', 'guest_email']),
    );
  });
});
