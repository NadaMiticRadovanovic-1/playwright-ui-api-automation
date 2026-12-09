import { test, expect } from '../../src/fixtures';
import { ORDER_POSTCODE } from '../../src/data/order';
import { pickInStock } from '../../src/data/products';
import { runTag } from '../../src/data/run-tag';

test.describe('Checkout', () => {
  test('guest places an order end to end', async ({ api, productPage, header, cartPage, checkoutPage }) => {
    const [product] = pickInStock((await api.products()).data);
    const tag = runTag();
    await productPage.goto(product.id);
    await productPage.add(1);
    await expect(header.cartQuantity).toHaveText('1');
    await header.cart.click();
    await cartPage.proceed.click();

    await checkoutPage.continueAsGuest({ email: `qa+${tag.toLowerCase()}@example.com`, firstName: 'QA', lastName: tag });
    await checkoutPage.enterAddress({ ...ORDER_POSTCODE, houseNumber: '8' });

    const expected = await api.postcodeLookup(ORDER_POSTCODE.country, ORDER_POSTCODE.postcode);
    await expect(checkoutPage.city, 'city filled in from the postcode').toHaveValue(expected.city);
    await expect(checkoutPage.state).toHaveValue(expected.state);

    await checkoutPage.pay('cash-on-delivery');

    await expect(checkoutPage.orderConfirmation).toBeVisible();
  });

  test('checkout cannot continue as guest without details', async ({ api, productPage, header, cartPage, checkoutPage }) => {
    const [product] = pickInStock((await api.products()).data);
    await productPage.goto(product.id);
    await productPage.add(1);
    await expect(header.cartQuantity).toHaveText('1');
    await header.cart.click();
    await cartPage.proceed.click();
    await checkoutPage.guestTab.click();

    await checkoutPage.guestSubmit.click();

    await expect(checkoutPage.page.getByTestId('guest-email-error')).toBeVisible();
    await expect(checkoutPage.proceedAsGuest).toBeHidden();
  });
});
