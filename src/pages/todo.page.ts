import type { Locator, Page } from '@playwright/test';

/**
 * Page object for the public TodoMVC demo (https://demo.playwright.dev/todomvc).
 * Holds locators and repeated actions only. Assertions about the result live in the tests.
 */
export class TodoPage {
  readonly newTodo: Locator;
  readonly items: Locator;
  readonly titles: Locator;
  readonly counter: Locator;
  readonly toggleAll: Locator;
  readonly clearCompleted: Locator;

  constructor(readonly page: Page) {
    this.newTodo = page.getByPlaceholder('What needs to be done?');
    this.items = page.getByTestId('todo-item');
    this.titles = page.getByTestId('todo-title');
    this.counter = page.getByTestId('todo-count');
    this.toggleAll = page.getByLabel('Mark all as complete');
    this.clearCompleted = page.getByRole('button', { name: 'Clear completed' });
  }

  item(text: string) {
    return this.items.filter({ hasText: text });
  }

  filter(name: 'All' | 'Active' | 'Completed') {
    return this.page.getByRole('link', { name, exact: true });
  }

  async goto() {
    await this.page.goto('/todomvc/');
  }

  async add(...texts: string[]) {
    for (const text of texts) {
      await this.newTodo.fill(text);
      await this.newTodo.press('Enter');
    }
  }

  async toggle(text: string) {
    await this.item(text).getByRole('checkbox').check();
  }

  async edit(oldText: string, newText: string) {
    await this.item(oldText).dblclick();
    const editor = this.item(oldText).getByRole('textbox', { name: 'Edit' });
    await editor.fill(newText);
    await editor.press('Enter');
  }

  async remove(text: string) {
    const row = this.item(text);
    await row.hover();
    await row.getByRole('button', { name: 'Delete' }).click();
  }

  /** Reads what the app persisted, to verify state beyond the screen. */
  async storedTodos(): Promise<{ title: string; completed: boolean }[]> {
    return this.page.evaluate(() => JSON.parse(localStorage.getItem('react-todos') ?? '[]'));
  }
}
