# PropertySphere — Bug Tracker

| Bug ID | Severity | Summary | Root Cause | Fix / Verification |
|---|---|---|---|---|
| BUG-001 | Critical | Tailwind CSS unstyled on Vercel | Missing `postcss.config.mjs` and `tailwind.config.ts` in `apps/web` | Added both config files; verify CSS bundle & live Vercel rendering |
| BUG-002 | Critical | `Failed to fetch` on `/search` | No live Express API / PG deployed (`Render` 25-service limit); `NEXT_PUBLIC_API_URL` unset | Deploy Express + FastAPI + PostgreSQL + Redis and set `NEXT_PUBLIC_API_URL` |
| BUG-003 | Critical | Demo account login fails | No live API + seed SQL had non-bcrypt placeholder hashes | Generate real bcrypt hash for `PropertySphere@2026!` in `001_seed_data.sql` |
| BUG-004 | High | Search/map & listing detail gaps | Missing pagination, coordinate map, visit & application forms | Upgrade `/search` and `/listings/[id]` |
| BUG-005 | High | Role portals incomplete | Portals lacked interactive forms/tables/charts | Implement full interactive UIs for all 6 portals |
