import { test, expect } from '../../src/fixtures';

/** Every endpoint the client uses, as published in the API's own OpenAPI spec. */
const USED_ENDPOINTS: [method: string, path: string][] = [
  ['post', '/users/register'],
  ['post', '/users/login'],
  ['get', '/users/me'],
  ['get', '/products'],
  ['get', '/products/{productId}'],
  ['get', '/products/search'],
  ['get', '/categories/tree'],
  ['post', '/carts'],
  ['post', '/carts/{id}'],
  ['get', '/carts/{cartId}'],
  ['delete', '/carts/{cartId}'],
  ['put', '/carts/{cartId}/product/quantity'],
  ['delete', '/carts/{cartId}/product/{productId}'],
  ['get', '/postcode-lookup'],
  ['post', '/invoices/guest'],
  ['post', '/messages'],
];

test('every endpoint the client uses is still in the published OpenAPI spec', async ({ toolshopRequest }) => {
  const res = await toolshopRequest.get('/docs?api-docs.json');
  expect(res.ok()).toBe(true);
  const spec = (await res.json()) as { paths: Record<string, Record<string, unknown>> };

  const missing = USED_ENDPOINTS.filter(([method, path]) => !spec.paths[path]?.[method]).map(([m, p]) => `${m.toUpperCase()} ${p}`);

  expect(missing, 'endpoints removed or renamed in the spec').toEqual([]);
});
