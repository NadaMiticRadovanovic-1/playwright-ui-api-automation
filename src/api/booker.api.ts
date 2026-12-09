import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { z } from 'zod';
import {
  AuthResponseSchema,
  BookingIdListSchema,
  BookingSchema,
  CreateBookingResponseSchema,
  type Booking,
} from './schemas';

/**
 * API client for the public Restful Booker service (https://restful-booker.herokuapp.com).
 * Knows nothing about the UI.
 *
 * Two kinds of methods:
 * - setup/read helpers THROW on a non-2xx status and validate the body against a schema,
 *   so a test never starts from a bad state;
 * - `raw*` methods NEVER throw and return status + body, for tests that check a rejection.
 */
export type RawResponse = { status: number; body: unknown };

async function parse<T>(res: APIResponse, schema: z.ZodType<T>, what: string): Promise<T> {
  const text = await res.text();
  if (!res.ok()) throw new Error(`${what}: ${res.status()} ${text.slice(0, 300)}`);
  const result = schema.safeParse(text ? JSON.parse(text) : {});
  if (!result.success) {
    throw new Error(`${what}: response does not match schema\n${JSON.stringify(result.error.issues, null, 2)}`);
  }
  return result.data;
}

async function raw(res: APIResponse): Promise<RawResponse> {
  const text = await res.text();
  let body: unknown = text;
  try {
    body = text ? JSON.parse(text) : {};
  } catch {
    /* plain-text body, e.g. "Created" or "Forbidden" */
  }
  return { status: res.status(), body };
}

export class BookerApi {
  constructor(
    readonly ctx: APIRequestContext,
    private readonly token?: string,
  ) {}

  private get authHeaders(): Record<string, string> {
    return this.token ? { Cookie: `token=${this.token}` } : {};
  }

  // ---- auth ----
  static async createToken(ctx: APIRequestContext, username: string, password: string): Promise<string> {
    const res = await ctx.post('/auth', { data: { username, password } });
    return (await parse(res, AuthResponseSchema, 'POST /auth')).token;
  }

  rawAuth(username: string, password: string) {
    return this.ctx.post('/auth', { data: { username, password } }).then(raw);
  }

  // ---- setup / read (throw on failure) ----
  async create(booking: Booking) {
    return parse(await this.ctx.post('/booking', { data: booking }), CreateBookingResponseSchema, 'POST /booking');
  }

  async get(id: number) {
    return parse(await this.ctx.get(`/booking/${id}`), BookingSchema, `GET /booking/${id}`);
  }

  async findIds(params: { firstname?: string; lastname?: string }) {
    return parse(await this.ctx.get('/booking', { params }), BookingIdListSchema, 'GET /booking');
  }

  async update(id: number, booking: Booking) {
    const res = await this.ctx.put(`/booking/${id}`, { data: booking, headers: this.authHeaders });
    return parse(res, BookingSchema, `PUT /booking/${id}`);
  }

  async patch(id: number, fields: Partial<Booking>) {
    const res = await this.ctx.patch(`/booking/${id}`, { data: fields, headers: this.authHeaders });
    return parse(res, BookingSchema, `PATCH /booking/${id}`);
  }

  // ---- raw (never throw) ----
  rawGet(id: number) {
    return this.ctx.get(`/booking/${id}`).then(raw);
  }

  rawCreate(body: unknown) {
    return this.ctx.post('/booking', { data: body }).then(raw);
  }

  rawUpdate(id: number, booking: Booking, headers: Record<string, string> = this.authHeaders) {
    return this.ctx.put(`/booking/${id}`, { data: booking, headers }).then(raw);
  }

  rawDelete(id: number, headers: Record<string, string> = this.authHeaders) {
    return this.ctx.delete(`/booking/${id}`, { headers }).then(raw);
  }

  rawPing() {
    return this.ctx.get('/ping').then(raw);
  }
}
