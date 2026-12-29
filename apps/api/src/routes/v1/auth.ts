import { Router } from 'express';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool, withTransaction } from '../../db/pool.js';
import { env } from '../../config/env.js';
import { authenticate } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'rate_limited', message: 'Too many authentication attempts.' },
});

const registerSchema = z.object({
  email: z.string().email().max(255),
  password: z.string().min(8).max(128),
  fullName: z.string().min(2).max(150),
  phone: z.string().max(30).optional(),
  role: z.enum(['owner', 'broker', 'prospective_tenant']).default('prospective_tenant'),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function signTokens(userId: string, email: string, roles: string[]) {
  const accessToken = jwt.sign({ sub: userId, email, roles }, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions['expiresIn'],
  });
  const refreshRaw = crypto.randomBytes(48).toString('hex');
  const refreshHash = crypto.createHash('sha256').update(refreshRaw).digest('hex');
  return { accessToken, refreshRaw, refreshHash };
}

authRouter.post('/register', authLimiter, async (req, res, next) => {
  try {
    const body = registerSchema.parse(req.body);
    const passwordHash = await bcrypt.hash(body.password, 10);

    const user = await withTransaction(async (client) => {
      const existing = await client.query('SELECT id FROM users WHERE email = $1', [
        body.email.toLowerCase(),
      ]);
      if (existing.rowCount && existing.rowCount > 0) {
        throw new AppError(409, 'email_exists', 'An account with this email already exists.');
      }

      const inserted = await client.query(
        `INSERT INTO users (email, password_hash, full_name, phone)
         VALUES ($1, $2, $3, $4)
         RETURNING id, email, full_name, created_at`,
        [body.email.toLowerCase(), passwordHash, body.fullName, body.phone ?? null]
      );
      const u = inserted.rows[0];
      await client.query(
        `INSERT INTO user_roles (user_id, role_id)
         SELECT $1, id FROM roles WHERE name = $2`,
        [u.id, body.role]
      );
      return u;
    });

    res.status(201).json({
      user: { ...user, roles: [body.role] },
      requestId: req.requestId,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', authLimiter, async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const userRes = await pool.query(
      `SELECT u.id, u.email, u.full_name, u.password_hash, u.is_active,
              COALESCE(array_agg(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id
       WHERE u.email = $1
       GROUP BY u.id`,
      [body.email.toLowerCase()]
    );

    if (userRes.rowCount === 0) {
      throw new AppError(401, 'invalid_credentials', 'Invalid email or password.');
    }

    const user = userRes.rows[0];
    if (!user.is_active) {
      throw new AppError(403, 'account_disabled', 'Account is disabled.');
    }

    const valid = await bcrypt.compare(body.password, user.password_hash);
    if (!valid) {
      throw new AppError(401, 'invalid_credentials', 'Invalid email or password.');
    }

    const { accessToken, refreshRaw, refreshHash } = signTokens(
      user.id,
      user.email,
      user.roles
    );
    const familyId = crypto.randomUUID();
    await pool.query(
      `INSERT INTO refresh_tokens (user_id, token_hash, family_id, expires_at, created_ip, user_agent)
       VALUES ($1, $2, $3, NOW() + INTERVAL '7 days', $4, $5)`,
      [user.id, refreshHash, familyId, req.ip ?? null, req.header('user-agent') ?? null]
    );

    res.json({
      accessToken,
      refreshToken: refreshRaw,
      user: { id: user.id, email: user.email, fullName: user.full_name, roles: user.roles },
      requestId: req.requestId,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = z.string().min(20).parse(req.body?.refreshToken);
    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const result = await withTransaction(async (client) => {
      const existing = await client.query(
        `SELECT rt.*, u.email,
                COALESCE(array_agg(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles
         FROM refresh_tokens rt
         JOIN users u ON u.id = rt.user_id
         LEFT JOIN user_roles ur ON ur.user_id = u.id
         LEFT JOIN roles r ON r.id = ur.role_id
         WHERE rt.token_hash = $1
         GROUP BY rt.id, u.email
         FOR UPDATE OF rt`,
        [tokenHash]
      );
      if (existing.rowCount === 0) {
        throw new AppError(401, 'invalid_refresh_token', 'Refresh token not recognized.');
      }
      const row = existing.rows[0];
      if (row.revoked_at || new Date(row.expires_at) < new Date()) {
        // Revoke entire family on reuse attempt
        await client.query(
          'UPDATE refresh_tokens SET revoked_at = NOW() WHERE family_id = $1 AND revoked_at IS NULL',
          [row.family_id]
        );
        throw new AppError(401, 'refresh_token_revoked', 'Session expired or revoked.');
      }

      const { accessToken, refreshRaw, refreshHash } = signTokens(
        row.user_id,
        row.email,
        row.roles
      );
      const inserted = await client.query(
        `INSERT INTO refresh_tokens (user_id, token_hash, family_id, expires_at)
         VALUES ($1, $2, $3, NOW() + INTERVAL '7 days')
         RETURNING id`,
        [row.user_id, refreshHash, row.family_id]
      );
      await client.query(
        'UPDATE refresh_tokens SET revoked_at = NOW(), replaced_by_token_id = $2 WHERE id = $1',
        [row.id, inserted.rows[0].id]
      );
      return { accessToken, refreshToken: refreshRaw };
    });

    res.json({ ...result, requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', authenticate, async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken;
    if (typeof refreshToken === 'string' && refreshToken.length > 0) {
      const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await pool.query(
        'UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND user_id = $2',
        [tokenHash, req.user!.id]
      );
    } else {
      await pool.query(
        'UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL',
        [req.user!.id]
      );
    }
    res.json({ message: 'Logged out successfully.', requestId: req.requestId });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', authenticate, async (req, res, next) => {
  try {
    const userRes = await pool.query(
      'SELECT id, email, full_name, phone, is_active, created_at FROM users WHERE id = $1',
      [req.user!.id]
    );
    if (userRes.rowCount === 0) {
      throw new AppError(404, 'user_not_found', 'User not found.');
    }
    res.json({
      user: { ...userRes.rows[0], roles: req.user!.roles },
      requestId: req.requestId,
    });
  } catch (err) {
    next(err);
  }
});
