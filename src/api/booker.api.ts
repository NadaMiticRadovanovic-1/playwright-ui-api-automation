import type { APIRequestContext } from '@playwright/test';
import { parse, raw } from './http';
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
 * Setup/read helpers throw on failure; `raw*` methods never throw (see ./http).
 */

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
