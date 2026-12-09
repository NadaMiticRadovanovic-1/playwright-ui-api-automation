import { test, expect } from '../../src/fixtures';
import { formatPrice } from '../../src/data/money';
import { ORDER_POSTCODE } from '../../src/data/order';
import { pickInStock } from '../../src/data/products';

/** State is prepared through the API in milliseconds; the browser only checks what the user sees. */
test.describe('API setup, UI verdict', () => {
  test('cart filled through the API is shown in the browser', async ({ page, api, guestCart, cartPage, header }) => {
    const products = pickInStock((await api.products()).data, 3);
    for (const [i, product] of products.entries()) await api.addToCart(guestCart, product.id, i + 1);
    await page.addInitScript(
      ({ cartId, quantity }) => {
        window.sessionStorage.setItem('cart_id', cartId);
        window.sessionStorage.setItem('cart_quantity', String(quantity));
      },
      { cartId: guestCart, quantity: 6 },
    );

    await cartPage.goto();

    await expect(cartPage.lines).toHaveCount(3);
    for (const [i, product] of products.entries()) {
      const line = cartPage.line(product.name);
      await expect(line.quantity).toHaveValue(String(i + 1));
      await expect(line.total).toHaveText(formatPrice(product.price * (i + 1)));
    }
    const total = products.reduce((sum, p, i) => sum + p.price * (i + 1), 0);
    await expect(cartPage.total).toHaveText(formatPrice(total));
    await expect(header.cartQuantity).toHaveText('6');
  });

  test('token from the API logs the browser straight in', async ({ loggedInPage, customer, accountPage, header }) => {
    await accountPage.goto();

    await expect(accountPage.title).toHaveText('My account');
    await expect(header.userMenu).toHaveText(`${customer.firstName} ${customer.lastName}`);
    await expect(loggedInPage).toHaveURL(/\/account$/);
  });
});

test.describe('UI action, API verdict', () => {
  test('order placed in the browser is stored with the right lines', async ({
    loggedInPage,
    api,
    customerApi,
    productPage,
    header,
    cartPage,
    checkoutPage,
  }) => {
    const [product] = pickInStock((await api.products()).data);
    await productPage.goto(product.id);
    await productPage.add(2);
    await expect(header.cartQuantity).toHaveText('2');
    await header.cart.click();
    await cartPage.proceed.click();
    await checkoutPage.proceedSignedIn.click();
    await checkoutPage.enterAddress({ ...ORDER_POSTCODE, houseNumber: '8' });
    await checkoutPage.pay('cash-on-delivery');
    await expect(checkoutPage.orderConfirmation).toBeVisible();
    const invoiceNumber = (await checkoutPage.orderConfirmation.textContent())!.match(/INV-\d+/)![0];

    const listed = (await customerApi.invoices()).data.find((i) => i.invoice_number === invoiceNumber);
    expect(listed, `invoice ${invoiceNumber} in the customer's orders`).toBeDefined();
    const invoice = await customerApi.invoice(listed!.id);
    expect(invoice.invoicelines).toEqual([expect.objectContaining({ product_id: product.id, quantity: 2, unit_price: product.price })]);
    expect(invoice.total).toBeCloseTo(product.price * 2, 2);
    await expect(loggedInPage).toHaveURL(/\/checkout$/);
  });
});
