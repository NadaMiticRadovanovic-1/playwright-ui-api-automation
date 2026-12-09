import { test, expect } from '../../src/fixtures';
import { REGISTER_FIELDS } from '../../src/pages/register.page';
import { CONTACT_FIELDS } from '../../src/pages/contact.page';

test.describe('Register form validation', () => {
  test('empty form shows an error for every required field', async ({ registerPage }) => {
    await registerPage.goto();

    await registerPage.submit.click();

    for (const field of REGISTER_FIELDS) await expect(registerPage.error(field), field).toBeVisible();
  });

  test('invalid email and short password are rejected in the form', async ({ registerPage }) => {
    await registerPage.goto();
    await registerPage.field('email').fill('not-an-email');
    await registerPage.field('password').fill('abc');

    await registerPage.submit.click();

    await expect(registerPage.error('email')).toHaveText('Email format is invalid');
    await expect(registerPage.error('password')).toContainText('Password must be minimal');
    const passwordRule = await registerPage.error('password').textContent();
    if (passwordRule?.includes('minimal 6')) {
      test.info().annotations.push({ type: 'finding', description: 'Register form asks for 6+ characters; the API requires 8+ with upper, lower, number and symbol' });
    }
  });
});

test.describe('Contact form validation', () => {
  test('empty form shows an error for every required field', async ({ contactPage }) => {
    await contactPage.goto();

    await contactPage.submit.click();

    for (const field of CONTACT_FIELDS) await expect(contactPage.error(field), field).toBeVisible();
  });

  test('invalid email and a message under 50 characters are rejected', async ({ contactPage }) => {
    await contactPage.goto();
    await contactPage.field('email').fill('not-an-email');
    await contactPage.field('message').fill('Too short.');

    await contactPage.submit.click();

    await expect(contactPage.error('email')).toHaveText('Email format is invalid');
    await expect(contactPage.error('message')).toHaveText('Message must be minimal 50 characters');
  });
});
