import type { APIResponse } from '@playwright/test';
import type { z } from 'zod';

/**
 * Shared response handling for every API client.
 * - `parse` THROWS on a non-2xx status and validates the body against a schema,
 *   so a test never starts from a bad state;
 * - `raw` NEVER throws and returns status + body, for tests that check a rejection.
 */
export type RawResponse = { status: number; body: unknown };

export async function parse<T>(res: APIResponse, schema: z.ZodType<T>, what: string): Promise<T> {
  const text = await res.text();
  if (!res.ok()) throw new Error(`${what}: ${res.status()} ${text.slice(0, 300)}`);
  const result = schema.safeParse(text ? JSON.parse(text) : {});
  if (!result.success) {
    throw new Error(`${what}: response does not match schema\n${JSON.stringify(result.error.issues, null, 2)}`);
  }
  return result.data;
}

export async function raw(res: APIResponse): Promise<RawResponse> {
  const text = await res.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    /* plain-text body, e.g. "Created" or "Forbidden" */
  }
  return { status: res.status(), body };
}
