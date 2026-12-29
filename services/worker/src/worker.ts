import { Worker, Job } from 'bullmq';
import { Pool } from 'pg';
import IORedis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

const connection = new IORedis(process.env.REDIS_URL ?? 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ??
    'postgresql://propertysphere:propertysphere_dev@localhost:5432/propertysphere',
});

export interface NotificationJobPayload {
  userId: string;
  eventType: string;
  title: string;
  body: string;
  idempotencyKey: string;
}

const worker = new Worker<NotificationJobPayload>(
  'notifications',
  async (job: Job<NotificationJobPayload>) => {
    const { userId, eventType, title, body } = job.data;
    await pool.query(
      `INSERT INTO notifications (user_id, channel, event_type, title, body)
       VALUES ($1, 'in_app', $2, $3, $4)`,
      [userId, eventType, title, body]
    );
  },
  { connection, concurrency: 5 }
);

worker.on('failed', async (job, err) => {
  if (!job) return;
  if (job.attemptsMade >= (job.opts.attempts ?? 3)) {
    await pool.query(
      `INSERT INTO failed_jobs (queue_name, job_name, job_id, payload, error_message, attempts, status)
       VALUES ('notifications', $1, $2, $3::jsonb, $4, $5, 'failed')`,
      [job.name, String(job.id), JSON.stringify(job.data), err.message, job.attemptsMade]
    );
  }
});

async function shutdown() {
  await worker.close();
  await pool.end();
  await connection.quit();
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
