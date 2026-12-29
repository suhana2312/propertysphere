# PropertySphere — Project Report (28 December 2026)

**Project:** Project 13 — PropertySphere (Property Listings, Rental Lifecycle & Facility Management Platform)  
**Handbook Reference:** Learner Project Scope & Assessment Handbook, Version 1.0  
**Live Application:** https://propertysphere-web-ruby.vercel.app/  
**Public Search:** https://propertysphere-web-ruby.vercel.app/search  
**Demo Login:** https://propertysphere-web-ruby.vercel.app/login  

---

## 01 / Overview
- **Demo Accounts Verified:** `6 / 6` one-click logins succeeded (`owner`, `broker`, `prospective_tenant`, `active_tenant`, `facility_manager`, `admin`).
- **Tailwind CSS:** Production styling restored (`222+` compiled CSS rules; dark navy header/hero, emerald CTAs, 3-column card grid).
- **Evidence Boundary:** Browser observations from `28 Dec 2026`. Not a certified assessment score.

## 02 / Six Role-Based Portals
- **Property Owner (`LOGIN PASS`):** Owned properties, units, occupancy, annualized rent, arrears, maintenance spend, and Add Property form.
- **Broker (`LOGIN PASS`):** Kanban and table views, inquiries, and scheduled site visits.
- **Prospective Tenant (`LOGIN PASS`):** Sign-in, search, listing details, and inquiry form.
- **Active Tenant (`LOGIN PASS`):** Active lease, rent schedules, and sandbox payment controls.
- **Facility Manager (`LOGIN PASS`):** Assigned tickets, costs, and status actions.
- **Administrator (`LOGIN PASS`):** Platform user directory and audit-log table.

## 03 / Live Verification & Defects Observed in Report
| Test | Observed Evidence | Result |
|---|---|---|
| Tailwind CSS | Compiled utility CSS with styled cards & navigation | Pass |
| Sign-in | 6 of 6 demo accounts reached the appropriate portal | Pass |
| Property search | Live PostgreSQL listings loaded; city filter returned exact subset | Pass |
| Property details | Listing loaded with rent, deposit, amenities, and inquiry form | Pass |
| Broker views | Kanban-to-table switched and retained visible inquiries | Pass |
| Map view | Toggle works; content is a marker index rather than an embedded geographic map | Needs fix |
| Comparison | Selected 3/3; comparison drawer/table not yet rendered | Needs fix |
| Rent status | Past-due Dec 2 schedule seeded as `due` instead of `overdue` | Needs fix |
| Role navigation | Owner can open admin shell (backend blocks unauthorized data, frontend nav should be role-scoped) | Partial |
| Mutating actions | Payment, lease activation, record creation, and uploads not executed in read-only browser audit | Untested |

## 04 / Recommended Completion Order
- **P0:** Prove no unit lease overlap; approve and contract before activation; fix rent status consistency.
- **P1:** Complete role workflows (property/unit/listing management, applications, visits, renewals, deposits, documents, maintenance) and real map + sandbox integrations.
- **P2:** Comparison table, property photos, responsive/accessibility checks, full test & CI/CD evidence.
