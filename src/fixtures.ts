import { test as base, expect, type APIRequestContext } from '@playwright/test';
import { TodoPage } from './pages/todo.page';
import { ToolshopApi } from './api/toolshop.api';
import { buildUser } from './data/user';

/**
 * Every page object and API client is created here, in ONE place.
 * A test lists what it needs as arguments; Playwright builds only those.
 */
type Customer = { id: string; email: string; password: string; firstName: string; lastName: string };

type Fixtures = {
  todoPage: TodoPage;
  /** Request context pointed at the Toolshop API, whatever the project's baseURL is. */
  toolshopRequest: APIRequestContext;
  /** Toolshop client without a token. */
  api: ToolshopApi;
  /** Fresh login token for this worker's customer, one per test. */
  customerToken: string;
  /** Toolshop client logged in as this worker's customer. */
  customerApi: ToolshopApi;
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

  guestCart: async ({ api }, use) => {
    const cartId = await api.createCart();
    await use(cartId);
    await api.rawDeleteCart(cartId);
  },

  todoPage: async ({ page, isMobile }, use) => {
    if (isMobile) {
      await page.addInitScript(() => {
        document.addEventListener('DOMContentLoaded', () => {
          if (document.querySelector('meta[name="viewport"]')) return;
          const meta = document.createElement('meta');
          meta.name = 'viewport';
          meta.content = 'width=device-width, initial-scale=1';
          document.head.append(meta);
        });
      });
    }
    const todoPage = new TodoPage(page);
    await todoPage.goto();
    await use(todoPage);
  },
});

export { expect };
