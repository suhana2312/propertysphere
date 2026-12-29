import { Router } from 'express';
import { pool } from '../../db/pool.js';
import { env } from '../../config/env.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/authorize.js';

export const analyticsRouter = Router();

analyticsRouter.get('/owner/portfolio', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const ownerFilter = req.user!.roles.includes('admin') ? '' : 'JOIN property_ownership po ON po.property_id = p.id AND po.owner_id = $1';
    const params = req.user!.roles.includes('admin') ? [] : [req.user!.id];

    const [units, leases, props, schedules, maintenance] = await Promise.all([
      pool.query(
        `SELECT u.id AS unit_id, u.property_id, u.is_eligible_for_occupancy AS is_eligible,
                (u.availability_status = 'occupied') AS is_occupied
         FROM units u JOIN properties p ON p.id = u.property_id ${ownerFilter}`,
        params
      ),
      pool.query(
        `SELECT u.property_id, l.monthly_rent, (l.status = 'active') AS is_active
         FROM leases l JOIN units u ON u.id = l.unit_id JOIN properties p ON p.id = u.property_id ${ownerFilter}
         WHERE l.status = 'active'`,
        params
      ),
      pool.query(
        `SELECT p.id AS property_id, p.estimated_valuation, 0 AS annual_operating_expenses
         FROM properties p ${ownerFilter}`,
        params
      ),
      pool.query(
        `SELECT rs.id AS schedule_id, rs.lease_id, u.property_id, rs.due_date::text,
                rs.amount_due, rs.amount_paid, rs.status
         FROM rent_schedules rs
         JOIN leases l ON l.id = rs.lease_id
         JOIN units u ON u.id = l.unit_id
         JOIN properties p ON p.id = u.property_id ${ownerFilter}`,
        params
      ),
      pool.query(
        `SELECT mr.id AS request_id, mr.property_id, mr.unit_id, mr.actual_cost,
                to_char(mr.created_at, 'YYYY-MM') AS recorded_month
         FROM maintenance_requests mr
         JOIN properties p ON p.id = mr.property_id ${ownerFilter}`,
        params
      ),
    ]);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), env.analyticsTimeoutMs);
    try {
      const pyRes = await fetch(`${env.analyticsServiceUrl}/analytics/portfolio`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Request-ID': req.requestId },
        signal: controller.signal,
        body: JSON.stringify({
          reporting_date: new Date().toISOString().slice(0, 10),
          units: units.rows,
          leases: leases.rows,
          properties: props.rows,
          rent_schedules: schedules.rows,
          maintenance_records: maintenance.rows,
        }),
      });
      if (!pyRes.ok) {
        return res.status(502).json({ error: 'analytics_unavailable', message: 'Analytics service error.', requestId: req.requestId });
      }
      const data = await pyRes.json();
      return res.json({ data, requestId: req.requestId });
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    next(err);
  }
});
