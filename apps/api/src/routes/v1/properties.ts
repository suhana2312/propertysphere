import { Router } from 'express';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles, verifyPropertyAccess } from '../../middleware/authorize.js';
import { AppError } from '../../middleware/errorHandler.js';

export const propertiesRouter = Router();

const createPropertySchema = z.object({
  name: z.string().min(3).max(200),
  propertyType: z.enum(['apartment', 'villa', 'townhouse', 'commercial', 'studio_complex']),
  description: z.string().min(10),
  addressLine1: z.string().min(3).max(255),
  locality: z.string().min(2).max(120),
  city: z.string().min(2).max(100),
  state: z.string().min(2).max(100),
  postalCode: z.string().min(3).max(20),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  estimatedValuation: z.number().positive(),
  amenities: z.array(z.string()).default([]),
});

propertiesRouter.get('/', authenticate, async (req, res, next) => {
  try {
    const page = Math.max(1, Number(req.query.page ?? 1));
    const limit = Math.min(100, Math.max(1, Number(req.query.limit ?? 20)));
    const offset = (page - 1) * limit;
    const { id: userId, roles } = req.user!;

    let whereClause = 'TRUE';
    const params: unknown[] = [limit, offset];
    if (!roles.includes('admin')) {
      params.push(userId);
      whereClause = `(
        EXISTS (SELECT 1 FROM property_ownership po WHERE po.property_id = p.id AND po.owner_id = $3)
        OR EXISTS (SELECT 1 FROM broker_assignments ba WHERE ba.property_id = p.id AND ba.broker_id = $3 AND ba.is_active = TRUE)
        OR EXISTS (SELECT 1 FROM facility_manager_assignments fa WHERE fa.property_id = p.id AND fa.facility_manager_id = $3 AND fa.is_active = TRUE)
      )`;
    }

    const result = await pool.query(
      `SELECT p.*,
              (SELECT COUNT(*) FROM units u WHERE u.property_id = p.id) AS total_units,
              (SELECT COUNT(*) FROM units u WHERE u.property_id = p.id AND u.availability_status = 'available') AS available_units
       FROM properties p
       WHERE ${whereClause}
       ORDER BY p.created_at DESC
       LIMIT $1 OFFSET $2`,
      params
    );

    res.json({ data: result.rows, page, limit, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

propertiesRouter.post('/', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const body = createPropertySchema.parse(req.body);
    const created = await withTransaction(async (client) => {
      const propRes = await client.query(
        `INSERT INTO properties (name, property_type, description, address_line1, locality, city, state, postal_code, latitude, longitude, estimated_valuation, amenities)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12::jsonb)
         RETURNING *`,
        [
          body.name,
          body.propertyType,
          body.description,
          body.addressLine1,
          body.locality,
          body.city,
          body.state,
          body.postalCode,
          body.latitude,
          body.longitude,
          body.estimatedValuation,
          JSON.stringify(body.amenities),
        ]
      );
      const prop = propRes.rows[0];
      await client.query(
        'INSERT INTO property_ownership (property_id, owner_id) VALUES ($1, $2)',
        [prop.id, req.user!.id]
      );
      return prop;
    });
    res.status(201).json({ data: created, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

propertiesRouter.get('/:id', authenticate, async (req, res, next) => {
  try {
    const propertyId = z.string().uuid().parse(req.params.id);
    const allowed = await verifyPropertyAccess(req.user!.id, req.user!.roles, propertyId);
    if (!allowed) {
      throw new AppError(403, 'forbidden', 'You do not have access to this property.');
    }
    const propRes = await pool.query('SELECT * FROM properties WHERE id = $1', [propertyId]);
    if (propRes.rowCount === 0) {
      throw new AppError(404, 'not_found', 'Property not found.');
    }
    const unitsRes = await pool.query('SELECT * FROM units WHERE property_id = $1 ORDER BY unit_number', [
      propertyId,
    ]);
    res.json({
      data: { ...propRes.rows[0], units: unitsRes.rows },
      requestId: req.requestId,
    });
  } catch (err) {
    next(err);
  }
});

propertiesRouter.post('/:id/assign-broker', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const propertyId = z.string().uuid().parse(req.params.id);
    const { brokerId } = z.object({ brokerId: z.string().uuid() }).parse(req.body);
    const allowed = await verifyPropertyAccess(req.user!.id, req.user!.roles, propertyId);
    if (!allowed) throw new AppError(403, 'forbidden', 'Not authorized to assign brokers to this property.');

    await pool.query(
      `INSERT INTO broker_assignments (property_id, broker_id, assigned_by, is_active)
       VALUES ($1, $2, $3, TRUE)
       ON CONFLICT (property_id, broker_id) DO UPDATE SET is_active = TRUE`,
      [propertyId, brokerId, req.user!.id]
    );
    res.status(201).json({ message: 'Broker assigned.', requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
