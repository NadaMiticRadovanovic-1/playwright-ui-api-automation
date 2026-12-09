import type { Product } from '../api/toolshop.schemas';

/** Random in-stock products, so repeated orders don't drain the stock of one shared product. */
export function pickInStock<T extends Pick<Product, 'in_stock'>>(products: T[], count = 1): T[] {
  const inStock = products.filter((p) => p.in_stock).sort(() => Math.random() - 0.5);
  if (inStock.length < count) throw new Error(`need ${count} in-stock products, found ${inStock.length}`);
  return inStock.slice(0, count);
}
