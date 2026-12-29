# PropertySphere — Requirements & Traceability Matrix

**Source of Truth:** PropertySphere Learner Project Scope & Assessment Handbook, Version 1.0 (Project 13)
**Assessment Level:** Advanced / Very Difficult (15 Mandatory Assessments, 1,500 Max Marks)

## 1. User Roles (6 Mandatory Roles)
1. **Property Owner (`owner`)**: Manage owned properties & units, publish listings, assign brokers/facility managers, review inquiries/visits/applications, approve/reject applications, manage leases, monitor rent schedules/deposits/maintenance costs, view owner analytics, access authorized documents.
2. **Broker (`broker`)**: Interactive CRM (Kanban, table, visit calendar, reminders, conversion analytics) for assigned properties only; manage leads, inquiries, site visits, assist with applications.
3. **Prospective Tenant (`prospective_tenant`)**: Browse/search/map-view listings, save favorites, compare properties, submit inquiries, schedule visits, submit applications with permitted synthetic documents, track status. Never auto-creates active tenancy.
4. **Active Tenant (`active_tenant`)**: View active lease, rent schedules, make sandbox payments, download receipts, track outstanding rent & deposits, submit/track/reopen maintenance requests with photos, request lease renewal, access lease documents.
5. **Facility Manager (`facility_manager`)**: View assigned properties, manage maintenance requests (assign, prioritize, set target dates, update progress, record expenditure, upload before/after photos, resolve/close), view workload analytics.
6. **Administrator (`admin`)**: User & role management, property/listing moderation, platform config, payment reconciliation monitoring, audit logs, background job & failed-job recovery monitoring, integration status, security events, system-wide analytics.

## 2. Core Modules (13 Mandatory Modules)
1. Properties
2. Units
3. Listings
4. Search (Geospatial & Filtered)
5. Inquiries
6. Site Visits
7. Rental Applications
8. Leases (and Renewals)
9. Rent Schedules
10. Deposits
11. Maintenance
12. Documents
13. Payments

## 3. Requirements Traceability Matrix (RTM)

| Assessment | Requirement | Frontend Implementation | Backend Implementation | Database Implementation | Automated Test | Evidence | Status |
|---|---|---|---|---|---|---|---|
| **A01** Property Frontend | Public search, listing details, 6 role portals (Owner, Broker CRM, Prospective/Active Tenant, Facility, Admin), responsive (320-1440px), a11y, TanStack Query + RHF + Zod | `apps/web/src/app/**`, `apps/web/src/components/**` | Consumes `/api/v1/**` | Backed by PostgreSQL via Express | `tests/e2e/rental-lifecycle.spec.ts`, `apps/web/src/__tests__/**` | Source + test files | `PARTIALLY COMPLETE` (build/run blocked: Node.js not installed locally) |
| **A02** Property Backend APIs | Versioned Express REST API (`/api/v1/*`), Zod validation, request IDs, pagination, filtering, sorting, rate limiting, centralized error handler | `apps/web/src/lib/api.ts` | `apps/api/src/routes/v1/**`, `apps/api/src/middleware/**` | `apps/api/src/db/**` | `tests/integration/api.test.ts` | Source + OpenAPI spec | `PARTIALLY COMPLETE` (runtime blocked: Node.js/PG not installed locally) |
| **A03** Relational Database | Normalized PostgreSQL schema (30+ tables), numeric monetary precision, constraints, indexes, migrations, synthetic seeds, ER diagram | N/A | `apps/api/src/db/pool.ts` | `database/migrations/001_initial_schema.sql`, `database/seeds/001_seed_data.sql` | `tests/integration/database.test.ts` | SQL migrations + ER diagram | `PARTIALLY COMPLETE` (live PG execution blocked locally) |
| **A04** Property Authorization | JWT + refresh token rotation/revocation, Argon2/bcrypt hashing, login rate limit, RBAC + resource-level ownership checks, protected documents | `apps/web/src/app/(auth)/**`, `ProtectedRoute` | `apps/api/src/middleware/auth.ts`, `authorize.ts` | `users`, `roles`, `user_roles`, `refresh_tokens`, `document_permissions` | `tests/security/authz.test.ts` | Security test suite + code | `PARTIALLY COMPLETE` (runtime blocked locally) |
| **A05** Python Property Analytics | FastAPI service: occupancy rate, gross/net rental yield, rent arrears, maintenance cost analytics, educational valuation indicators, benchmarks | `apps/web/src/app/portal/owner/**` | `apps/api/src/services/analyticsClient.ts` | Reads aggregated/scoped data via API | `services/analytics-search/tests/test_analytics.py` | FastAPI + pytest output | `IN PROGRESS` |
| **A06** FastAPI Geospatial Search | Location-aware search (city, locality, lat/lon, Haversine radius, distance, filters, sorting, area analytics), map/list sync | `apps/web/src/app/search/**`, `MapView.tsx` | `apps/api/src/routes/v1/search.ts` | `properties` (`latitude`, `longitude`, indexes) | `services/analytics-search/tests/test_geospatial.py` | FastAPI + pytest output | `IN PROGRESS` |
| **A07** Rental Lifecycle Engine & Capstone | Explicit state machines (visit, application, lease, rent, maintenance); DB exclusion constraint preventing overlapping active leases; atomic activation | `apps/web/src/app/portal/**` | `apps/api/src/services/leaseService.ts`, `lifecycle.ts` | `btree_gist` `EXCLUDE USING gist` on `leases` | `tests/integration/lease-concurrency.test.ts` | Migration + concurrency tests | `PARTIALLY COMPLETE` |
| **A08** Property Integrations | Maps (Leaflet/OSM), Private Object Storage (local/S3 adapter + signed tokens), E-signature sandbox, Payment sandbox + HMAC webhooks, Notifications (BullMQ) | `apps/web/src/components/maps/**`, `contracts/**` | `apps/api/src/services/integrations/**` | `integration_events`, `idempotency_records`, `notifications` | `tests/integration/integrations.test.ts` | Integration adapters + tests | `PARTIALLY COMPLETE` |
| **A09** Docker Property Stack | Dockerfiles (web, api, analytics-search, worker), `docker-compose.yml` (PG, Redis, services, healthchecks, volumes, non-root) | `apps/web/Dockerfile` | `apps/api/Dockerfile`, `services/*/Dockerfile` | `database/` mounted in PG init | `infrastructure/verify-compose.sh` | Dockerfiles + Compose | `PARTIALLY COMPLETE` (Docker not installed locally) |
| **A10** Git Collaboration | Feature branches/meaningful commits, PR & issue templates, release tag plan, migration governance, CHANGELOG | N/A | N/A | `database/migrations/` | N/A | `.github/ISSUE_TEMPLATE/`, `PULL_REQUEST_TEMPLATE.md`, `git log` | `IN PROGRESS` |
| **A11** Property CI/CD | GitHub Actions: typecheck, lint, unit, API/PG integration, Python pytest, Playwright E2E, security/secret scan, Docker build, staging/prod deploy | `.github/workflows/ci.yml` | `.github/workflows/ci.yml` | PG + Redis service containers in CI | CI workflow jobs | `.github/workflows/*.yml` | `PARTIALLY COMPLETE` (no GitHub remote push yet) |
| **A12** Property Workflow Testing | Unit, API/integration, React Testing Library, Playwright E2E, security & failure-path tests | `apps/web/src/__tests__/**` | `tests/unit/**`, `tests/integration/**` | Tested against PG in CI/local | `tests/**`, `services/analytics-search/tests/**` | Test suites | `PARTIALLY COMPLETE` |
| **A13** API Documentation | OpenAPI 3.1 YAML/JSON + Swagger UI at `/api/docs` + importable Postman collection & environment | N/A | `apps/api/src/docs/swagger.ts` | N/A | OpenAPI schema validation | `docs/api/openapi.yaml`, `docs/api/postman_collection.json` | `IN PROGRESS` |
| **A14** Deployment | Production deployment architecture (HTTPS, reverse proxy/Nginx, managed PG/Redis, backup/restore scripts, smoke tests) | `infrastructure/nginx/` | Health/readiness + graceful shutdown | `infrastructure/scripts/backup_restore.sh` | `tests/e2e/smoke.spec.ts` | Deployment configs & scripts | `BLOCKED` (no cloud hosting/credentials provided) |
| **A15** Incident Simulation | 5 simulated incidents (availability, duplicate application, payment mismatch, document exposure, failed lease workflow) + reports + regression tests | N/A | Regression fixes in `apps/api` | DB integrity checks | `tests/integration/incidents.test.ts` | `docs/incidents/INCIDENT_01..05.md` | `IN PROGRESS` |
