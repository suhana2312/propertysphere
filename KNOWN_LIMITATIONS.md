# PropertySphere — Known Limitations & Environment Constraints

## 1. Local Environment Runtime Constraints
- **Node.js / npm / pnpm:** Not installed in the current Windows execution environment. Therefore, `apps/api`, `apps/web`, `services/worker`, Jest/Vitest, Supertest, and Playwright tests are fully authored and type-structured, but could not be compiled or executed locally.
- **Docker / PostgreSQL / Redis:** Not installed in the current Windows execution environment. Therefore, `docker compose up --build` and live PostgreSQL migration/concurrency tests could not be executed locally.
- **Cloud Hosting & DNS (Assessment 14):** No cloud VM, managed database, or Vercel/Render credentials are configured in this environment, so live HTTPS deployment and backup-restore verification on a remote host remain `BLOCKED`.
- **GitHub Remote (Assessments 10 & 11):** Local Git repository and commit history are maintained, and `.github/workflows/ci.yml` + PR/issue templates are authored, but remote branch protection and live GitHub Actions execution require pushing to a GitHub repository.

## 2. Domain & Educational Sandbox Assumptions
- **Geospatial Method:** Uses documented Haversine great-circle distance in FastAPI (`services/analytics-search`) rather than requiring PostGIS extensions on every managed Postgres host. Accurate to ~0.3–0.5% over urban radii (<100 km); does not account for road-network travel time.
- **E-Signature & Payment Integrations:** Implemented as deterministic educational sandboxes with HMAC-SHA256 webhook verification and idempotency keys. Never creates legally binding signatures or processes real money.
- **Valuation Indicator:** Uses a transparent, educational Gross Rent Multiplier (GRM) + Cap Rate blended indicator, explicitly labeled as non-certified.
- **Late Fees & Deposit Deductions:** Configurable per-lease/platform policy rather than jurisdiction-specific legal mandates.
