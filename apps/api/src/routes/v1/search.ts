import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { env } from '../../config/env.js';

export const searchRouter = Router();

const searchQuerySchema = z.object({
  city: z.string().optional(),
  locality: z.string().optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().positive().max(500).default(25),
  propertyType: z.string().optional(),
  minRent: z.coerce.number().nonnegative().optional(),
  maxRent: z.coerce.number().nonnegative().optional(),
  minBedrooms: z.coerce.number().int().nonnegative().optional(),
  furnishingStatus: z.string().optional(),
  minAreaSqft: z.coerce.number().int().positive().optional(),
  sortBy: z.enum(['distance', 'price_asc', 'price_desc']).default('distance'),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

searchRouter.get('/listings', async (req, res, next) => {
  try {
    const q = searchQuerySchema.parse(req.query);
    const listingsRes = await pool.query(
      `SELECT l.id AS listing_id, p.id AS property_id, p.name AS property_name,
              p.property_type, p.city, p.locality,
              p.latitude::float8 AS latitude, p.longitude::float8 AS longitude,
              u.bedrooms, u.bathrooms::float8 AS bathrooms, u.area_sqft,
              u.furnishing_status, l.asking_rent, p.amenities,
              l.available_from,
              (u.availability_status = 'available' AND l.status = 'published') AS is_available
       FROM listings l
       JOIN units u ON u.id = l.unit_id
       JOIN properties p ON p.id = u.property_id
       WHERE l.status = 'published' AND p.moderation_status = 'approved'`
    );

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), env.analyticsTimeoutMs);
    try {
      const pyRes = await fetch(`${env.analyticsServiceUrl}/search/geospatial`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Request-ID': req.requestId,
        },
        signal: controller.signal,
        body: JSON.stringify({
          listings: listingsRes.rows,
          latitude: q.latitude ?? null,
          longitude: q.longitude ?? null,
          radius_km: q.radiusKm,
          city: q.city ?? null,
          locality: q.locality ?? null,
          property_type: q.propertyType ?? null,
          min_rent: q.minRent ?? null,
          max_rent: q.maxRent ?? null,
          min_bedrooms: q.minBedrooms ?? null,
          furnishing_status: q.furnishingStatus ?? null,
          min_area_sqft: q.minAreaSqft ?? null,
          sort_by: q.sortBy,
          page: q.page,
          page_size: q.pageSize,
        }),
      });
      if (!pyRes.ok) {
        return res.status(502).json({
          error: 'search_service_error',
          message: 'Geospatial search service returned an error.',
          requestId: req.requestId,
        });
      }
      const data = await pyRes.json();
      return res.json({ ...data, requestId: req.requestId });
    } finally {
      clearTimeout(timer);
    }
  } catch (err) {
    next(err);
  }
});
