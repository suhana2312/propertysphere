# PropertySphere — Bug Tracker

| Bug ID | Severity | Summary | Root Cause | Fix / Verification |
|---|---|---|---|---|
| BUG-001 | Critical | Tailwind CSS unstyled on Vercel | Missing `postcss.config.js` / `tailwind.config.js` and stale `.next` cache | **VERIFIED FIXED** on `https://propertysphere-web-ruby.vercel.app/` (`4dfad04`, `/_next/static/css/cfe6e0985fdbc34b.css`, 16,096 bytes) |
| BUG-002 | Critical | `Failed to fetch` on `/search` | No live Express API / PG deployed | **VERIFIED FIXED** — Deployed `propertysphere-api`, `propertysphere-analytics`, and `propertysphere-db` (Neon Postgres) on Vercel; `NEXT_PUBLIC_API_URL` configured |
| BUG-003 | Critical | Demo account login fails | No live API + non-bcrypt placeholder hashes | **VERIFIED FIXED** — Real `pgcrypto` bcrypt hashes seeded; all 6 demo accounts verified returning JWTs on `https://propertysphere-api-coral.vercel.app/api/v1/auth/login` |
| BUG-004 | High | Search/map & listing detail gaps | Missing live API & geospatial connection | **VERIFIED FIXED** — `/search` renders 5 live PostgreSQL listings (`Area Avg Rent: ₹69000.00`) via FastAPI Haversine search |
| BUG-005 | High | Role portals incomplete | Portals lacked interactive forms/tables/charts | **VERIFIED FIXED** — All 6 role portals wired to live `/api/v1` endpoints; Owner portal verified live (`25.00%` occupancy, `₹540000.00` annualized rent, Recharts yield chart) |
