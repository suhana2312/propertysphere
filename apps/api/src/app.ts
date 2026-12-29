import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env } from './config/env.js';
import { pool } from './db/pool.js';
import { requestIdMiddleware } from './middleware/requestId.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authRouter } from './routes/v1/auth.js';
import { propertiesRouter } from './routes/v1/properties.js';
import { searchRouter } from './routes/v1/search.js';
import { leasesRouter } from './routes/v1/leases.js';
import { paymentsRouter } from './routes/v1/payments.js';
import { maintenanceRouter } from './routes/v1/maintenance.js';
import { documentsRouter } from './routes/v1/documents.js';
import { lifecycleRouter } from './routes/v1/lifecycle.js';
import { analyticsRouter } from './routes/v1/analytics.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: env.frontendUrl, credentials: true }));
  app.use(express.json({ limit: '2mb' }));
  app.use(requestIdMiddleware);

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok', service: 'propertysphere-api' });
  });

  app.get('/ready', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ready', postgres: 'connected' });
    } catch {
      res.status(503).json({ status: 'not_ready', postgres: 'disconnected' });
    }
  });

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/properties', propertiesRouter);
  app.use('/api/v1/search', searchRouter);
  app.use('/api/v1/leases', leasesRouter);
  app.use('/api/v1/payments', paymentsRouter);
  app.use('/api/v1/maintenance', maintenanceRouter);
  app.use('/api/v1/documents', documentsRouter);
  app.use('/api/v1', lifecycleRouter);
  app.use('/api/v1/analytics', analyticsRouter);

  app.use(errorHandler);
  return app;
}
