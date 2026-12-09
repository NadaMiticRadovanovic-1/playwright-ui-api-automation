import { test, expect } from '../../src/fixtures';

test.describe('TodoMVC – core flows', () => {
  test('add items: list, counter and persisted state agree', async ({ todoPage: t }) => {
    await t.add('QA buy milk', 'QA pay the bill');

    await expect(t.titles).toHaveText(['QA buy milk', 'QA pay the bill']);
    await expect(t.counter).toHaveText('2 items left');
    // Verdict beyond the screen: what the app actually stored.
    expect(await t.storedTodos()).toEqual([
      expect.objectContaining({ title: 'QA buy milk', completed: false }),
      expect.objectContaining({ title: 'QA pay the bill', completed: false }),
    ]);
  });

  test('complete an item: counter and filters update', async ({ page, todoPage: t }) => {
    await t.add('QA buy milk', 'QA pay the bill');
    await t.toggle('QA buy milk');

    await expect(t.counter).toHaveText('1 item left');
    await t.filter('Completed').click();
    await expect(page).toHaveURL(/#\/completed$/);
    await expect(t.titles).toHaveText(['QA buy milk']);
    await t.filter('Active').click();
    await expect(t.titles).toHaveText(['QA pay the bill']);
  });

  test('edit an item by double click', async ({ todoPage: t }) => {
    await t.add('QA typo itme');
    await t.edit('QA typo itme', 'QA typo item');

    await expect(t.titles).toHaveText(['QA typo item']);
  });

  test('delete an item', async ({ todoPage: t }) => {
    await t.add('QA keep', 'QA remove');
    await t.remove('QA remove');

    await expect(t.titles).toHaveText(['QA keep']);
    await expect(t.counter).toHaveText('1 item left');
  });

  test('clear completed removes only completed items', async ({ todoPage: t }) => {
    await t.add('QA done', 'QA open');
    await t.toggle('QA done');
    await t.clearCompleted.click();

    await expect(t.titles).toHaveText(['QA open']);
    await expect(t.clearCompleted).toBeHidden();
  });

  test('items survive a page reload', async ({ page, todoPage: t }) => {
    await t.add('QA persistent');
    await t.toggle('QA persistent');
    await page.reload();

    await expect(t.titles).toHaveText(['QA persistent']);
    await expect(t.item('QA persistent').getByRole('checkbox')).toBeChecked();
  });
});

test.describe('TodoMVC – negative and edge cases', () => {
  test('empty or whitespace-only input is not added', async ({ todoPage: t }) => {
    await t.newTodo.fill('   ');
    await t.newTodo.press('Enter');

    await expect(t.items).toHaveCount(0);
    expect(await t.storedTodos()).toHaveLength(0);
  });

  test('leading and trailing spaces are trimmed', async ({ todoPage: t }) => {
    await t.newTodo.fill('   QA trimmed   ');
    await t.newTodo.press('Enter');

    await expect(t.titles).toHaveText(['QA trimmed']);
  });

  test('special characters are shown as text, not executed', async ({ page, todoPage: t }) => {
    const payload = '<img src=x onerror="window.__xss=1">QA';
    await t.newTodo.fill(payload);
    await t.newTodo.press('Enter');

    await expect(t.titles).toHaveText([payload]);
    expect(await page.evaluate(() => (window as any).__xss), 'no script executed').toBeUndefined();
  });

  test('"mark all" completes and then re-opens every item', async ({ todoPage: t }) => {
    await t.add('QA one', 'QA two', 'QA three');
    await t.toggleAll.check();
    await expect(t.counter).toHaveText('0 items left');

    await t.toggleAll.uncheck();
    await expect(t.counter).toHaveText('3 items left');
  });

  test.describe('German browser locale', () => {
    test.use({ locale: 'de-DE' });

    test('app works with a different browser language', async ({ todoPage: t }) => {
      await t.add('QA Milch');
      await expect(t.items).toHaveCount(1);
    });
  });
});

test.describe('TodoMVC – mobile', () => {
  test('no horizontal scroll on a phone viewport @mobile', async ({ page, todoPage: t }) => {
    await t.add('QA a rather long todo title that should wrap instead of overflowing the screen');
    const [scrollWidth, innerWidth] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);

    expect(scrollWidth).toBeLessThanOrEqual(innerWidth);
  });

  test('add and complete with touch @mobile', async ({ todoPage: t }) => {
    await t.add('QA tap');
    await t.item('QA tap').getByRole('checkbox').tap();

    await expect(t.counter).toHaveText('0 items left');
  });
});
