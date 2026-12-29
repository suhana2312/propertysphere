import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles } from '../../middleware/authorize.js';

export const portalReadRouter = Router();

// Inquiries (scoped by role)
portalReadRouter.get('/inquiries', authenticate, async (req, res, next) => {
  try {
    const { id: userId, roles } = req.user!;
    let sql = `
      SELECT i.*, l.title AS listing_title, p.name AS property_name, u.full_name AS applicant_name, u.email AS applicant_email
      FROM inquiries i
      JOIN listings l ON l.id = i.listing_id
      JOIN units un ON un.id = l.unit_id
      JOIN properties p ON p.id = un.property_id
      JOIN users u ON u.id = i.prospective_tenant_id
    `;
    const params: unknown[] = [];
    if (!roles.includes('admin')) {
      params.push(userId);
      sql += ` WHERE i.prospective_tenant_id = $1
               OR i.assigned_broker_id = $1
               OR EXISTS (SELECT 1 FROM property_ownership po WHERE po.property_id = p.id AND po.owner_id = $1)
               OR EXISTS (SELECT 1 FROM broker_assignments ba WHERE ba.property_id = p.id AND ba.broker_id = $1 AND ba.is_active = TRUE)`;
    }
    sql += ' ORDER BY i.created_at DESC LIMIT 100';
    const result = await pool.query(sql, params);
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Site Visits (scoped by role)
portalReadRouter.get('/visits', authenticate, async (req, res, next) => {
  try {
    const { id: userId, roles } = req.user!;
    let sql = `
      SELECT v.*, l.title AS listing_title, p.name AS property_name, u.full_name AS visitor_name
      FROM site_visits v
      JOIN listings l ON l.id = v.listing_id
      JOIN units un ON un.id = l.unit_id
      JOIN properties p ON p.id = un.property_id
      JOIN users u ON u.id = v.prospective_tenant_id
    `;
    const params: unknown[] = [];
    if (!roles.includes('admin')) {
      params.push(userId);
      sql += ` WHERE v.prospective_tenant_id = $1
               OR v.broker_id = $1
               OR EXISTS (SELECT 1 FROM property_ownership po WHERE po.property_id = p.id AND po.owner_id = $1)
               OR EXISTS (SELECT 1 FROM broker_assignments ba WHERE ba.property_id = p.id AND ba.broker_id = $1 AND ba.is_active = TRUE)`;
    }
    sql += ' ORDER BY v.scheduled_start ASC LIMIT 100';
    const result = await pool.query(sql, params);
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Applications (scoped by role)
portalReadRouter.get('/applications', authenticate, async (req, res, next) => {
  try {
    const { id: userId, roles } = req.user!;
    let sql = `
      SELECT a.*, l.title AS listing_title, un.unit_number, p.name AS property_name, u.full_name AS applicant_name, u.email AS applicant_email
      FROM applications a
      JOIN listings l ON l.id = a.listing_id
      JOIN units un ON un.id = a.unit_id
      JOIN properties p ON p.id = un.property_id
      JOIN users u ON u.id = a.applicant_id
    `;
    const params: unknown[] = [];
    if (!roles.includes('admin')) {
      params.push(userId);
      sql += ` WHERE a.applicant_id = $1
               OR a.broker_id = $1
               OR EXISTS (SELECT 1 FROM property_ownership po WHERE po.property_id = p.id AND po.owner_id = $1)
               OR EXISTS (SELECT 1 FROM broker_assignments ba WHERE ba.property_id = p.id AND ba.broker_id = $1 AND ba.is_active = TRUE)`;
    }
    sql += ' ORDER BY a.created_at DESC LIMIT 100';
    const result = await pool.query(sql, params);
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Leases (scoped by role)
portalReadRouter.get('/leases', authenticate, async (req, res, next) => {
  try {
    const { id: userId, roles } = req.user!;
    let sql = `
      SELECT le.*, un.unit_number, p.name AS property_name, p.city, p.locality,
             t.full_name AS tenant_name, t.email AS tenant_email
      FROM leases le
      JOIN units un ON un.id = le.unit_id
      JOIN properties p ON p.id = un.property_id
      JOIN users t ON t.id = le.tenant_id
    `;
    const params: unknown[] = [];
    if (!roles.includes('admin')) {
      params.push(userId);
      sql += ' WHERE le.tenant_id = $1 OR le.owner_id = $1';
    }
    sql += ' ORDER BY le.created_at DESC LIMIT 100';
    const result = await pool.query(sql, params);
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Rent Schedules (scoped by role)
portalReadRouter.get('/rent-schedules', authenticate, async (req, res, next) => {
  try {
    const { id: userId, roles } = req.user!;
    let sql = `
      SELECT rs.*, le.tenant_id, le.owner_id, un.unit_number, p.name AS property_name
      FROM rent_schedules rs
      JOIN leases le ON le.id = rs.lease_id
      JOIN units un ON un.id = le.unit_id
      JOIN properties p ON p.id = un.property_id
    `;
    const params: unknown[] = [];
    if (!roles.includes('admin')) {
      params.push(userId);
      sql += ' WHERE le.tenant_id = $1 OR le.owner_id = $1';
    }
    sql += ' ORDER BY rs.due_date ASC LIMIT 100';
    const result = await pool.query(sql, params);
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Notifications
portalReadRouter.get('/notifications', authenticate, async (req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user!.id]
    );
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

// Admin Users & Moderation
portalReadRouter.get('/admin/users', authenticate, requireRoles('admin'), async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.email, u.full_name, u.is_active, u.created_at,
              COALESCE(array_agg(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       GROUP BY u.id
       ORDER BY u.created_at DESC LIMIT 100`
    );
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

portalReadRouter.patch('/admin/properties/:id/moderation', authenticate, requireRoles('admin'), async (req, res, next) => {
  try {
    const propId = z.string().uuid().parse(req.params.id);
    const { status } = z.object({ status: z.enum(['pending', 'approved', 'flagged', 'archived']) }).parse(req.body);
    const updated = await pool.query(
      'UPDATE properties SET moderation_status = $2, updated_at = NOW() WHERE id = $1 RETURNING *',
      [propId, status]
    );
    res.json({ data: updated.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
