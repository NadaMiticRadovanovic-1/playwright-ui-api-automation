import { test, expect } from '../../src/fixtures';
import { buildBooking } from '../../src/data/booking';

/**
 * Restful Booker is a shared public service: every booking we create carries a QA prefix
 * and is deleted after the test, so we never leave our data behind.
 */
const created: number[] = [];

test.afterEach(async ({ adminApi }) => {
  while (created.length) {
    const id = created.pop()!;
    await adminApi.rawDelete(id); // best effort: the test may already have deleted it
  }
});

test.describe('Health and auth', () => {
  test('service is up', async ({ bookerApi }) => {
    const res = await bookerApi.rawPing();
    expect(res.status).toBe(201); // documented behaviour of this service
  });

  test('valid credentials return a token', async ({ adminToken }) => {
    expect(adminToken).toMatch(/^\w+$/);
  });

  test('invalid credentials do not return a token', async ({ bookerApi }) => {
    const res = await bookerApi.rawAuth('admin', 'wrong-password');

    expect(res.body, 'no token for bad credentials').not.toHaveProperty('token');
    expect(res.body).toEqual({ reason: 'Bad credentials' });
    // Known finding: the service answers 200 instead of 401 for bad credentials.
    test.info().annotations.push({ type: 'finding', description: `Bad credentials return HTTP ${res.status} (expected 401)` });
  });
});

test.describe('Booking CRUD', () => {
  test('create: response matches the schema and echoes the input', async ({ bookerApi }) => {
    const input = buildBooking();
    const { bookingid, booking } = await bookerApi.create(input); // schema-validated inside the client
    created.push(bookingid);

    expect(booking).toEqual(input);
  });

  test('read: created booking is returned by id', async ({ bookerApi }) => {
    const input = buildBooking({ additionalneeds: 'Late checkout' });
    const { bookingid } = await bookerApi.create(input);
    created.push(bookingid);

    expect(await bookerApi.get(bookingid)).toEqual(input);
  });

  test('search: booking is found by first and last name', async ({ bookerApi }) => {
    const input = buildBooking();
    const { bookingid } = await bookerApi.create(input);
    created.push(bookingid);

    const ids = await bookerApi.findIds({ firstname: input.firstname, lastname: input.lastname });
    expect(ids.map((b) => b.bookingid)).toContain(bookingid);
  });

  test('update (PUT) with token replaces the booking', async ({ bookerApi, adminApi }) => {
    const { bookingid } = await bookerApi.create(buildBooking());
    created.push(bookingid);
    const changed = buildBooking({ totalprice: 999, depositpaid: false });

    await adminApi.update(bookingid, changed);

    // Verdict from a fresh read, not from the update response.
    expect(await bookerApi.get(bookingid)).toEqual(changed);
  });

  test('partial update (PATCH) changes only the sent fields', async ({ bookerApi, adminApi }) => {
    const input = buildBooking();
    const { bookingid } = await bookerApi.create(input);
    created.push(bookingid);

    await adminApi.patch(bookingid, { totalprice: 42 });

    expect(await bookerApi.get(bookingid)).toEqual({ ...input, totalprice: 42 });
  });

  test('delete with token removes the booking', async ({ bookerApi, adminApi }) => {
    const { bookingid } = await bookerApi.create(buildBooking());

    const del = await adminApi.rawDelete(bookingid);
    expect(del.status).toBe(201); // this service answers 201 on delete

    expect((await bookerApi.rawGet(bookingid)).status).toBe(404);
  });
});

test.describe('Authorization and negative cases', () => {
  test('update without a token is forbidden and changes nothing', async ({ bookerApi }) => {
    const input = buildBooking();
    const { bookingid } = await bookerApi.create(input);
    created.push(bookingid);

    const res = await bookerApi.rawUpdate(bookingid, buildBooking({ totalprice: 1 }));

    expect(res.status).toBe(403);
    expect(await bookerApi.get(bookingid), 'server: booking unchanged').toEqual(input);
  });

  test('delete with an invalid token is forbidden and the booking still exists', async ({ bookerApi }) => {
    const { bookingid } = await bookerApi.create(buildBooking());
    created.push(bookingid);

    const res = await bookerApi.rawDelete(bookingid, { Cookie: 'token=not-a-real-token' });

    expect(res.status).toBe(403);
    expect((await bookerApi.rawGet(bookingid)).status).toBe(200);
  });

  test('unknown id returns 404', async ({ bookerApi }) => {
    expect((await bookerApi.rawGet(999_999_999)).status).toBe(404);
  });

  test('booking with missing required fields is rejected', async ({ bookerApi }) => {
    const { firstname, ...withoutFirstname } = buildBooking();
    const res = await bookerApi.rawCreate(withoutFirstname);

    expect(res.status, 'invalid booking must not be created').toBeGreaterThanOrEqual(400);
    if (res.status >= 500) {
      // Known finding: validation errors surface as a server error instead of 400 Bad Request.
      test.info().annotations.push({ type: 'finding', description: `Missing firstname returns HTTP ${res.status} (expected 400)` });
    }
  });
});
