import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../apps/api/src/app.js';

const app = createApp();

describe('Assessment 04 & 12: Security & Authorization Boundaries', () => {
  it('blocks unauthenticated access to protected properties endpoint', async () => {
    const res = await request(app).get('/api/v1/properties');
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('unauthorized');
  });

  it('rejects malformed sandbox payment webhook HMAC signature', async () => {
    const res = await request(app)
      .post('/api/v1/payments/sandbox/webhook')
      .set('X-Sandbox-Signature', 'invalid_sig')
      .send({ eventId: 'evt_1', sessionId: 'sess_1', rentScheduleId: '77777777-7777-7777-7777-777777777703', amount: 45000, status: 'succeeded' });
    expect(res.status).toBe(401);
    expect(res.body.error).toBe('invalid_webhook_signature');
  });
});
