import { test, expect } from '../../src/fixtures';
import { formatPrice } from '../../src/data/money';
import { pickInStock } from '../../src/data/products';

test.describe('Cart', () => {
  test('adding a product updates the badge, line and total', async ({ api, productPage, header, cartPage }) => {
    const [product] = pickInStock((await api.products()).data);
    await productPage.goto(product.id);

    await productPage.add(2);

    await expect(header.cartQuantity).toHaveText('2');
    await header.cart.click();
    const line = cartPage.line(product.name);
    await expect(line.quantity).toHaveValue('2');
    await expect(line.price).toHaveText(formatPrice(product.price));
    await expect(line.total).toHaveText(formatPrice(product.price * 2));
    await expect(cartPage.total).toHaveText(formatPrice(product.price * 2));
  });

  test('changing the quantity recalculates the line and the total', async ({ api, productPage, header, cartPage }) => {
    const [product] = pickInStock((await api.products()).data);
    await productPage.goto(product.id);
    await productPage.add(1);
    await expect(header.cartQuantity).toHaveText('1');
    await cartPage.goto();

    await cartPage.setQuantity(product.name, 3);

    await expect(cartPage.line(product.name).total).toHaveText(formatPrice(product.price * 3));
    await expect(cartPage.total).toHaveText(formatPrice(product.price * 3));
    await expect(header.cartQuantity).toHaveText('3');
  });

  test('removing the only product empties the cart', async ({ api, productPage, header, cartPage }) => {
    const [product] = pickInStock((await api.products()).data);
    await productPage.goto(product.id);
    await productPage.add(1);
    await expect(header.cartQuantity).toHaveText('1');
    await cartPage.goto();

    await cartPage.line(product.name).remove.click();

    await expect(cartPage.empty).toBeVisible();
    await expect(cartPage.lines).toHaveCount(0);
    await expect(header.cartQuantity).toBeHidden();
  });

  test('out-of-stock product cannot be added (stock mocked)', async ({ page, api, productPage }) => {
    const [product] = pickInStock((await api.products()).data);
    await page.route(`**/products/${product.id}`, async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, json: { ...(await response.json()), in_stock: false } });
    });

    await productPage.goto(product.id);

    await expect(productPage.outOfStock).toBeVisible();
    await expect(productPage.addToCart).toBeDisabled();
  });
});
