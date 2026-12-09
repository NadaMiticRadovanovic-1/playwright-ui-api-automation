import type { APIRequestContext } from '@playwright/test';
import { parse, raw } from './http';
import {
  CartCreatedSchema,
  CartItemAddedSchema,
  CartSchema,
  ProductPageSchema,
  ProductSchema,
  TokenSchema,
  UserSchema,
  type NewUser,
} from './toolshop.schemas';

/**
 * API client for Practice Software Testing (https://api.practicesoftwaretesting.com).
 * Knows nothing about the UI.
 * Setup/read helpers throw on failure; `raw*` methods never throw (see ./http).
 */
export class ToolshopApi {
  constructor(
    readonly ctx: APIRequestContext,
    private readonly token?: string,
  ) {}

  private get authHeaders(): Record<string, string> {
    return this.token ? { Authorization: `Bearer ${this.token}` } : {};
  }

  // ---- users ----
  static async register(ctx: APIRequestContext, user: NewUser) {
    return parse(await ctx.post('/users/register', { data: user }), UserSchema, 'POST /users/register');
  }

  static async login(ctx: APIRequestContext, email: string, password: string) {
    const res = await ctx.post('/users/login', { data: { email, password } });
    return (await parse(res, TokenSchema, 'POST /users/login')).access_token;
  }

  async me() {
    return parse(await this.ctx.get('/users/me', { headers: this.authHeaders }), UserSchema, 'GET /users/me');
  }

  // ---- products ----
  async products(params: { page?: number; sort?: string; by_category?: string; by_brand?: string } = {}) {
    return parse(await this.ctx.get('/products', { params }), ProductPageSchema, 'GET /products');
  }

  async product(id: string) {
    return parse(await this.ctx.get(`/products/${id}`), ProductSchema, `GET /products/${id}`);
  }

  async searchProducts(q: string, page = 1) {
    return parse(await this.ctx.get('/products/search', { params: { q, page } }), ProductPageSchema, 'GET /products/search');
  }

  // ---- carts ----
  async createCart() {
    return (await parse(await this.ctx.post('/carts'), CartCreatedSchema, 'POST /carts')).id;
  }

  async addToCart(cartId: string, productId: string, quantity = 1) {
    const res = await this.ctx.post(`/carts/${cartId}`, { data: { product_id: productId, quantity } });
    return parse(res, CartItemAddedSchema, `POST /carts/${cartId}`);
  }

  async setQuantity(cartId: string, productId: string, quantity: number) {
    const res = await this.ctx.put(`/carts/${cartId}/product/quantity`, { data: { product_id: productId, quantity } });
    return parse(res, CartItemAddedSchema, `PUT /carts/${cartId}/product/quantity`);
  }

  async cart(cartId: string) {
    return parse(await this.ctx.get(`/carts/${cartId}`), CartSchema, `GET /carts/${cartId}`);
  }

  // ---- raw (never throw) ----
  rawLogin(email: string, password: string) {
    return this.ctx.post('/users/login', { data: { email, password } }).then(raw);
  }

  rawRegister(user: unknown) {
    return this.ctx.post('/users/register', { data: user }).then(raw);
  }

  rawMe(headers: Record<string, string> = this.authHeaders) {
    return this.ctx.get('/users/me', { headers }).then(raw);
  }

  rawProduct(id: string) {
    return this.ctx.get(`/products/${id}`).then(raw);
  }

  rawCart(cartId: string) {
    return this.ctx.get(`/carts/${cartId}`).then(raw);
  }

  rawAddToCart(cartId: string, body: unknown) {
    return this.ctx.post(`/carts/${cartId}`, { data: body }).then(raw);
  }

  rawRemoveFromCart(cartId: string, productId: string) {
    return this.ctx.delete(`/carts/${cartId}/product/${productId}`).then(raw);
  }

  rawDeleteCart(cartId: string) {
    return this.ctx.delete(`/carts/${cartId}`).then(raw);
  }
}
