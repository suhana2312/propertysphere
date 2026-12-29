import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles, verifyPropertyAccess } from '../../middleware/authorize.js';
import { AppError } from '../../middleware/errorHandler.js';

export const unitsRouter = Router();

const createUnitSchema = z.object({
  propertyId: z.string().uuid(),
  unitNumber: z.string().min(1).max(40),
  floorNumber: z.number().int().default(0),
  bedrooms: z.number().int().min(0),
  bathrooms: z.number().min(0),
  areaSqft: z.number().int().positive(),
  furnishingStatus: z.enum(['unfurnished', 'semi_furnished', 'fully_furnished']),
  monthlyRent: z.number().positive(),
  securityDeposit: z.number().nonnegative(),
});

unitsRouter.get('/property/:propertyId', authenticate, async (req, res, next) => {
  try {
    const propertyId = z.string().uuid().parse(req.params.propertyId);
    const allowed = await verifyPropertyAccess(req.user!.id, req.user!.roles, propertyId);
    if (!allowed) throw new AppError(403, 'forbidden', 'Not authorized to view units for this property.');
    const result = await pool.query('SELECT * FROM units WHERE property_id = $1 ORDER BY unit_number', [propertyId]);
    res.json({ data: result.rows, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

unitsRouter.post('/', authenticate, requireRoles('owner', 'admin'), async (req, res, next) => {
  try {
    const body = createUnitSchema.parse(req.body);
    const allowed = await verifyPropertyAccess(req.user!.id, req.user!.roles, body.propertyId);
    if (!allowed) throw new AppError(403, 'forbidden', 'Not authorized to add units to this property.');

    const created = await pool.query(
      `INSERT INTO units (property_id, unit_number, floor_number, bedrooms, bathrooms, area_sqft, furnishing_status, monthly_rent, security_deposit)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [body.propertyId, body.unitNumber, body.floorNumber, body.bedrooms, body.bathrooms, body.areaSqft, body.furnishingStatus, body.monthlyRent, body.securityDeposit]
    );
    res.status(201).json({ data: created.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
