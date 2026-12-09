import type { Booking } from '../api/schemas';
import { runTag } from './run-tag';

const day = (offset: number) => {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offset);
  return d.toISOString().slice(0, 10);
};

/** Valid booking with a QA prefix; override only what the test cares about. */
export function buildBooking(overrides: Partial<Booking> = {}): Booking {
  return {
    firstname: 'QA',
    lastname: `Demo ${runTag()}`,
    totalprice: 150,
    depositpaid: true,
    bookingdates: { checkin: day(7), checkout: day(10) },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
