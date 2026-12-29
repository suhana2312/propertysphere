# PropertySphere — Project Execution Plan

## Phase 1: Governance & Architecture (Current)
- Establish `REQUIREMENTS.md`, `PROJECT_PLAN.md`, `ARCHITECTURE.md`, `ASSESSMENT_CHECKLIST.md`, `PROGRESS.md`, `AGENTS.md`, `KNOWN_LIMITATIONS.md`.
- Initialize Git repository with structured branching and commit conventions.

## Phase 2: Relational Database & Domain Integrity (Assessment 03 & Capstone)
- Design 30+ normalized PostgreSQL tables with `NUMERIC(12,2)` monetary columns, `CHECK` constraints, `btree_gist` exclusion constraint on `leases`, and query-driven indexes.
- Write versioned SQL migrations (`database/migrations/`) and coherent synthetic seed data (`database/seeds/`) covering all 6 roles, 16 properties, 48 units, and full lifecycle states.

## Phase 3: Python FastAPI Analytics & Geospatial Service (Assessments 05 & 06)
- Build `services/analytics-search` with FastAPI + Pydantic v2.
- Implement Occupancy Rate, Rental Yield (Gross & Net), Rent Arrears, Maintenance Cost Analytics, and Educational Valuation Indicators.
- Implement Haversine Geospatial Search with radius filtering, bounding/filter validation, sorting, and area analytics.
- Execute live `pytest` + `HTTPX` test suite and correctness/performance benchmarks.

## Phase 4: Express Core Backend, Auth, Lifecycle & Integrations (Assessments 02, 04, 07, 08)
- Build modular Express + TypeScript REST API under `/api/v1`.
- Implement JWT + refresh-token rotation/revocation, RBAC, and resource-level ownership enforcement.
- Implement explicit state machines and transactional lease activation with `SELECT ... FOR UPDATE` + DB exclusion constraint.
- Implement BullMQ background workers (`services/worker`) with retry safety and `failed_jobs` dead-letter recovery.
- Implement sandbox integrations (OSM/Leaflet maps, private local/S3 object storage with signed download tokens, e-signature sandbox, payment sandbox with HMAC webhook verification, notification dispatcher).

## Phase 5: Next.js App Router Frontend (Assessment 01)
- Build cohesive Navy/Slate + Emerald/Teal SaaS UI with Tailwind CSS, TanStack Query, React Hook Form + Zod, Lucide icons, and Recharts.
- Deliver Public Search/Map/Compare/Detail pages, Auth pages, and all 6 Role Portals (Owner, Broker CRM with Kanban/Calendar, Prospective Tenant, Active Tenant, Facility Manager, Admin).

## Phase 6: DevOps, Testing, API Docs, Incidents & Final Audit (Assessments 09–15)
- Dockerfiles + `docker-compose.yml`, GitHub Actions CI/CD, OpenAPI 3.1 + Postman collection, backup/restore & Nginx HTTPS configs.
- Comprehensive Unit, Integration, Security, E2E Playwright, and Incident Simulation tests & reports.
- Complete Technical Review Guide and Final 1,500-point Self-Assessment Report.
