import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  databaseUrl:
    process.env.DATABASE_URL ??
    'postgresql://propertysphere:propertysphere_dev@localhost:5432/propertysphere',
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET ?? 'dev_access_secret_change_me',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET ?? 'dev_refresh_secret_change_me',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  documentSigningSecret: process.env.DOCUMENT_SIGNING_SECRET ?? 'dev_doc_secret_change_me',
  analyticsServiceUrl: process.env.ANALYTICS_SERVICE_URL ?? 'http://localhost:8000',
  analyticsTimeoutMs: Number(process.env.ANALYTICS_TIMEOUT_MS ?? 5000),
  storageLocalPath: process.env.STORAGE_LOCAL_PATH ?? './storage/private',
  paymentWebhookSecret: process.env.PAYMENT_SANDBOX_WEBHOOK_SECRET ?? 'whsec_sandbox_dev',
  esignWebhookSecret: process.env.ESIGN_SANDBOX_WEBHOOK_SECRET ?? 'esig_sandbox_dev',
};
