import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { env } from '../../config/env.js';
import { authenticate } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';

export const paymentsRouter = Router();

const checkoutSchema = z.object({
  leaseId: z.string().uuid(),
  rentScheduleId: z.string().uuid(),
  amount: z.number().positive(),
  currency: z.string().length(3).default('INR'),
});

paymentsRouter.post('/sandbox/checkout', authenticate, async (req, res, next) => {
  try {
    const body = checkoutSchema.parse(req.body);
    const schedRes = await pool.query(
      `SELECT rs.*, l.tenant_id
       FROM rent_schedules rs
       JOIN leases l ON l.id = rs.lease_id
       WHERE rs.id = $1 AND rs.lease_id = $2`,
      [body.rentScheduleId, body.leaseId]
    );
    if (schedRes.rowCount === 0) throw new AppError(404, 'schedule_not_found', 'Rent schedule not found.');
    const sched = schedRes.rows[0];
    if (sched.tenant_id !== req.user!.id && !req.user!.roles.includes('admin')) {
      throw new AppError(403, 'forbidden', 'Cannot pay rent for another tenant.');
    }

    const remaining = Number(sched.amount_due) - Number(sched.amount_paid);
    if (body.amount > remaining + 0.001) {
      throw new AppError(422, 'overpayment_not_allowed', `Amount exceeds remaining balance (${remaining.toFixed(2)}).`);
    }

    const sessionId = `sess_sandbox_${crypto.randomBytes(8).toString('hex')}`;
    const paymentRes = await pool.query(
      `INSERT INTO payments (lease_id, payer_id, payment_type, amount, currency, provider_session_id, status)
       VALUES ($1, $2, 'rent', $3, $4, $5, 'pending')
       RETURNING *`,
      [body.leaseId, req.user!.id, body.amount, body.currency, sessionId]
    );

    res.status(201).json({
      payment: paymentRes.rows[0],
      sandboxNotice: 'Educational sandbox payment session; no real money processed.',
      requestId: req.requestId,
    });
  } catch (err) {
    next(err);
  }
});

// HMAC-SHA256 verified, idempotent payment webhook
paymentsRouter.post('/sandbox/webhook', async (req, res, next) => {
  try {
    const signature = req.header('X-Sandbox-Signature');
    const rawBody = JSON.stringify(req.body);
    const expected = crypto
      .createHmac('sha256', env.paymentWebhookSecret)
      .update(rawBody)
      .digest('hex');

    if (!signature || signature !== expected) {
      throw new AppError(401, 'invalid_webhook_signature', 'Webhook HMAC signature verification failed.');
    }

    const eventSchema = z.object({
      eventId: z.string().min(4),
      sessionId: z.string().min(4),
      rentScheduleId: z.string().uuid(),
      amount: z.number().positive(),
      status: z.enum(['succeeded', 'failed']),
    });
    const evt = eventSchema.parse(req.body);

    const outcome = await withTransaction(async (client) => {
      const dup = await client.query(
        `INSERT INTO integration_events (provider, external_event_id, event_type, payload, status)
         VALUES ('sandbox_pay', $1, 'payment.webhook', $2::jsonb, 'received')
         ON CONFLICT (provider, external_event_id) DO NOTHING
         RETURNING id`,
        [evt.eventId, rawBody]
      );
      if (dup.rowCount === 0) {
        return { duplicate: true };
      }

      const payRes = await client.query(
        'SELECT * FROM payments WHERE provider_session_id = $1 FOR UPDATE',
        [evt.sessionId]
      );
      if (payRes.rowCount === 0) throw new AppError(404, 'payment_not_found', 'Payment session not found.');
      const pay = payRes.rows[0];

      if (Number(pay.amount) !== evt.amount) {
        throw new AppError(422, 'amount_mismatch', 'Webhook amount does not match recorded payment session.');
      }

      if (evt.status === 'succeeded') {
        const schedRes = await client.query(
          'SELECT * FROM rent_schedules WHERE id = $1 FOR UPDATE',
          [evt.rentScheduleId]
        );
        const sched = schedRes.rows[0];
        const newPaid = Number(sched.amount_paid) + evt.amount;
        const newStatus = newPaid >= Number(sched.amount_due) ? 'paid' : 'partially_paid';

        await client.query(
          'UPDATE rent_schedules SET amount_paid = $2, status = $3, updated_at = NOW() WHERE id = $1',
          [sched.id, newPaid.toFixed(2), newStatus]
        );
        await client.query(
          `INSERT INTO payment_allocations (payment_id, rent_schedule_id, allocated_amount)
           VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
          [pay.id, sched.id, evt.amount]
        );
        const receipt = `RCPT-${Date.now()}-${pay.id.slice(0, 6).toUpperCase()}`;
        await client.query(
          `UPDATE payments SET status = 'succeeded', receipt_number = $2, paid_at = NOW() WHERE id = $1`,
          [pay.id, receipt]
        );
      } else {
        await client.query(`UPDATE payments SET status = 'failed' WHERE id = $1`, [pay.id]);
      }

      await client.query(
        `UPDATE integration_events SET status = 'processed', processed_at = NOW() WHERE id = $1`,
        [dup.rows[0].id]
      );
      return { duplicate: false };
    });

    res.json({ received: true, ...outcome, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
