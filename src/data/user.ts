import type { NewUser } from '../api/toolshop.schemas';
import { runTag } from './run-tag';

/** Valid new customer with a unique QA email; override only what the test cares about. */
export function buildUser(overrides: Partial<NewUser> = {}): NewUser {
  const tag = runTag();
  return {
    first_name: 'QA',
    last_name: tag,
    email: `qa+${tag.toLowerCase()}@example.com`,
    password: `Qa!${tag}x9`,
    dob: '1990-01-01',
    phone: '0601234567',
    address: {
      street: 'Test Street',
      house_number: '1',
      city: 'Belgrade',
      state: 'Belgrade',
      country: 'RS',
      postal_code: '11000',
    },
    ...overrides,
  };
}
