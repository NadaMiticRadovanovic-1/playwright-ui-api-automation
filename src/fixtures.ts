import { test as base, expect, type APIRequestContext, type Page } from '@playwright/test';
import { ToolshopApi } from './api/toolshop.api';
import { AccountPage } from './pages/account.page';
import { CartPage } from './pages/cart.page';
import { CheckoutPage } from './pages/checkout.page';
import { ContactPage } from './pages/contact.page';
import { Header } from './pages/header.component';
import { LoginPage } from './pages/login.page';
import { ProductPage } from './pages/product.page';
import { ProductsPage } from './pages/products.page';
import { RegisterPage } from './pages/register.page';
import { buildUser } from './data/user';

/**
 * Every page object and API client is created here, in ONE place.
 * A test lists what it needs as arguments; Playwright builds only those.
 */
type Customer = { id: string; email: string; password: string; firstName: string; lastName: string };

type Fixtures = {
  header: Header;
  productsPage: ProductsPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  loginPage: LoginPage;
  accountPage: AccountPage;
  registerPage: RegisterPage;
  contactPage: ContactPage;
  /** Request context pointed at the Toolshop API, whatever the project's baseURL is. */
  toolshopRequest: APIRequestContext;
  /** Toolshop client without a token. */
  api: ToolshopApi;
  /** Fresh login token for this worker's customer, one per test. */
  customerToken: string;
  /** Toolshop client logged in as this worker's customer. */
  customerApi: ToolshopApi;
  /** Browser page that starts logged in as this worker's customer, with the token put in place through the API. */
  loggedInPage: Page;
  /** Id of an empty guest cart created through the API, deleted after the test. */
  guestCart: string;
};

type WorkerFixtures = {
  /** Toolshop API base URL; set `use: { apiURL }` in the config to point at another environment. */
  apiURL: string;
  /** A customer registered once per worker, so tests never share or lock the public demo accounts. */
  customer: Customer;
};

const jsonHeaders = { Accept: 'application/json' };

export const test = base.extend<Fixtures, WorkerFixtures>({
  header: async ({ page }, use) => use(new Header(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  accountPage: async ({ page }, use) => use(new AccountPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),

  apiURL: ['https://api.practicesoftwaretesting.com', { option: true, scope: 'worker' }],

  customer: [
    async ({ playwright, apiURL }, use) => {
      const ctx = await playwright.request.newContext({ baseURL: apiURL, extraHTTPHeaders: jsonHeaders });
      const user = buildUser();
      const { id } = await ToolshopApi.register(ctx, user);
      await ctx.dispose();
      await use({ id, email: user.email, password: user.password, firstName: user.first_name, lastName: user.last_name });
    },
    { scope: 'worker' },
  ],

  toolshopRequest: async ({ playwright, apiURL }, use) => {
    const ctx = await playwright.request.newContext({ baseURL: apiURL, extraHTTPHeaders: jsonHeaders });
    await use(ctx);
    await ctx.dispose();
  },

  api: async ({ toolshopRequest }, use) => {
    await use(new ToolshopApi(toolshopRequest));
  },

  customerToken: async ({ toolshopRequest, customer }, use) => {
    await use(await ToolshopApi.login(toolshopRequest, customer.email, customer.password));
  },

  customerApi: async ({ toolshopRequest, customerToken }, use) => {
    await use(new ToolshopApi(toolshopRequest, customerToken));
  },

  loggedInPage: async ({ page, customerToken }, use) => {
    await page.addInitScript((token) => window.localStorage.setItem('auth-token', token), customerToken);
    await use(page);
  },

  guestCart: async ({ api }, use) => {
    const cartId = await api.createCart();
    await use(cartId);
    await api.rawDeleteCart(cartId);
  },
});

export { expect };
