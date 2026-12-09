import { test, expect } from '../../src/fixtures';
import { pickInStock } from '../../src/data/products';

test.describe('Mobile @mobile', () => {
  test('menu opens from the toggle and navigates to a category', async ({ page, productsPage, header }) => {
    await productsPage.goto();
    await expect(header.mainMenu).toBeHidden();

    await header.mobileMenuToggle.tap();
    await header.mainMenu.getByRole('button', { name: 'Categories' }).tap();
    await page.getByTestId('nav-hand-tools').tap();

    await expect(page).toHaveURL(/\/category\/hand-tools$/);
    await expect(productsPage.names.first()).toBeVisible();
  });

  test('product is added to the cart with a tap', async ({ api, productPage, header }) => {
    const [product] = pickInStock((await api.products()).data);
    await productPage.goto(product.id);

    await productPage.addToCart.tap();

    await expect(header.cartQuantity).toHaveText('1');
  });

  test('product list fits the phone width with no horizontal scroll', async ({ page, productsPage }) => {
    await productsPage.goto();
    await expect(productsPage.names.first()).toBeVisible();

    const [scrollWidth, innerWidth] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);

    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
    expect(innerWidth, 'rendered at phone width, not a zoomed-out desktop page').toBeLessThan(500);
  });
});
