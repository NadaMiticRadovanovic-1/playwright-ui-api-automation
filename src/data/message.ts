import type { ContactMessage } from '../api/toolshop.schemas';
import { runTag } from './run-tag';

/** Valid contact message from a guest; override only what the test cares about. */
export function buildMessage(overrides: Partial<ContactMessage> = {}): ContactMessage {
  const tag = runTag();
  return {
    name: `QA ${tag}`,
    email: `qa+${tag.toLowerCase()}@example.com`,
    subject: 'webmaster',
    message: `Automated test message ${tag}, please ignore.`,
    ...overrides,
  };
}
