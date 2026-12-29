import { Router } from 'express';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles, verifyPropertyAccess } from '../../middleware/authorize.js';
import { AppError } from '../../middleware/errorHandler.js';
import { APPLICATION_TRANSITIONS, VISIT_TRANSITIONS, assertValidTransition } from '../../services/lifecycle.js';

export const lifecycleRouter = Router();

// Inquiries
lifecycleRouter.post('/inquiries', authenticate, async (req, res, next) => {
  try {
    const body = z
      .object({
        listingId: z.string().uuid(),
        message: z.string().min(5).max(2000),
        preferredMoveIn: z.string().date().optional(),
      })
      .parse(req.body);

    const created = await pool.query(
      `INSERT INTO inquiries (listing_id, prospective_tenant_id, message, preferred_move_in)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [body.listingId, req.user!.id, body.message, body.preferredMoveIn ?? null]
    );
    res.status(201).json({ data: created.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Site Visits
lifecycleRouter.post('/visits', authenticate, async (req, res, next) => {
  try {
    const body = z
      .object({
        listingId: z.string().uuid(),
        inquiryId: z.string().uuid().optional(),
        scheduledStart: z.string().datetime(),
        scheduledEnd: z.string().datetime(),
      })
      .parse(req.body);

    const created = await pool.query(
      `INSERT INTO site_visits (inquiry_id, listing_id, prospective_tenant_id, scheduled_start, scheduled_end, status)
       VALUES ($1, $2, $3, $4, $5, 'requested') RETURNING *`,
      [body.inquiryId ?? null, body.listingId, req.user!.id, body.scheduledStart, body.scheduledEnd]
    );
    res.status(201).json({ data: created.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

lifecycleRouter.patch('/visits/:id/status', authenticate, requireRoles('broker', 'owner', 'admin'), async (req, res, next) => {
  try {
    const visitId = z.string().uuid().parse(req.params.id);
    const body = z
      .object({
        status: z.enum(['scheduled', 'completed', 'cancelled', 'no_show']),
        outcomeNotes: z.string().optional(),
      })
      .parse(req.body);

    const updated = await withTransaction(async (client) => {
      const existing = await client.query('SELECT * FROM site_visits WHERE id = $1 FOR UPDATE', [visitId]);
      if (existing.rowCount === 0) throw new AppError(404, 'not_found', 'Site visit not found.');
      assertValidTransition(VISIT_TRANSITIONS, existing.rows[0].status, body.status, 'site_visit');

      const resUpd = await client.query(
        `UPDATE site_visits SET status = $2, outcome_notes = COALESCE($3, outcome_notes), updated_at = NOW()
         WHERE id = $1 RETURNING *`,
        [visitId, body.status, body.outcomeNotes ?? null]
      );
      return resUpd.rows[0];
    });
    res.json({ data: updated, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Rental Applications (submitting never auto-creates an active tenancy)
lifecycleRouter.post('/applications', authenticate, async (req, res, next) => {
  try {
    const body = z
      .object({
        listingId: z.string().uuid(),
        unitId: z.string().uuid(),
        proposedStartDate: z.string().date(),
        proposedEndDate: z.string().date(),
        monthlyIncome: z.number().nonnegative(),
        employmentSummary: z.string().min(3),
        occupantsCount: z.number().int().min(1).default(1),
      })
      .parse(req.body);

    if (body.proposedEndDate <= body.proposedStartDate) {
      throw new AppError(400, 'invalid_dates', 'proposedEndDate must be after proposedStartDate.');
    }

    const created = await withTransaction(async (client) => {
      const appRes = await client.query(
        `INSERT INTO applications (listing_id, unit_id, applicant_id, proposed_start_date, proposed_end_date, monthly_income, employment_summary, occupants_count, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'submitted') RETURNING *`,
        [
          body.listingId,
          body.unitId,
          req.user!.id,
          body.proposedStartDate,
          body.proposedEndDate,
          body.monthlyIncome,
          body.employmentSummary,
          body.occupantsCount,
        ]
      );
      await client.query(
        `INSERT INTO application_status_history (application_id, from_status, to_status, changed_by)
         VALUES ($1, NULL, 'submitted', $2)`,
        [appRes.rows[0].id, req.user!.id]
      );
      return appRes.rows[0];
    });
    res.status(201).json({ data: created, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

lifecycleRouter.patch('/applications/:id/decision', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const appId = z.string().uuid().parse(req.params.id);
    const body = z
      .object({
        status: z.enum(['under_review', 'approved', 'rejected']),
        decisionReason: z.string().optional(),
      })
      .parse(req.body);

    const updated = await withTransaction(async (client) => {
      const appRes = await client.query(
        `SELECT a.*, u.property_id
         FROM applications a
         JOIN units u ON u.id = a.unit_id
         WHERE a.id = $1 FOR UPDATE OF a`,
        [appId]
      );
      if (appRes.rowCount === 0) throw new AppError(404, 'not_found', 'Application not found.');
      const appRow = appRes.rows[0];

      const allowed = await verifyPropertyAccess(req.user!.id, req.user!.roles, appRow.property_id);
      if (!allowed) throw new AppError(403, 'forbidden', 'Not authorized to review this application.');

      assertValidTransition(APPLICATION_TRANSITIONS, appRow.status, body.status, 'application');

      const resUpd = await client.query(
        `UPDATE applications
         SET status = $2, reviewed_by = $3, reviewed_at = NOW(), decision_reason = COALESCE($4, decision_reason), updated_at = NOW()
         WHERE id = $1 RETURNING *`,
        [appId, body.status, req.user!.id, body.decisionReason ?? null]
      );
      await client.query(
        `INSERT INTO application_status_history (application_id, from_status, to_status, changed_by, comment)
         VALUES ($1,$2,$3,$4,$5)`,
        [appId, appRow.status, body.status, req.user!.id, body.decisionReason ?? null]
      );
      return resUpd.rows[0];
    });
    res.json({ data: updated, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
