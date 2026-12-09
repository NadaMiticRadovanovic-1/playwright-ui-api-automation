import type { GuestOrder, Order, PostcodeAddress } from '../api/toolshop.schemas';
import { runTag } from './run-tag';

/** Postcode the order tests look up; the API then supplies the matching city and state. */
export const ORDER_POSTCODE = { country: 'NL', postcode: '1012AB' };

/** Valid cash-on-delivery order for a cart, billed to an address from the postcode lookup. */
export function buildOrder(cartId: string, address: PostcodeAddress, overrides: Partial<Order> = {}): Order {
  return {
    cart_id: cartId,
    billing_street: `${address.street} ${address.house_number}`,
    billing_city: address.city,
    billing_state: address.state,
    billing_country: address.country,
    billing_postal_code: address.postcode,
    payment_method: 'cash-on-delivery',
    payment_details: {},
    ...overrides,
  };
}

/** Same order placed by a guest, with a unique QA email. */
export function buildGuestOrder(cartId: string, address: PostcodeAddress, overrides: Partial<GuestOrder> = {}): GuestOrder {
  const tag = runTag();
  return {
    ...buildOrder(cartId, address),
    guest_email: `qa+${tag.toLowerCase()}@example.com`,
    guest_first_name: 'QA',
    guest_last_name: tag,
    ...overrides,
  };
}
