import { Router } from 'express';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles, verifyPropertyAccess } from '../../middleware/authorize.js';
import { AppError } from '../../middleware/errorHandler.js';
import { assertValidTransition, MAINTENANCE_TRANSITIONS } from '../../services/lifecycle.js';

export const maintenanceRouter = Router();

maintenanceRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const { id: userId, roles } = req.user!;
    let query = 'SELECT * FROM maintenance_requests ORDER BY created_at DESC LIMIT 50';
    let params: unknown[] = [];

    if (!roles.includes('admin')) {
      query = `SELECT mr.* FROM maintenance_requests mr
               WHERE mr.reported_by = $1
                  OR EXISTS (SELECT 1 FROM property_ownership po WHERE po.property_id = mr.property_id AND po.owner_id = $1)
                  OR EXISTS (SELECT 1 FROM facility_manager_assignments fa WHERE fa.property_id = mr.property_id AND fa.facility_manager_id = $1 AND fa.is_active = TRUE)
               ORDER BY mr.created_at DESC LIMIT 50`;
      params = [userId];
    }

    const result = await pool.query(query, params);
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

maintenanceRouter.post('/', authenticate, async (req, res, next) => {
  try {
    const body = z
      .object({
        propertyId: z.string().uuid(),
        unitId: z.string().uuid(),
        leaseId: z.string().uuid().optional(),
        category: z.enum(['plumbing', 'electrical', 'hvac', 'appliance', 'structural', 'pest', 'other']),
        title: z.string().min(4).max(200),
        description: z.string().min(10),
        urgency: z.enum(['low', 'medium', 'high', 'emergency']).default('medium'),
      })
      .parse(req.body);

    const created = await pool.query(
      `INSERT INTO maintenance_requests (property_id, unit_id, lease_id, reported_by, category, title, description, urgency)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [body.propertyId, body.unitId, body.leaseId ?? null, req.user!.id, body.category, body.title, body.description, body.urgency]
    );
    res.status(201).json({ data: created.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

maintenanceRouter.patch('/:id/status', authenticate, requireRoles('facility_manager', 'owner', 'admin', 'active_tenant'), async (req, res, next) => {
  try {
    const requestIdParam = z.string().uuid().parse(req.params.id);
    const body = z
      .object({
        status: z.enum(['assigned', 'in_progress', 'awaiting_confirmation', 'resolved', 'closed', 'reopened']),
        actualCost: z.number().nonnegative().optional(),
        resolutionNotes: z.string().optional(),
      })
      .parse(req.body);

    const updated = await withTransaction(async (client) => {
      const existing = await client.query('SELECT * FROM maintenance_requests WHERE id = $1 FOR UPDATE', [
        requestIdParam,
      ]);
      if (existing.rowCount === 0) throw new AppError(404, 'not_found', 'Maintenance request not found.');
      const mr = existing.rows[0];

      if (req.user!.roles.includes('active_tenant') && !req.user!.roles.includes('admin')) {
        if (mr.reported_by !== req.user!.id || body.status !== 'reopened') {
          throw new AppError(403, 'forbidden', 'Tenants may only reopen their own maintenance requests.');
        }
      } else {
        const allowed = await verifyPropertyAccess(req.user!.id, req.user!.roles, mr.property_id);
        if (!allowed) throw new AppError(403, 'forbidden', 'Not assigned to this property.');
      }

      assertValidTransition(MAINTENANCE_TRANSITIONS, mr.status, body.status, 'maintenance');

      const resUpd = await client.query(
        `UPDATE maintenance_requests
         SET status = $2,
             actual_cost = COALESCE($3, actual_cost),
             resolution_notes = COALESCE($4, resolution_notes),
             resolved_at = CASE WHEN $2 = 'resolved' THEN NOW() ELSE resolved_at END,
             closed_at = CASE WHEN $2 = 'closed' THEN NOW() ELSE closed_at END,
             updated_at = NOW()
         WHERE id = $1 RETURNING *`,
        [mr.id, body.status, body.actualCost ?? null, body.resolutionNotes ?? null]
      );

      await client.query(
        `INSERT INTO maintenance_status_history (maintenance_request_id, from_status, to_status, changed_by, notes)
         VALUES ($1,$2,$3,$4,$5)`,
        [mr.id, mr.status, body.status, req.user!.id, body.resolutionNotes ?? null]
      );
      return resUpd.rows[0];
    });

    res.json({ data: updated, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
