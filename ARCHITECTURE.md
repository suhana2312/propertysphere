# PropertySphere — System Architecture

## 1. High-Level Architecture

```mermaid
flowchart LR
    Browser["Browser (Next.js App Router UI)"] -->|"HTTPS / REST JSON"| API["Express.js Core API (/api/v1)"]
    API -->|"SQL Transactions (pg)"| PG[("PostgreSQL 16 (System of Record)")]
    API -->|"HTTP/JSON (X-Request-ID)"| FastAPI["FastAPI Analytics & Geospatial Service"]
    API -->|"Enqueue Jobs / Cache"| Redis[("Redis 7 + BullMQ")]
    Redis -->|"Consume Retriable Jobs"| Worker["BullMQ Background Worker"]
    Worker -->|"Update State / Record Failed Jobs"| PG
    API -->|"Private Signed File I/O"| Storage["Private Document & Media Storage"]
    API -->|"Sandbox Webhooks (HMAC-SHA256)"| Sandbox["Payment & E-Signature Sandboxes"]
```

## 2. Service Boundaries & Entity Ownership
- **PostgreSQL (System of Record):** Authoritative store for all 30+ business entities (`users`, `properties`, `units`, `listings`, `inquiries`, `site_visits`, `applications`, `leases`, `rent_schedules`, `payments`, `payment_allocations`, `deposits`, `deposit_transactions`, `maintenance_requests`, `documents`, `notifications`, `audit_logs`, `integration_events`, `idempotency_records`, `failed_jobs`).
- **Express.js (`apps/api`):** Owns all authoritative business mutations, authentication, RBAC, resource-level authorization, state-machine transitions, database transactions, webhook verification, and file access control.
- **FastAPI (`services/analytics-search`):** Stateless, bounded compute service. Owns mathematical analytics (occupancy, gross/net yield, arrears, maintenance cost rollups, educational valuation indicators) and geospatial Haversine distance filtering & area analytics. Does **not** duplicate or mutate authoritative business state.
- **BullMQ Worker (`services/worker`):** Owns asynchronous, retry-safe side effects (email/in-app notification dispatch, overdue rent schedule marking, lease expiry reminders). Records terminal failures in `failed_jobs`.
- **Next.js (`apps/web`):** Presentation layer only. Never enforces security solely on the client and never falls back silently to hardcoded data.

## 3. Transaction Boundaries & Concurrency Control
1. **Lease Activation (Critical Capstone):**
   - Executed inside a single PostgreSQL `SERIALIZABLE` / `READ COMMITTED` transaction with `SELECT ... FOR UPDATE` on the target `unit` and `application`.
   - Verifies: `application.status === 'approved'`, `lease.contract_status === 'signed'`, valid `start_date < end_date`.
   - Enforced at DB level by `btree_gist` exclusion constraint:
     `EXCLUDE USING gist (unit_id WITH =, daterange(start_date, end_date, '[)') WITH &&) WHERE (status IN ('ready_for_activation', 'active'))`
   - End dates are **exclusive** (`[start_date, end_date)`), allowing adjacent back-to-back leases without false conflict.
   - Atomically activates lease, generates `rent_schedules`, initializes `deposits` record, marks `unit.availability_status = 'occupied'`, and writes `audit_logs`. Rolls back completely on any failure.
2. **Idempotency:**
   - Sensitive endpoints (`POST /leases/:id/activate`, `POST /payments/sandbox/checkout`, `POST /webhooks/payments`) require or support `Idempotency-Key` stored in `idempotency_records`.
3. **Payment Allocation:**
   - Executed in a transaction locking the `rent_schedule` row (`FOR UPDATE`), preventing negative balances or over-allocation.

## 4. Communication Protocols & Observability
- Every request receives a UUID `X-Request-ID` propagated from Express to FastAPI and structured JSON logs.
- Express-to-FastAPI calls use bounded timeouts (5s) and return safe `503 Service Unavailable` / degraded responses without fabricating metrics if FastAPI is unreachable.
