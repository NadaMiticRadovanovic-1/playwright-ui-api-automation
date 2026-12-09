import type { Product } from '../api/toolshop.schemas';

/** Business rule in the shop: at most one of this product per cart. */
export const ONE_PER_CART = 'Thor Hammer';

/** Random in-stock products without a per-cart limit, so repeated orders don't drain the stock of one shared product. */
export function pickInStock<T extends Pick<Product, 'in_stock' | 'name'>>(products: T[], count = 1): T[] {
  const candidates = products.filter((p) => p.in_stock && p.name !== ONE_PER_CART).sort(() => Math.random() - 0.5);
  if (candidates.length < count) throw new Error(`need ${count} in-stock products, found ${candidates.length}`);
  return candidates.slice(0, count);
}
