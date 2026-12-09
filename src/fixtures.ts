import { test as base, expect } from '@playwright/test';
import { TodoPage } from './pages/todo.page';
import { BookerApi } from './api/booker.api';

/**
 * Every page object and API client is created here, in ONE place.
 * A test lists what it needs as arguments; Playwright builds only those.
 */
type Fixtures = {
  todoPage: TodoPage;
  /** Unauthenticated client: public endpoints and negative auth tests. */
  bookerApi: BookerApi;
  /** Authenticated client (token cookie): update / patch / delete. */
  adminApi: BookerApi;
};

type WorkerFixtures = {
  /** One token per worker instead of logging in before every test. */
  adminToken: string;
};

export const test = base.extend<Fixtures, WorkerFixtures>({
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

  adminToken: [
    async ({ playwright }, use, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL;
      const ctx = await playwright.request.newContext({ baseURL });
      const token = await BookerApi.createToken(
        ctx,
        process.env.BOOKER_USER ?? 'admin',
        process.env.BOOKER_PASS ?? 'password123', // public demo credentials from the service docs
      );
      await ctx.dispose();
      await use(token);
    },
    { scope: 'worker' },
  ],

  bookerApi: async ({ request }, use) => {
    await use(new BookerApi(request));
  },

  adminApi: async ({ request, adminToken }, use) => {
    await use(new BookerApi(request, adminToken));
  },
});

export { expect };
