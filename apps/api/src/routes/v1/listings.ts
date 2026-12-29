import { Router } from 'express';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { authenticate } from '../../middleware/auth.js';
import { requireRoles, verifyPropertyAccess } from '../../middleware/authorize.js';
import { AppError } from '../../middleware/errorHandler.js';

export const listingsRouter = Router();

listingsRouter.get('/:id', async (req, res, next) => {
  try {
    const listingId = z.string().uuid().parse(req.params.id);
    const result = await pool.query(
      `SELECT l.*, u.unit_number, u.bedrooms, u.bathrooms, u.area_sqft, u.furnishing_status,
              u.availability_status, p.id AS property_id, p.name AS property_name,
              p.property_type, p.description AS property_description, p.address_line1,
              p.locality, p.city, p.state, p.latitude, p.longitude, p.amenities
       FROM listings l
       JOIN units u ON u.id = l.unit_id
       JOIN properties p ON p.id = u.property_id
       WHERE l.id = $1`,
      [listingId]
    );
    if (result.rowCount === 0) throw new AppError(404, 'not_found', 'Listing not found.');
    res.json({ data: result.rows[0], requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

listingsRouter.post('/', authenticate, requireRoles('owner', 'broker', 'admin'), async (req, res, next) => {
  try {
    const body = z
      .object({
        unitId: z.string().uuid(),
        title: z.string().min(5).max(200),
        summary: z.string().min(10),
        askingRent: z.number().positive(),
        askingDeposit: z.number().nonnegative(),
        availableFrom: z.string().date(),
        publishNow: z.boolean().default(true),
      })
      .parse(req.body);

    const created = await withTransaction(async (client) => {
      const unitRes = await client.query('SELECT property_id FROM units WHERE id = $1', [body.unitId]);
      if (unitRes.rowCount === 0) throw new AppError(404, 'unit_not_found', 'Unit not found.');
      const allowed = await verifyPropertyAccess(req.user!.id, req.user!.roles, unitRes.rows[0].property_id);
      if (!allowed) throw new AppError(403, 'forbidden', 'Not authorized to list this unit.');

      const status = body.publishNow ? 'published' : 'draft';
      const ins = await client.query(
        `INSERT INTO listings (unit_id, created_by, title, summary, asking_rent, asking_deposit, available_from, status, published_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8, CASE WHEN $8='published' THEN NOW() ELSE NULL END) RETURNING *`,
        [body.unitId, req.user!.id, body.title, body.summary, body.askingRent, body.askingDeposit, body.availableFrom, status]
      );
      await client.query(
        `INSERT INTO listing_history (listing_id, previous_status, new_status, changed_by)
         VALUES ($1, NULL, $2, $3)`,
        [ins.rows[0].id, status, req.user!.id]
      );
      return ins.rows[0];
    });
    res.status(201).json({ data: created, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});
