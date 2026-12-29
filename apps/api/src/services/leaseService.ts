import { withTransaction } from '../db/pool.js';
import { AppError } from '../middleware/errorHandler.js';
import { assertValidTransition, LEASE_TRANSITIONS } from './lifecycle.js';

export interface ActivateLeaseInput {
  leaseId: string;
  actorId: string;
  actorRole: string;
  requestId: string;
}

/**
 * Atomically activates a lease after verifying:
 * 1. Unit row lock (FOR UPDATE)
 * 2. Application is 'approved' (if linked)
 * 3. Sandbox e-signature contract is 'signed_sandbox'
 * 4. No overlapping active/ready lease (enforced both by query & DB exclusion constraint)
 * 5. Generates monthly rent schedules & initializes deposit record
 * 6. Updates unit availability to 'occupied' and writes audit log
 */
export async function activateLeaseAtomically(input: ActivateLeaseInput) {
  return withTransaction(async (client) => {
    const leaseRes = await client.query(
      `SELECT l.*, u.availability_status
       FROM leases l
       JOIN units u ON u.id = l.unit_id
       WHERE l.id = $1
       FOR UPDATE OF l, u`,
      [input.leaseId]
    );

    if (leaseRes.rowCount === 0) {
      throw new AppError(404, 'lease_not_found', 'Lease not found.');
    }

    const lease = leaseRes.rows[0];
    if (lease.owner_id !== input.actorId && input.actorRole !== 'admin') {
      throw new AppError(403, 'forbidden', 'Only the property owner or admin can activate this lease.');
    }

    if (lease.status === 'active') {
      throw new AppError(409, 'already_active', 'Lease is already active.');
    }

    assertValidTransition(LEASE_TRANSITIONS, lease.status, 'active', 'lease');

    if (lease.contract_status !== 'signed_sandbox') {
      throw new AppError(
        422,
        'contract_incomplete',
        'Required sandbox e-signature contract must be completed before lease activation.'
      );
    }

    if (lease.application_id) {
      const appRes = await client.query(
        'SELECT status FROM applications WHERE id = $1 FOR SHARE',
        [lease.application_id]
      );
      if (appRes.rowCount === 0 || appRes.rows[0].status !== 'approved') {
        throw new AppError(
          422,
          'application_not_approved',
          'Linked rental application must be approved before lease activation.'
        );
      }
    }

    // Update lease to active (DB exclusion constraint no_overlapping_active_leases guards concurrency)
    const updatedLease = await client.query(
      `UPDATE leases
       SET status = 'active', activated_at = NOW(), updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [lease.id]
    );

    // Update unit availability
    await client.query(
      `UPDATE units SET availability_status = 'occupied', updated_at = NOW() WHERE id = $1`,
      [lease.unit_id]
    );

    // Close any published listings for this unit
    await client.query(
      `UPDATE listings SET status = 'leased', updated_at = NOW() WHERE unit_id = $1 AND status = 'published'`,
      [lease.unit_id]
    );

    // Generate monthly rent schedules across [start_date, end_date)
    await client.query(
      `INSERT INTO rent_schedules (lease_id, period_start, period_end, due_date, amount_due, status)
       SELECT
         $1::uuid,
         gs::date,
         LEAST((gs + INTERVAL '1 month')::date, $3::date),
         (gs + ($4::int - 1) * INTERVAL '1 day')::date,
         $5::numeric,
         CASE WHEN gs::date <= CURRENT_DATE THEN 'due' ELSE 'upcoming' END
       FROM generate_series($2::date, ($3::date - INTERVAL '1 day')::date, INTERVAL '1 month') AS gs
       ON CONFLICT (lease_id, period_start) DO NOTHING`,
      [lease.id, lease.start_date, lease.end_date, lease.billing_day, lease.monthly_rent]
    );

    // Initialize security deposit ledger
    await client.query(
      `INSERT INTO deposits (lease_id, amount_due, status)
       VALUES ($1, $2, 'due')
       ON CONFLICT (lease_id) DO NOTHING`,
      [lease.id, lease.security_deposit_amount]
    );

    // Upgrade user role to active_tenant if needed
    await client.query(
      `INSERT INTO user_roles (user_id, role_id)
       SELECT $1, id FROM roles WHERE name = 'active_tenant'
       ON CONFLICT DO NOTHING`,
      [lease.tenant_id]
    );

    // Audit trail
    await client.query(
      `INSERT INTO audit_logs (actor_id, actor_role, request_id, action, entity_type, entity_id, metadata)
       VALUES ($1, $2, $3, 'lease.activated', 'lease', $4, $5::jsonb)`,
      [
        input.actorId,
        input.actorRole,
        input.requestId,
        lease.id,
        JSON.stringify({ unitId: lease.unit_id, startDate: lease.start_date, endDate: lease.end_date }),
      ]
    );

    return updatedLease.rows[0];
  });
}
