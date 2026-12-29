import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { pool } from '../../db/pool.js';
import { env } from '../../config/env.js';
import { authenticate } from '../../middleware/auth.js';
import { AppError } from '../../middleware/errorHandler.js';

export const documentsRouter = Router();

function signDownloadToken(docId: string, userId: string, expiresAtMs: number): string {
  return crypto
    .createHmac('sha256', env.documentSigningSecret)
    .update(`${docId}:${userId}:${expiresAtMs}`)
    .digest('hex');
}

documentsRouter.get('/:id/download-link', authenticate, async (req, res, next) => {
  try {
    const docId = z.string().uuid().parse(req.params.id);
    const docRes = await pool.query('SELECT * FROM documents WHERE id = $1', [docId]);
    if (docRes.rowCount === 0) throw new AppError(404, 'not_found', 'Document not found.');
    const doc = docRes.rows[0];

    const isAdmin = req.user!.roles.includes('admin');
    const isOwner = doc.owner_user_id === req.user!.id;
    let hasPermission = doc.is_public || isOwner || isAdmin;

    if (!hasPermission) {
      const perm = await pool.query(
        'SELECT 1 FROM document_permissions WHERE document_id = $1 AND user_id = $2 AND can_view = TRUE',
        [docId, req.user!.id]
      );
      hasPermission = (perm.rowCount ?? 0) > 0;
    }

    if (!hasPermission) {
      throw new AppError(403, 'forbidden', 'You are not authorized to access this document.');
    }

    const expiresAtMs = Date.now() + 5 * 60 * 1000; // 5-minute short-lived URL
    const sig = signDownloadToken(docId, req.user!.id, expiresAtMs);
    res.json({
      downloadUrl: `/api/v1/documents/${docId}/file?uid=${req.user!.id}&exp=${expiresAtMs}&sig=${sig}`,
      expiresAt: new Date(expiresAtMs).toISOString(),
      requestId: req.requestId,
    });
  } catch (err) {
    next(err);
  }
});

documentsRouter.get('/:id/file', async (req, res, next) => {
  try {
    const docId = z.string().uuid().parse(req.params.id);
    const uid = z.string().uuid().parse(req.query.uid);
    const exp = Number(req.query.exp);
    const sig = z.string().parse(req.query.sig);

    if (!Number.isFinite(exp) || Date.now() > exp) {
      throw new AppError(403, 'link_expired', 'Signed document link has expired.');
    }
    const expected = signDownloadToken(docId, uid, exp);
    if (sig !== expected) {
      throw new AppError(403, 'invalid_signature', 'Invalid document access signature.');
    }

    const docRes = await pool.query('SELECT * FROM documents WHERE id = $1', [docId]);
    if (docRes.rowCount === 0) throw new AppError(404, 'not_found', 'Document not found.');
    const doc = docRes.rows[0];
    const filePath = path.resolve(env.storageLocalPath, doc.storage_key);
    await fs.access(filePath);
    res.setHeader('Content-Type', doc.mime_type);
    res.setHeader('Content-Disposition', `inline; filename="${doc.file_name}"`);
    res.sendFile(filePath);
  } catch (err) {
    next(err);
  }
});
