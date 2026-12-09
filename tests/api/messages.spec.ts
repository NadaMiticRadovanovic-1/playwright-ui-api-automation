import { test, expect } from '../../src/fixtures';
import { buildMessage } from '../../src/data/message';

test.describe('Contact messages', () => {
  test('guest message is stored and echoed back as NEW', async ({ api }) => {
    const message = buildMessage();

    const stored = await api.sendMessage(message); // schema-validated

    expect(stored).toMatchObject({ ...message, status: 'NEW' });
  });

  test('missing subject and message are named in the error', async ({ api }) => {
    const res = await api.rawSendMessage({});

    expect(res.status).toBe(422);
    expect(Object.keys(res.body as object)).toEqual(expect.arrayContaining(['subject', 'message']));
  });
});
