# PropertySphere — Property Listings, Rental Lifecycle & Facility Management Platform

**Project 13 | Advanced / Very Difficult (15 Assessments, 1,500 Marks)**

## Live Public URLs
- **Live Web Application:** https://propertysphere-web-ruby.vercel.app/
- **Public Search & Geospatial Discovery:** https://propertysphere-web-ruby.vercel.app/search
- **One-Click Demo Login (All 6 Roles):** https://propertysphere-web-ruby.vercel.app/login
- **Express REST API:** https://propertysphere-api-coral.vercel.app (`/health`, `/ready`)
- **FastAPI Analytics & Geospatial Service:** https://propertysphere-analytics.vercel.app (`/health`, `/docs`)
- **Project Showcase (PDF Content):** [docs/evidence/PROJECT_SHOWCASE_2026-12-28.md](https://github.com/suhana2312/propertysphere/blob/main/docs/evidence/PROJECT_SHOWCASE_2026-12-28.md)
- **Project Report (PDF Content):** [docs/evidence/PROJECT_REPORT_2026-12-28.md](https://github.com/suhana2312/propertysphere/blob/main/docs/evidence/PROJECT_REPORT_2026-12-28.md)
- **OpenAPI Spec:** [docs/api/openapi.yaml](https://github.com/suhana2312/propertysphere/blob/main/docs/api/openapi.yaml) | **Postman Collection:** [docs/api/postman_collection.json](https://github.com/suhana2312/propertysphere/blob/main/docs/api/postman_collection.json)

## Architecture Overview
- **Frontend (`apps/web`)**: Next.js App Router, TypeScript, Tailwind CSS, TanStack Query, React Hook Form + Zod, Lucide Icons.
- **Core API (`apps/api`)**: Node.js, Express.js, TypeScript, Zod, JWT + Refresh Token Rotation, RBAC + Resource-Level Auth, Transactional Lease Lifecycle.
- **Analytics & Geospatial Service (`services/analytics-search`)**: Python 3.12, FastAPI, Pydantic v2, Haversine Geospatial Search, Portfolio Analytics.
- **Background Worker (`services/worker`)**: Redis + BullMQ retry-safe notification & job worker with `failed_jobs` dead-letter persistence.
- **Database (`database/`)**: PostgreSQL 16 with normalized 30+ table schema, `NUMERIC(12,2)` monetary precision, and `btree_gist` exclusion constraint preventing overlapping active leases.

## Prerequisites
- Docker & Docker Compose (recommended for full stack)
- Or local runtimes: Node.js 22+, Python 3.12+, PostgreSQL 16+, Redis 7+

## Quick Start (Docker Compose)
```bash
cp .env.example .env
docker compose up --build
```
- Frontend: `http://localhost:3000`
- Express API: `http://localhost:4000/api/v1` (Health: `/health`, Ready: `/ready`)
- FastAPI Analytics/Search: `http://localhost:8000` (Docs: `/docs`)

## Database Migrations & Synthetic Seed Data
```bash
psql "$DATABASE_URL" -f database/migrations/001_initial_schema.sql
psql "$DATABASE_URL" -f database/seeds/001_seed_data.sql
```

## Running Tests
```bash
# Python FastAPI Analytics & Geospatial Tests (verified locally: 8/8 passing)
cd services/analytics-search
.venv\Scripts\python.exe -m pytest -v tests

# Express & Integration Tests (requires Node.js + PostgreSQL)
cd apps/api && npm test

# Frontend & Playwright E2E Tests (requires Node.js + running stack)
cd apps/web && npm test
npx playwright test
```

## Demo Accounts (Synthetic Data Only)
Password for all demo accounts: `PropertySphere@2026!`
- Owner: `owner.ananya@propertysphere.edu`
- Broker: `broker.rohan@propertysphere.edu`
- Prospective Tenant: `prospect.meera@propertysphere.edu`
- Active Tenant: `tenant.kabir@propertysphere.edu`
- Facility Manager: `facility.suresh@propertysphere.edu`
- Administrator: `admin.ops@propertysphere.edu`

## Maintainer
- **Suhana Krishna** ([@suhana2312](https://github.com/suhana2312))
