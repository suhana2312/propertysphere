# PropertySphere — Bug Tracker

| Bug ID | Severity | Summary | Root Cause | Fix / Verification |
|---|---|---|---|---|
| BUG-001 | Critical | Tailwind CSS unstyled on Vercel | Missing `postcss.config.js` / `tailwind.config.js` and stale `.next` cache | **VERIFIED FIXED** on `https://propertysphere-web-ruby.vercel.app/` (`4dfad04`, `/_next/static/css/cfe6e0985fdbc34b.css`, 16,096 bytes) |
| BUG-002 | Critical | `Failed to fetch` on `/search` | No live Express API / PG deployed (`Render` 25-service limit); `NEXT_PUBLIC_API_URL` unset | Deploy Express + FastAPI + PostgreSQL + Redis and set `NEXT_PUBLIC_API_URL` |
| BUG-003 | Critical | Demo account login fails | No live API + seed SQL had non-bcrypt placeholder hashes | Generate real bcrypt hash for `PropertySphere@2026!` in `001_seed_data.sql` |
| BUG-004 | High | Search/map & listing detail gaps | Missing pagination, coordinate map, visit & application forms | Upgrade `/search` and `/listings/[id]` |
| BUG-005 | High | Role portals incomplete | Portals lacked interactive forms/tables/charts | Implement full interactive UIs for all 6 portals |
