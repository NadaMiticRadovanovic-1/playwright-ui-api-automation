import { test, expect } from '../../src/fixtures';
import { ToolshopApi } from '../../src/api/toolshop.api';
import { UserSchema } from '../../src/api/toolshop.schemas';
import { buildUser } from '../../src/data/user';

test.describe('Register', () => {
  test('new user is created and the password is never returned', async ({ api }) => {
    const user = buildUser();

    const res = await api.rawRegister(user);

    expect(res.status).toBe(201);
    expect(UserSchema.parse(res.body)).toMatchObject({ email: user.email, first_name: user.first_name, last_name: user.last_name });
    expect(res.body, 'no password in the response').not.toHaveProperty('password');
  });

  test('email that is already registered is rejected', async ({ api, customer }) => {
    const res = await api.rawRegister(buildUser({ email: customer.email }));

    expect(res.status).toBe(409);
    expect(res.body).toHaveProperty('email');
  });

  test('missing required fields are named in the error', async ({ api }) => {
    const res = await api.rawRegister({});

    expect(res.status).toBe(422);
    expect(Object.keys(res.body as object)).toEqual(expect.arrayContaining(['first_name', 'last_name', 'email', 'password']));
  });

  test('weak password is rejected with every broken rule listed', async ({ api }) => {
    const res = await api.rawRegister(buildUser({ password: 'abc' }));

    expect(res.status).toBe(422);
    expect((res.body as { password: string[] }).password.length).toBeGreaterThanOrEqual(4);
  });

  test('invalid email format is rejected', async ({ api }) => {
    test.fail(true, 'Known defect: the API registers "not-an-email" as an email address (HTTP 201)');

    const res = await api.rawRegister(buildUser({ email: `qa-invalid-email-${Date.now()}` }));

    expect(res.status).toBe(422);
  });
});

test.describe('Login and session', () => {
  test('valid credentials return a token that works', async ({ toolshopRequest, customer }) => {
    const token = await ToolshopApi.login(toolshopRequest, customer.email, customer.password); // schema-validated

    const me = await new ToolshopApi(toolshopRequest, token).me();
    expect(me).toMatchObject({ id: customer.id, email: customer.email });
  });

  test('wrong password returns 401 and no token', async ({ api, toolshopRequest }) => {
    const throwaway = buildUser();
    await ToolshopApi.register(toolshopRequest, throwaway);

    const res = await api.rawLogin(throwaway.email, `${throwaway.password}-wrong`);

    expect(res.status).toBe(401);
    expect(res.body).not.toHaveProperty('access_token');
  });

  test('profile needs a valid token', async ({ api }) => {
    expect((await api.rawMe()).status, 'no token').toBe(401);
    expect((await api.rawMe({ Authorization: 'Bearer not.a.token' })).status, 'fake token').toBe(401);
  });

  test('profile with a token returns our own user', async ({ customerApi, customer }) => {
    expect(await customerApi.me()).toMatchObject({
      id: customer.id,
      email: customer.email,
      first_name: customer.firstName,
      last_name: customer.lastName,
    });
  });
});
