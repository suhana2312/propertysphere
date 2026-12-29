# PropertySphere — Live Technical Review Guide

## 1. End-to-End Request Trace: Lease Activation
`Browser (Owner Portal)` → `POST /api/v1/leases/:id/activate` (with `Authorization: Bearer <JWT>` and `Idempotency-Key`) → `Express requestIdMiddleware` → `authenticate` (verifies JWT) → `requireRoles('owner', 'admin')` → `activateLeaseAtomically` (`BEGIN` → `SELECT ... FOR UPDATE OF l, u` → verifies `contract_status = 'signed_sandbox'` & `application.status = 'approved'` → `UPDATE leases SET status = 'active'` guarded by `no_overlapping_active_leases` GiST exclusion constraint → `UPDATE units SET availability_status = 'occupied'` → `INSERT INTO rent_schedules` → `INSERT INTO deposits` → `INSERT INTO audit_logs` → `COMMIT`) → `200 OK JSON` → `Next.js TanStack Query invalidation`.

## 2. Express ↔ FastAPI Interaction
- Express `GET /api/v1/search/listings` fetches approved, published listings from PostgreSQL and POSTs them with `X-Request-ID` and a 5s `AbortController` timeout to FastAPI `POST /search/geospatial`.
- Express `GET /api/v1/analytics/owner/portfolio` aggregates scoped unit/lease/schedule/maintenance rows for the authenticated owner and POSTs them to FastAPI `POST /analytics/portfolio`.

## 3. Express ↔ Redis/BullMQ Worker Interaction
- Express enqueues notification jobs into the `notifications` BullMQ queue.
- `services/worker/src/worker.ts` consumes jobs with bounded retries; terminal failures are persisted in PostgreSQL `failed_jobs` for Admin inspection and replay.

## 4. Completed Features vs. Educational Sandboxes & Environment Limits
- **Completed & Verified Locally:** Python FastAPI analytics & Haversine geospatial service (`8/8 pytest` tests passing in `0.97s`).
- **Completed in Code (Execution Blocked Locally due to missing Node.js/Docker/PG):** PostgreSQL 30+ table schema & GiST exclusion constraint, Express `/api/v1` API, Next.js App Router portals, BullMQ worker, Docker Compose, GitHub Actions CI/CD.
- **Educational Sandboxes:** Payment checkout/webhook (HMAC-SHA256), E-signature envelope lifecycle, local private document storage with signed URLs.
