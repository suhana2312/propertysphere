import { NextFunction, Request, Response } from 'express';
import { pool } from '../db/pool.js';

export type RoleName =
  | 'owner'
  | 'broker'
  | 'prospective_tenant'
  | 'active_tenant'
  | 'facility_manager'
  | 'admin';

export function requireRoles(...allowed: RoleName[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'unauthorized',
        message: 'Authentication required.',
        requestId: req.requestId,
      });
    }
    const hasRole = req.user.roles.some((r) => allowed.includes(r as RoleName));
    if (!hasRole) {
      return res.status(403).json({
        error: 'forbidden',
        message: 'Insufficient role permissions for this operation.',
        requestId: req.requestId,
      });
    }
    return next();
  };
}

export async function verifyPropertyAccess(
  userId: string,
  roles: string[],
  propertyId: string
): Promise<boolean> {
  if (roles.includes('admin')) return true;

  if (roles.includes('owner')) {
    const res = await pool.query(
      'SELECT 1 FROM property_ownership WHERE property_id = $1 AND owner_id = $2',
      [propertyId, userId]
    );
    if (res.rowCount && res.rowCount > 0) return true;
  }

  if (roles.includes('broker')) {
    const res = await pool.query(
      'SELECT 1 FROM broker_assignments WHERE property_id = $1 AND broker_id = $2 AND is_active = TRUE',
      [propertyId, userId]
    );
    if (res.rowCount && res.rowCount > 0) return true;
  }

  if (roles.includes('facility_manager')) {
    const res = await pool.query(
      'SELECT 1 FROM facility_manager_assignments WHERE property_id = $1 AND facility_manager_id = $2 AND is_active = TRUE',
      [propertyId, userId]
    );
    if (res.rowCount && res.rowCount > 0) return true;
  }

  return false;
}
