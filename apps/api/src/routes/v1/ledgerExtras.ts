import { Router } from 'express';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/authorize.js';
import { AppError } from '../../middleware/errorHandler.js';

export const ledgerExtrasRouter = Router();

// Security Deposits: view & record deduction/refund without negative balance or double refund
ledgerExtrasRouter.get('/deposits/lease/:leaseId', authenticate, async (req, res, next) => {
  try {
    const leaseId = z.string().uuid().parse(req.params.leaseId);
    const dep = await pool.query(
      `SELECT d.*, l.tenant_id, l.owner_id
       FROM deposits d JOIN leases l ON l.id = d.lease_id
       WHERE d.lease_id = $1`,
      [leaseId]
    );
    if (dep.rowCount === 0) throw new AppError(404, 'not_found', 'Deposit record not found.');
    const row = dep.rows[0];
    if (row.tenant_id !== req.user!.id && row.owner_id !== req.user!.id && !req.user!.roles.includes('admin')) {
      throw new AppError(403, 'forbidden', 'Not authorized to view this deposit.');
    }
    const txs = await pool.query('SELECT * FROM deposit_transactions WHERE deposit_id = $1 ORDER BY created_at DESC', [row.id]);
    res.json({ data: { ...row, transactions: txs.rows }, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

ledgerExtrasRouter.post('/deposits/:id/transactions', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const depositId = z.string().uuid().parse(req.params.id);
    const body = z
      .object({
        txType: z.enum(['collection', 'deduction', 'refund_initiated', 'refund_completed']),
        amount: z.number().positive(),
        reason: z.string().min(3),
      })
      .parse(req.body);

    const updated = await withTransaction(async (client) => {
      const depRes = await client.query(
        `SELECT d.*, l.owner_id FROM deposits d JOIN leases l ON l.id = d.lease_id WHERE d.id = $1 FOR UPDATE OF d`,
        [depositId]
      );
      if (depRes.rowCount === 0) throw new AppError(404, 'not_found', 'Deposit not found.');
      const d = depRes.rows[0];
      if (d.owner_id !== req.user!.id && !req.user!.roles.includes('admin')) {
        throw new AppError(403, 'forbidden', 'Not authorized.');
      }

      const held = Number(d.amount_held);
      const deducted = Number(d.amount_deducted);
      const refunded = Number(d.amount_refunded);
      const remaining = held - deducted - refunded;

      if ((body.txType === 'deduction' || body.txType === 'refund_completed') && body.amount > remaining + 0.001) {
        throw new AppError(422, 'insufficient_deposit_balance', `Amount exceeds remaining held balance (${remaining.toFixed(2)}).`);
      }

      let newHeld = held;
      let newDeducted = deducted;
      let newRefunded = refunded;
      if (body.txType === 'collection') newHeld += body.amount;
      if (body.txType === 'deduction') newDeducted += body.amount;
      if (body.txType === 'refund_completed') newRefunded += body.amount;

      const newStatus =
        newHeld === 0 ? 'due' : newHeld - newDeducted - newRefunded <= 0 ? (newRefunded > 0 ? 'refunded' : 'forfeited') : newRefunded > 0 ? 'partially_refunded' : 'held';

      const upd = await client.query(
        `UPDATE deposits SET amount_held = $2, amount_deducted = $3, amount_refunded = $4, status = $5, updated_at = NOW() WHERE id = $1 RETURNING *`,
        [depositId, newHeld.toFixed(2), newDeducted.toFixed(2), newRefunded.toFixed(2), newStatus]
      );
      await client.query(
        `INSERT INTO deposit_transactions (deposit_id, tx_type, amount, reason, recorded_by) VALUES ($1,$2,$3,$4,$5)`,
        [depositId, body.txType, body.amount, body.reason, req.user!.id]
      );
      return upd.rows[0];
    });
    res.status(201).json({ data: updated, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Lease Renewals
ledgerExtrasRouter.post('/renewals', authenticate, requireRoles('active_tenant', 'owner', 'admin'), async (req, res, next) => {
  try {
    const body = z
      .object({
        leaseId: z.string().uuid(),
        proposedEndDate: z.string().date(),
        proposedMonthlyRent: z.number().positive(),
        notes: z.string().optional(),
      })
      .parse(req.body);

    const leaseRes = await pool.query('SELECT * FROM leases WHERE id = $1', [body.leaseId]);
    if (leaseRes.rowCount === 0) throw new AppError(404, 'lease_not_found', 'Lease not found.');
    const lease = leaseRes.rows[0];
    if (body.proposedEndDate <= lease.end_date) {
      throw new AppError(400, 'invalid_renewal_date', 'proposedEndDate must be after current lease end_date.');
    }

    const created = await pool.query(
      `INSERT INTO lease_renewals (lease_id, requested_by, proposed_end_date, proposed_monthly_rent, notes)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [body.leaseId, req.user!.id, body.proposedEndDate, body.proposedMonthlyRent, body.notes ?? null]
    );
    res.status(201).json({ data: created.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Admin Audit Logs & Failed Jobs
ledgerExtrasRouter.get('/admin/audit-logs', authenticate, requireRoles('admin'), async (req, res, next) => {
  try {
    const logs = await pool.query('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 100');
    res.json({ data: logs.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

ledgerExtrasRouter.get('/admin/failed-jobs', authenticate, requireRoles('admin'), async (req, res, next) => {
  try {
    const jobs = await pool.query('SELECT * FROM failed_jobs ORDER BY failed_at DESC LIMIT 100');
    res.json({ data: jobs.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
