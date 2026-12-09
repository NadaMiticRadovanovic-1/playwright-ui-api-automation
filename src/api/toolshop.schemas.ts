import { z } from 'zod';

/** Response contracts for the Practice Software Testing (Toolshop) API. A schema failure names the exact field that broke. */

const id = z.string().min(1);
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'expected YYYY-MM-DD');

/** Product as embedded in a cart line: no brand, category or image. */
const ProductSummarySchema = z.object({
  id,
  name: z.string().min(1),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  in_stock: z.boolean(),
  is_rental: z.boolean(),
  is_location_offer: z.boolean(),
  is_eco_friendly: z.boolean(),
  co2_rating: z.string().nullable(),
});

export const ProductSchema = ProductSummarySchema.extend({
  brand: z.object({ id, name: z.string() }),
  category: z.object({ id, name: z.string(), slug: z.string() }),
  product_image: z.object({ id, file_name: z.string(), title: z.string() }),
});

export const ProductPageSchema = z.object({
  current_page: z.number().int().positive(),
  last_page: z.number().int().nonnegative(),
  per_page: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  from: z.number().int().nullable(),
  to: z.number().int().nullable(),
  data: z.array(ProductSchema),
});

export const CartCreatedSchema = z.object({ id });

export const CartItemAddedSchema = z.object({ result: z.string() });

export const CartSchema = z.object({
  id,
  additional_discount_percentage: z.number().nullable(),
  cart_items: z.array(
    z.object({
      id,
      quantity: z.number().int().positive(),
      discount_percentage: z.number().nullable(),
      product_id: id,
      product: ProductSummarySchema,
    }),
  ),
});

export const TokenSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().regex(/^bearer$/i),
  expires_in: z.number().positive(),
});

const AddressSchema = z.object({
  street: z.string(),
  house_number: z.string().nullable().optional(),
  city: z.string(),
  state: z.string().nullable(),
  country: z.string(),
  postal_code: z.string().nullable(),
});

export const UserSchema = z.object({
  id,
  first_name: z.string(),
  last_name: z.string(),
  email: z.email(),
  phone: z.string().nullable(),
  dob: isoDate.nullable(),
  address: AddressSchema,
});

export type Product = z.infer<typeof ProductSchema>;
export type ProductPage = z.infer<typeof ProductPageSchema>;
export type Cart = z.infer<typeof CartSchema>;
export type User = z.infer<typeof UserSchema>;

/** What we send to POST /users/register. */
export type NewUser = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  dob: string;
  phone: string;
  address: { street: string; house_number: string; city: string; state: string; country: string; postal_code: string };
};
