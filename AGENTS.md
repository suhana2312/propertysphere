# PropertySphere — Agent & Engineering Guidelines

1. **System of Record:** PostgreSQL is the sole authoritative store. Never replace PostgreSQL with in-memory arrays or JSON files.
2. **Service Boundaries:**
   - Express (`/api/v1`) owns all mutations, auth, RBAC, and transactions.
   - FastAPI (`services/analytics-search`) owns analytics calculations and geospatial Haversine search.
   - Next.js (`apps/web`) is UI-only; never use Next.js API routes as a backend replacement.
3. **Critical Capstone Invariant:** A unit cannot have overlapping active leases (`btree_gist` exclusion constraint + `FOR UPDATE` transaction + prerequisite checks).
4. **Monetary Precision:** Always use `NUMERIC(12,2)` in PostgreSQL and string/integer-cents or Decimal arithmetic in services — never binary floating point for ledger balances.
5. **Security:** Never commit `.env`, secrets, or real PII. All document downloads require server-side authorization.
6. **Honesty & Verification:** Only mark an assessment `PASS` when its runtime tests have actually been executed and observed passing.
