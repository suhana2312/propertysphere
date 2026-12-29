# PropertySphere — Repository & Deployment Audit

**Audit Date:** 2026-12-28  
**Live Frontend Inspected:** `https://propertysphere-web-ruby.vercel.app/`

## Confirmed Issues Classified by Severity

| ID | Severity | Component | Description | Status |
|---|---|---|---|---|
| BUG-001 | **Critical** | `apps/web` | Tailwind CSS not compiling in production build (missing `postcss.config.mjs` and `tailwind.config.ts`). | **Fixed in code** (pending push & Vercel rebuild) |
| BUG-002 | **Critical** | Deployment / `apps/api` | Live frontend shows `Failed to fetch` because `apps/api`, `services/analytics-search`, PostgreSQL, and Redis are not yet deployed (`Render` blocked at 25-service limit) and `NEXT_PUBLIC_API_URL` is unset on Vercel. | **Open — Blocked on Backend Hosting** |
| BUG-003 | **Critical** | Auth / Demo Accounts | Demo login fails with `Failed to fetch` due to missing live Express API + seeded PostgreSQL database. Also seed SQL used placeholder password hashes instead of valid bcrypt hashes for `PropertySphere@2026!`. | **Seed hash fix in progress; live API blocked on hosting** |
| BUG-004 | **High** | `apps/web/src/app/search`, `/listings/[id]` | Search & map need full filter controls, pagination, interactive map visualization, and full visit/application submission forms. | **In Progress** |
| BUG-005 | **High** | `apps/web/src/app/portal/**` | Owner, Broker, Tenant, Facility, and Admin portals had descriptive cards instead of full interactive CRUD/workflow tables, forms, and Recharts visualizations. | **In Progress** |
| BUG-006 | **Medium** | `apps/web/Dockerfile` | `docker compose build` failed in CI (`52158950305` / `52156542927`); investigating Dockerfile static/standalone copy. | **Investigating** |
