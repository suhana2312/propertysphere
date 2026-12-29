import { Router } from 'express';
import crypto from 'node:crypto';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/authorize.js';
import { AppError } from '../../middleware/errorHandler.js';
import { activateLeaseAtomically } from '../../services/leaseService.js';

export const leasesRouter = Router();

const createLeaseSchema = z.object({
  unitId: z.string().uuid(),
  applicationId: z.string().uuid().optional(),
  tenantId: z.string().uuid(),
  startDate: z.string().date(),
  endDate: z.string().date(),
  monthlyRent: z.number().positive(),
  securityDepositAmount: z.number().nonnegative(),
  billingDay: z.number().int().min(1).max(28).default(1),
});

leasesRouter.post('/', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const body = createLeaseSchema.parse(req.body);
    if (body.endDate <= body.startDate) {
      throw new AppError(400, 'invalid_dates', 'endDate must be strictly after startDate.');
    }

    const lease = await withTransaction(async (client) => {
      if (body.applicationId) {
        const appRes = await client.query('SELECT status, unit_id FROM applications WHERE id = $1', [
          body.applicationId,
        ]);
        if (appRes.rowCount === 0 || appRes.rows[0].status !== 'approved') {
          throw new AppError(
            422,
            'application_not_approved',
            'Cannot create lease from an unapproved application.'
          );
        }
      }

      const inserted = await client.query(
        `INSERT INTO leases (unit_id, application_id, tenant_id, owner_id, start_date, end_date, monthly_rent, security_deposit_amount, billing_day, status, contract_status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending_contract','not_started')
         RETURNING *`,
        [
          body.unitId,
          body.applicationId ?? null,
          body.tenantId,
          req.user!.id,
          body.startDate,
          body.endDate,
          body.monthlyRent,
          body.securityDepositAmount,
          body.billingDay,
        ]
      );
      return inserted.rows[0];
    });

    res.status(201).json({ data: lease, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Sandbox e-signature initiation & completion
leasesRouter.post('/:id/contract/send-sandbox', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const leaseId = z.string().uuid().parse(req.params.id);
    const envelopeId = `env_sandbox_${crypto.randomBytes(6).toString('hex')}`;
    const updated = await pool.query(
      `UPDATE leases SET contract_status = 'sent_sandbox', esign_envelope_id = $2, updated_at = NOW()
       WHERE id = $1 AND owner_id = $3
       RETURNING *`,
      [leaseId, envelopeId, req.user!.id]
    );
    if (updated.rowCount === 0) throw new AppError(404, 'not_found', 'Lease not found.');
    res.json({
      data: updated.rows[0],
      notice: 'Non-legally-binding sandbox e-signature envelope created.',
      requestId: req.requestId,
    });
  } catch (err) {
    next(err);
  }
});

leasesRouter.post('/:id/contract/complete-sandbox', authenticate, async (req, res, next) => {
  try {
    const leaseId = z.string().uuid().parse(req.params.id);
    const updated = await pool.query(
      `UPDATE leases
       SET contract_status = 'signed_sandbox', status = 'ready_for_activation', updated_at = NOW()
       WHERE id = $1 AND (tenant_id = $2 OR owner_id = $2)
       RETURNING *`,
      [leaseId, req.user!.id]
    );
    if (updated.rowCount === 0) throw new AppError(404, 'not_found', 'Lease not found or forbidden.');
    res.json({ data: updated.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Transactional Lease Activation (supports Idempotency-Key)
leasesRouter.post('/:id/activate', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const leaseId = z.string().uuid().parse(req.params.id);
    const idempotencyKey = req.header('Idempotency-Key');

    if (idempotencyKey) {
      const cached = await pool.query(
        'SELECT response_status, response_body FROM idempotency_records WHERE idempotency_key = $1 AND route = $2',
        [idempotencyKey, `POST /leases/${leaseId}/activate`]
      );
      if (cached.rowCount && cached.rowCount > 0) {
        return res.status(cached.rows[0].response_status).json(cached.rows[0].response_body);
      }
    }

    const activated = await activateLeaseAtomically({
      leaseId,
      actorId: req.user!.id,
      actorRole: req.user!.roles[0] ?? 'owner',
      requestId: req.requestId,
    });

    const responseBody = { data: activated, requestId: req.requestId };
    if (idempotencyKey) {
      await pool.query(
        `INSERT INTO idempotency_records (idempotency_key, user_id, route, request_hash, response_status, response_body)
         VALUES ($1, $2, $3, $4, 200, $5::jsonb) ON CONFLICT DO NOTHING`,
        [idempotencyKey, req.user!.id, `POST /leases/${leaseId}/activate`, leaseId, JSON.stringify(responseBody)]
      );
    }

    res.json(responseBody);
  } catch (err) {
    next(err);
  }
});
