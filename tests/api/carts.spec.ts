import { test, expect } from '../../src/fixtures';
import type { ToolshopApi } from '../../src/api/toolshop.api';
import type { Product } from '../../src/api/toolshop.schemas';
import { ONE_PER_CART, pickInStock } from '../../src/data/products';

const UNKNOWN_ID = '01AAAAAAAAAAAAAAAAAAAAAAAA';

async function inStockProducts(api: ToolshopApi, count: number) {
  return pickInStock((await api.products()).data, count);
}

test.describe('Cart lifecycle', () => {
  test('add, read, change quantity, remove a product', async ({ api, guestCart }) => {
    const [first, second] = await inStockProducts(api, 2);

    await api.addToCart(guestCart, first.id, 2);
    await api.addToCart(guestCart, second.id, 1);
    let cart = await api.cart(guestCart);
    expect(cart.cart_items).toHaveLength(2);
    expect(cart.cart_items).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ product_id: first.id, quantity: 2, product: expect.objectContaining({ price: first.price }) }),
        expect.objectContaining({ product_id: second.id, quantity: 1 }),
      ]),
    );

    await api.setQuantity(guestCart, first.id, 5);
    cart = await api.cart(guestCart);
    expect(cart.cart_items.find((i) => i.product_id === first.id)?.quantity).toBe(5);

    expect((await api.rawRemoveFromCart(guestCart, second.id)).status).toBe(204);
    cart = await api.cart(guestCart);
    expect(cart.cart_items.map((i) => i.product_id)).toEqual([first.id]);
  });

  test('adding the same product again adds up the quantity', async ({ api, guestCart }) => {
    const [product] = await inStockProducts(api, 1);

    await api.addToCart(guestCart, product.id, 1);
    await api.addToCart(guestCart, product.id, 2);

    const cart = await api.cart(guestCart);
    expect(cart.cart_items).toEqual([expect.objectContaining({ product_id: product.id, quantity: 3 })]);
  });

  test(`business rule: only one ${ONE_PER_CART} per cart`, async ({ api, guestCart }) => {
    const limited = (await api.searchProducts(ONE_PER_CART)).data.find((p) => p.name === ONE_PER_CART);
    test.skip(!limited, `${ONE_PER_CART} not in the shared catalogue right now`);

    const twoAtOnce = await api.rawAddToCart(guestCart, { product_id: limited!.id, quantity: 2 });
    expect(twoAtOnce.status).toBe(400);
    expect(twoAtOnce.body).toEqual({ message: `You can only have one ${ONE_PER_CART} in the cart.` });

    await api.addToCart(guestCart, limited!.id, 1);
    expect((await api.rawAddToCart(guestCart, { product_id: limited!.id, quantity: 1 })).status, 'second one').toBe(400);
    expect((await api.cart(guestCart)).cart_items).toEqual([expect.objectContaining({ product_id: limited!.id, quantity: 1 })]);
  });

  test('deleted cart is gone', async ({ api }) => {
    const cartId = await api.createCart();

    expect((await api.rawDeleteCart(cartId)).status).toBe(204);
    expect((await api.rawCart(cartId)).status).toBe(404);
  });
});

test.describe('Cart validation and negative cases', () => {
  for (const quantity of [0, -1]) {
    test(`quantity ${quantity} is rejected and nothing is added`, async ({ api, guestCart }) => {
      const [product] = await inStockProducts(api, 1);

      const res = await api.rawAddToCart(guestCart, { product_id: product.id, quantity });

      expect(res.status).toBe(422);
      expect(res.body).toMatchObject({ errors: { quantity: [expect.any(String)] } });
      expect((await api.cart(guestCart)).cart_items).toEqual([]);
    });
  }

  test('changing quantity to 0 is rejected', async ({ api, guestCart }) => {
    const [product] = await inStockProducts(api, 1);
    await api.addToCart(guestCart, product.id, 2);

    const res = await api.rawSetQuantity(guestCart, { product_id: product.id, quantity: 0 });

    expect(res.status).toBe(422);
    expect((await api.cart(guestCart)).cart_items[0].quantity).toBe(2);
  });

  test('unknown product is rejected', async ({ api, guestCart }) => {
    const res = await api.rawAddToCart(guestCart, { product_id: UNKNOWN_ID, quantity: 1 });

    expect(res.status).toBe(422);
    expect(res.body).toMatchObject({ errors: { product_id: [expect.any(String)] } });
  });

  test('missing fields are named in the error', async ({ api, guestCart }) => {
    const res = await api.rawAddToCart(guestCart, {});

    expect(res.status).toBe(422);
    expect(Object.keys((res.body as { errors: object }).errors).sort()).toEqual(['product_id', 'quantity']);
  });

  test('unknown cart returns 404 for read and add', async ({ api }) => {
    const [product] = await inStockProducts(api, 1);

    expect((await api.rawCart(UNKNOWN_ID)).status).toBe(404);
    expect((await api.rawAddToCart(UNKNOWN_ID, { product_id: product.id, quantity: 1 })).status).toBe(404);
  });

  test('out-of-stock product in a cart is recorded as a finding', async ({ api, guestCart }) => {
    let outOfStock: Product | undefined;
    for (let page = 1; !outOfStock && page <= 10; page++) {
      outOfStock = (await api.products({ page })).data.find((p) => !p.in_stock);
    }
    test.skip(!outOfStock, 'no out-of-stock product in the catalogue right now');

    const res = await api.rawAddToCart(guestCart, { product_id: outOfStock!.id, quantity: 1 });

    if (res.status === 200) {
      test.info().annotations.push({ type: 'finding', description: 'API adds an out-of-stock product to a cart (HTTP 200)' });
    }
    expect(res.status, 'request is answered, not crashed').toBeLessThan(500);
  });
});
